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
    default: "Paprs — Spanish Bureaucracy Navigator | NIE, TIE, Padrón & Autónomo",
    template: "%s | Paprs",
  },
  description:
    "Navigate Spanish bureaucracy with confidence. Get your NIE, TIE residency card, empadronamiento, autónomo taxes, and digital nomad visas sorted with verified, step-by-step interactive guidance.",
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
    title: "Paprs — Spanish Bureaucracy Navigator | NIE, TIE, Padrón & Autónomo",
    description:
      "Eliminate Spanish paperwork chaos. Get your NIE, TIE, empadronamiento, digital nomad visa, and autónomo taxes sorted step by step.",
    siteName: "Paprs",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paprs — Spanish Bureaucracy Navigator | NIE, TIE, Padrón & Autónomo",
    description:
      "Navigate Spanish bureaucracy with confidence. NIE, TIE, padrón, taxes and more — plain language, step by step.",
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
        "Step-by-step guide to Spanish bureaucracy, residency, NIE, TIE, empadronamiento, and autónomo taxes.",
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
        availableLanguage: ["English", "Spanish", "Catalan"],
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
        "Step-by-step guidance platform for Spanish bureaucracy, NIE/TIE residency cards, empadronamiento, and autónomo taxes.",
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
