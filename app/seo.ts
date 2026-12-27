import type { Metadata } from "next";
import type { Language } from "./i18n/language.types";
import { HOME_META, LANGUAGE_CODES, TRANSLATED, homePath } from "./i18n/routes";

// Must be the host the site is really served from. Vercel serves www.paprs.app
// and 308-redirects paprs.app to it, so canonicals, the sitemap and og:url use
// www; pointing them at the redirecting apex sends Google conflicting signals.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.paprs.app";

/** A page that sets its own Open Graph text loses the image from app/opengraph-image.tsx, so name it. */
const SHARE_IMAGE = [
  {
    // Raise the number when the picture changes: social networks keep the old one per address.
    url: "/opengraph-image?v=2",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "Paprs: moving country in Europe, step by step",
  },
];

/** Every indexable page, with the date its content last really changed. */
export const INDEXABLE_PAGES: { path: string; lastModified: string }[] = [
  { path: "", lastModified: "2026-12-27" },
  ...TRANSLATED.map((lang) => ({ path: homePath(lang), lastModified: "2026-12-27" })),
  { path: "/career", lastModified: "2026-12-05" },
  { path: "/privacy", lastModified: "2026-09-01" },
  { path: "/terms", lastModified: "2026-12-27" },
  { path: "/cookies", lastModified: "2026-09-01" },
  { path: "/aviso-legal", lastModified: "2026-12-27" },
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
    openGraph: { type: "website", url, title, description, siteName: "Paprs", images: SHARE_IMAGE },
    twitter: { card: "summary_large_image", title, description, images: SHARE_IMAGE },
  };
}

const homeUrl = (language: Language) => (language === "en" ? SITE_URL : `${SITE_URL}${homePath(language)}`);

/**
 * Metadata for the home page in one language. Every version lists all the others
 * and itself (hreflang), because Google ignores the tags when they are not mutual.
 */
export function homeMetadata(language: Language): Metadata {
  const { title, description, ogLocale } = HOME_META[language];
  const url = homeUrl(language);
  const ogTitle = language === "en" ? "European Bureaucracy, Step by Step | Paprs" : title;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(LANGUAGE_CODES.map((code) => [code, homeUrl(code)])),
        "x-default": SITE_URL,
      },
    },
    openGraph: { type: "website", url, title: ogTitle, description, siteName: "Paprs", locale: ogLocale, images: SHARE_IMAGE },
    twitter: { card: "summary_large_image", title: ogTitle, description, creator: "@paprsapp", images: SHARE_IMAGE },
  };
}
