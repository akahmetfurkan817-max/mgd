import Link from "next/link";
import { ArrowLeft, Home, Mail, Users } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#071A34] text-white flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-gradient-to-br from-[#103468] via-[#0B264E] to-[#071A36] p-8 sm:p-12 text-center shadow-2xl">
          <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.2em] text-blue-200">
            404 — Sayfa Bulunamadı
          </span>

          <h1 className="mt-5 font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Aradığınız sayfa taşınmış veya kaldırılmış olabilir
          </h1>

          <p className="mt-3 text-sm sm:text-base text-blue-100/80 leading-relaxed">
            Milli Gençlik Derneği resmî web portalı yenilendi. Aşağıdaki bağlantılardan güncel sayfalara kolayca ulaşabilirsiniz.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-secondary hover:bg-blue-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition"
            >
              <Home size={16} />
              <span>Ana Sayfaya Dön</span>
            </Link>

            <Link
              href="/iletisim"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition"
            >
              <Mail size={16} />
              <span>İletişim</span>
            </Link>

            <Link
              href="/baskanlik-divani"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-bold text-white transition"
            >
              <Users size={16} />
              <span>Başkanlık Divanı</span>
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <Link
              href="/haberler"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white transition"
            >
              <ArrowLeft size={14} />
              <span>Güncel Haberler ve Duyurular</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
