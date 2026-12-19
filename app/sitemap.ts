import type { MetadataRoute } from "next";
import { INDEXABLE_PAGES, SITE_URL } from "./seo";

// Google uses <lastmod> only when it is consistently accurate, and ignores
// <changefreq> and <priority>. Bump a date in INDEXABLE_PAGES (app/seo.ts) when
// that page's content really changes, instead of stamping the build time.
export default function sitemap(): MetadataRoute.Sitemap {
  return INDEXABLE_PAGES.map(({ path, lastModified }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
  }));
}
