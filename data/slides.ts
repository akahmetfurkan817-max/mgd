export interface HomeSlideItem {
  id: string;
  badge: string;
  badgeColor?: string;
  title: string;
  subtitle: string;
  image: string;
  mobileImage?: string;
  mobileFit?: "contain" | "cover";
  hiddenLink?: string;
  linkUrl: string;
  buttonText: string;
  date?: string;
}

export const HOME_SLIDES: HomeSlideItem[] = [
  {
    id: "slide-yeniden-mgd",
    badge: "MİLLİ GENÇLİK HAREKETİ",
    badgeColor: "bg-blue-600",
    title: "",
    subtitle: "",
    image: "/api/media/1795787577155-slider.jpg",
    mobileImage: "/api/media/1795787421178-mobil-slider.jpg",
    mobileFit: "cover",
    hiddenLink: "",
    linkUrl: "",
    buttonText: "",
    date: "Resmî Kampanya",
  },
  {
    id: "slide-1795789976043",
    badge: "MİLLİ GENÇLİK HAREKETİ",
    badgeColor: "bg-primary",
    title: "",
    subtitle: "",
    image: "/api/media/1795811979093-mgb.jpg",
    mobileImage: "/api/media/1795812347181-mbg_mobil2.jpg",
    mobileFit: "cover",
    hiddenLink: "https://milbis.net/basvuru/burs",
    linkUrl: "",
    buttonText: "",
    date: "Yeni Duyuru",
  },
];
