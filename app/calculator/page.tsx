import type { Metadata } from "next";
import CalculatorClient from "./CalculatorClient";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://paprs.app";

export const metadata: Metadata = {
  title: "Salary & Income Tax Calculator 2026: Spain, France, Germany, Switzerland",
  description:
    "Free European salary calculator: gross to estimated net pay for Spain (all 15 autonomous communities), France, Germany and Switzerland. Income tax, social security, employer cost, self-employed contributions. Estimate only.",
  keywords: [
    "Europe salary calculator",
    "EU net salary calculator",
    "Spain salary calculator",
    "IRPF calculator 2026",
    "gross to net Germany",
    "France net salary calculator",
    "autónomo cuota calculator",
    "calculadora salario neto España",
  ],
  alternates: { canonical: `${siteUrl}/calculator` },
  openGraph: {
    type: "website",
    url: `${siteUrl}/calculator`,
    title: "Free Salary & Income Tax Calculator for Europe 2026",
    description:
      "Gross to net for Spain, France, Germany and Switzerland. Income tax, social security, employer cost. Free, no sign-up.",
    siteName: "Paprs",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Salary & Income Tax Calculator for Europe 2026",
    description:
      "Gross to net for Spain, France, Germany and Switzerland. Income tax, social security, employer cost. Free, no sign-up.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Paprs Europe Salary & Income Tax Calculator",
  url: `${siteUrl}/calculator`,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  description:
    "Free estimator for net salary in Spain, France, Germany and Switzerland: income tax, employee social security, employer cost and self-employed contributions.",
};

export default function CalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <CalculatorClient />
    </>
  );
}
