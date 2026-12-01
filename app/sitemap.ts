import type { MetadataRoute } from "next";
import { LEADERS, PRESIDENT } from "@/data/leaders";
import { slugify } from "@/lib/slug";

const BASE_URL = "https://www.milligenclik.org.tr";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/kurumsal", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/genel-baskan", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/baskanlik-divani", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/iletisim", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/haberler", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/faaliyetler", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/etkinlikler", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/bagis", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/oncu-sahsiyetler", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/dosya-arsivi", priority: 0.75, changeFrequency: "weekly" as const },
    { path: "/yayinlar", priority: 0.75, changeFrequency: "weekly" as const },
    { path: "/videolar", priority: 0.75, changeFrequency: "weekly" as const },
    { path: "/raporlar", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/protokollerimiz", priority: 0.7, changeFrequency: "monthly" as const },
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const leaderSlugs = [
    slugify(PRESIDENT.name),
    ...LEADERS.map((l) => slugify(l.name) || l.id),
  ].filter(Boolean);

  for (const slug of leaderSlugs) {
    entries.push({
      url: `${BASE_URL}/baskanlik-divani/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
