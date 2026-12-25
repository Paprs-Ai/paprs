import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "./context/LanguageContext";
import { SITE_URL } from "./seo";

const geistSans = Geist({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const siteUrl = SITE_URL;

const verificationOther: Record<string, string> = {};
if (process.env.NEXT_PUBLIC_BING_VERIFICATION) {
  verificationOther["msvalidate.01"] = process.env.NEXT_PUBLIC_BING_VERIFICATION;
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Paprs — Moving Country in Europe, Step by Step | Spain Live, Germany Next",
    template: "%s | Paprs",
  },
  description:
    "Step-by-step guidance for the paperwork of moving country. Live in Spain for NIE, TIE, padrón and autónomo. Germany, Switzerland, France, Austria and the Netherlands are in progress.",
  applicationName: "Paprs",
  authors: [{ name: "Paprs Team", url: siteUrl }],
  creator: "Paprs",
  publisher: "Paprs",
  // Each route sets its own canonical (see app/seo.ts); this one is the home page's.
  alternates: {
    canonical: siteUrl,
  },
  // Only emit verification tags that are really configured: a placeholder token
  // verifies nothing and is noise in every page's <head>.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    other: verificationOther,
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Paprs — Moving Country in Europe, Step by Step | Spain Live, Germany Next",
    description:
      "Which papers, in what order, by when. Live in Spain. Germany is next, then Switzerland, France, Austria and the Netherlands.",
    siteName: "Paprs",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paprs — Moving Country in Europe, Step by Step | Spain Live, Germany Next",
    description:
      "Which papers, in what order, by when. Live in Spain. Germany is next.",
    creator: "@paprsapp",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "relocation",
};

// Site-wide structured data only. Page-specific markup (the FAQ) lives on the
// page that shows it: Google requires structured data to match visible content.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Paprs",
      description:
        "Step-by-step guide to the paperwork of moving country in Europe. Live in Spain; more countries in progress.",
      inLanguage: "en",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Paprs",
      url: siteUrl,
      logo: `${siteUrl}/apple-icon.png`,
      sameAs: ["https://twitter.com/paprsapp", "https://github.com/Paprs-Ai"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@paprs.app",
        availableLanguage: ["English", "Spanish", "Catalan", "French", "German", "Dutch"],
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${siteUrl}/#software`,
      name: "Paprs",
      url: "https://app.paprs.app",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "EUR",
      },
      publisher: { "@id": `${siteUrl}/#organization` },
      description:
        "Step-by-step guidance for relocation paperwork. Available for Spain: NIE/TIE, empadronamiento and autónomo taxes. More European countries in progress.",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#000000] text-[#f4f4f5] font-sans selection:bg-white selection:text-black">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
