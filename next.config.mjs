/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async redirects() {
    return [
      // Eski statik siteden Google'da indekslenen sayfalar için kalıcı 301 yönlendirmeleri
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/anasayfa.html", destination: "/", permanent: true },
      { source: "/anasayfa", destination: "/", permanent: true },

      { source: "/iletisim.html", destination: "/iletisim", permanent: true },
      { source: "/iletisim.php", destination: "/iletisim", permanent: true },

      { source: "/baskan.html", destination: "/genel-baskan", permanent: true },
      { source: "/baskan.php", destination: "/genel-baskan", permanent: true },
      { source: "/baskan", destination: "/genel-baskan", permanent: true },
      { source: "/genel-baskan.html", destination: "/genel-baskan", permanent: true },
      { source: "/genelbaskan.html", destination: "/genel-baskan", permanent: true },

      { source: "/baskanlik-divani.html", destination: "/baskanlik-divani", permanent: true },
      { source: "/yonetim.html", destination: "/baskanlik-divani", permanent: true },
      { source: "/yonetim-kurulu.html", destination: "/baskanlik-divani", permanent: true },
      { source: "/yonetim", destination: "/baskanlik-divani", permanent: true },

      { source: "/sube-baskanlari.html", destination: "/#teskilat", permanent: true },
      { source: "/sube-baskanlari", destination: "/#teskilat", permanent: true },
      { source: "/subeler.html", destination: "/#teskilat", permanent: true },
      { source: "/subeler", destination: "/#teskilat", permanent: true },
      { source: "/il-baskanlari.html", destination: "/#teskilat", permanent: true },
      { source: "/teskilat.html", destination: "/#teskilat", permanent: true },
      { source: "/teskilat", destination: "/#teskilat", permanent: true },

      { source: "/hakkimizda.html", destination: "/kurumsal", permanent: true },
      { source: "/hakkimizda", destination: "/kurumsal", permanent: true },
      { source: "/kurumsal.html", destination: "/kurumsal", permanent: true },
      { source: "/tuzuk.html", destination: "/kurumsal", permanent: true },
      { source: "/tuzuk", destination: "/kurumsal", permanent: true },
      { source: "/biz-kimiz.html", destination: "/kurumsal", permanent: true },

      { source: "/haberler.html", destination: "/haberler", permanent: true },
      { source: "/haber.html", destination: "/haberler", permanent: true },
      { source: "/duyurular.html", destination: "/haberler", permanent: true },

      { source: "/bagis.html", destination: "/bagis", permanent: true },
      { source: "/bagis-yap.html", destination: "/bagis", permanent: true },
      { source: "/iban.html", destination: "/bagis", permanent: true },

      { source: "/faaliyetler.html", destination: "/faaliyetler", permanent: true },
      { source: "/etkinlikler.html", destination: "/etkinlikler", permanent: true },
      { source: "/yayinlar.html", destination: "/yayinlar", permanent: true },
      { source: "/dergi.html", destination: "/yayinlar", permanent: true },
      { source: "/videolar.html", destination: "/videolar", permanent: true },
      { source: "/medya.html", destination: "/videolar", permanent: true },
      { source: "/galeri.html", destination: "/videolar", permanent: true },
      { source: "/raporlar.html", destination: "/raporlar", permanent: true },
      { source: "/dosya-arsivi.html", destination: "/dosya-arsivi", permanent: true },
      { source: "/arsiv.html", destination: "/dosya-arsivi", permanent: true },
      { source: "/protokollerimiz.html", destination: "/protokollerimiz", permanent: true },
      { source: "/protokoller.html", destination: "/protokollerimiz", permanent: true },
      { source: "/oncu-sahsiyetler.html", destination: "/oncu-sahsiyetler", permanent: true },

      // Eski burs sorgulama ve diğer tüm bilinmeyen .html / .php sayfalarını ana sayfaya yönlendir
      { source: "/burs/:path*", destination: "/", permanent: true },
      { source: "/:path(.*)\\.html", destination: "/", permanent: true },
      { source: "/:path(.*)\\.php", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
