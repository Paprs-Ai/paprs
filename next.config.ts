import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Inline the (Tailwind) CSS in <head> instead of render-blocking <link>s.
    // Most visitors to this marketing site are first-time, so they gain more
    // from one fewer round trip than they lose from uncached styles.
    inlineCss: true,
  },
  async redirects() {
    return [
      // /careers duplicated /career; one URL per page keeps signals on one page.
      { source: "/careers", destination: "/career", permanent: true },
      // English is the default and lives at "/"; this catches guessed links.
      { source: "/en", destination: "/", permanent: true },
      // The calculator is off until it covers the new countries. Temporary (307), so
      // search engines keep the URL. To bring it back, remove this line and restore its
      // links in app/components/HomePage.tsx, app/components/NotFoundLinks.tsx, app/seo.ts and public/llms.txt.
      { source: "/calculator", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
