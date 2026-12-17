import type { MetadataRoute } from "next";
import { brand } from "@/brand";
import { units } from "@/content/units";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${brand.url}/`, priority: 1 },
    ...units.map((u) => ({ url: `${brand.url}/units/${u.slug}`, priority: 0.8 })),
    { url: `${brand.url}/review`, priority: 0.9 },
  ];
}
