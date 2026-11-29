import type { MetadataRoute } from "next";
import { ISLANDS, SITE_URL } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    ...ISLANDS.map((i) => ({ url: `${SITE_URL}${i.href}`, changeFrequency: "monthly" as const, priority: 0.8 }))
  ];
}
