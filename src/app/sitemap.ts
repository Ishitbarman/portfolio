import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";
import { sides } from "@/sides/registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/profile`, priority: 0.9 },
    ...sides.map((s) => ({ url: `${SITE_URL}${s.route}`, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, priority: p.featured ? 0.6 : 0.4 })),
  ];
}
