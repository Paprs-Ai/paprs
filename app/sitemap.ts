import type { MetadataRoute } from "next";
import { SITE_URL } from "./seo";

// Google uses <lastmod> only when it is consistently accurate, and ignores
// <changefreq> and <priority>. Bump a date here when that page's content
// really changes, instead of stamping every URL with the build time.
const pages: { path: string; lastModified: string }[] = [
  { path: "", lastModified: "2026-12-19" },
  { path: "/calculator", lastModified: "2026-12-19" },
  { path: "/career", lastModified: "2026-12-05" },
  { path: "/privacy", lastModified: "2026-09-01" },
  { path: "/terms", lastModified: "2026-09-01" },
  { path: "/cookies", lastModified: "2026-09-01" },
  { path: "/aviso-legal", lastModified: "2026-09-01" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, lastModified }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
  }));
}
