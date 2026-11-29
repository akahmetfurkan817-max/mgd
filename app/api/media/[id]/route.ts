import { NextResponse } from "next/server";
import { doc, getDoc } from "firebase/firestore";
import { COLLECTIONS, getDb } from "@/lib/firebase";
import { getAdminDb } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

const BUNDLED_MEDIA = new Set([
  "1795686585788-1ahmetozvatan.webp",
  "1795684965286-2aliseyyarrr.webp",
  "1795685345917-3metingurcu.webp",
  "1795685341420-4murataktas.webp",
  "1795685337027-5harunpala.webp",
  "1795685331721-6musabsungur.webp",
  "1795685719022-7sukrucan.webp",
  "1795685712925-8hakanbirsen.webp",
  "1795685376996-pozgur.webp",
  "1795685659758-10salih.webp",
  "1795685692530-11nurullah.webp",
  "1795787577155-slider.jpg",
  "1795787421178-mobil-slider.jpg",
  "1795812347181-mbg_mobil2.jpg",
  "1795811979093-mgb.jpg",
]);

export async function GET(
  req: Request,
  { params }: { params: { id: string } },
) {
  const id = decodeURIComponent(params.id || "").trim();
  if (!id || id.includes("/") || id.includes("..")) {
    return new NextResponse("Geçersiz dosya kimliği.", { status: 400 });
  }

  const reqUrl = new URL(req.url);
  const isCacheBusted = reqUrl.searchParams.has("t");
  const hasBundled = BUNDLED_MEDIA.has(id);

  // Statik olarak paketlenmiş görselleri doğrudan CDN'den sun (Firestore kotasını tüketmez)
  if (hasBundled && !isCacheBusted) {
    return NextResponse.redirect(new URL(`/media/${encodeURIComponent(id)}`, reqUrl.origin), {
      status: 307,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  }

  try {
    interface MediaMeta {
      contentType?: string;
      data?: string;
      chunkCount?: number;
      fileName?: string;
    }
    let meta: MediaMeta | null = null;
    let base64 = "";

    const adminDb = getAdminDb();
    if (adminDb) {
      try {
        const snap = await adminDb.collection(COLLECTIONS.media).doc(id).get();
        if (snap.exists) {
          meta = (snap.data() as MediaMeta | undefined) ?? null;
          const chunkCount = Number(meta?.chunkCount || 1);
          if (chunkCount > 1) {
            const chunkSnaps = await Promise.all(
              Array.from({ length: chunkCount }, (_, i) =>
                adminDb.collection(COLLECTIONS.mediaChunks).doc(`${id}_${i}`).get(),
              ),
            );
            for (const cs of chunkSnaps) {
              if (!cs.exists) return new NextResponse("Medya parçası eksik.", { status: 404 });
              base64 += String((cs.data() as { data?: string } | undefined)?.data || "");
            }
          } else {
            base64 = String(meta?.data || "");
          }
        }
      } catch (adminErr) {
        console.warn("Admin DB medya okuma hatası, istemci SDK'ya geçiliyor:", adminErr);
        meta = null;
        base64 = "";
      }
    }

    if (!meta) {
      const db = getDb();
      if (!db) {
        if (hasBundled) {
          return NextResponse.redirect(new URL(`/media/${encodeURIComponent(id)}`, reqUrl.origin), 307);
        }
        return new NextResponse("Medya veritabanı yapılandırılmamış.", { status: 503 });
      }
      const snap = await getDoc(doc(db, COLLECTIONS.media, id));
      if (!snap.exists()) {
        if (hasBundled) {
          return NextResponse.redirect(new URL(`/media/${encodeURIComponent(id)}`, reqUrl.origin), 307);
        }
        return new NextResponse("Medya dosyası bulunamadı.", { status: 404 });
      }
      meta = snap.data() as MediaMeta;
      const chunkCount = Number(meta?.chunkCount || 1);
      if (chunkCount > 1) {
        const chunkSnaps = await Promise.all(
          Array.from({ length: chunkCount }, (_, i) =>
            getDoc(doc(db, COLLECTIONS.mediaChunks, `${id}_${i}`)),
          ),
        );
        for (const cs of chunkSnaps) {
          if (!cs.exists()) return new NextResponse("Medya parçası eksik.", { status: 404 });
          base64 += String((cs.data() as { data?: string }).data || "");
        }
      } else {
        base64 = String(meta?.data || "");
      }
    }

    if (!base64) {
      return new NextResponse("Medya içeriği boş.", { status: 404 });
    }

    const buffer = Buffer.from(base64, "base64");
    const contentType = meta?.contentType || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        "CDN-Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Medya sunum hatası:", error);
    if (hasBundled) {
      return NextResponse.redirect(new URL(`/media/${encodeURIComponent(id)}`, reqUrl.origin), 307);
    }
    return new NextResponse("Medya yüklenirken hata oluştu.", { status: 500 });
  }
}
