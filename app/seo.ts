import type { Metadata } from "next";

// Must be the host the site is really served from. Vercel serves www.paprs.app
// and 308-redirects paprs.app to it, so canonicals, the sitemap and og:url use
// www; pointing them at the redirecting apex sends Google conflicting signals.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.paprs.app";

/** Every indexable page, with the date its content last really changed. */
export const INDEXABLE_PAGES: { path: string; lastModified: string }[] = [
  { path: "", lastModified: "2026-12-19" },
  { path: "/calculator", lastModified: "2026-12-19" },
  { path: "/career", lastModified: "2026-12-05" },
  { path: "/privacy", lastModified: "2026-09-01" },
  { path: "/terms", lastModified: "2026-09-01" },
  { path: "/cookies", lastModified: "2026-09-01" },
  { path: "/aviso-legal", lastModified: "2026-09-01" },
];

/**
 * Metadata for a single route: a unique title and description, a self-referencing
 * canonical URL, and matching Open Graph / Twitter text. Without this, a route
 * inherits the home page's title and canonical, and Google treats it as a
 * duplicate of the home page.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: "Paprs" },
    twitter: { card: "summary_large_image", title, description },
  };
}
