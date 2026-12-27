import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePage from "../components/HomePage";
import { HomeLanguage } from "../context/LanguageContext";
import type { Language, Locale } from "../i18n/language.types";
import { TRANSLATED, isLanguage } from "../i18n/routes";
import { homeMetadata } from "../seo";

// The home page in every language except English, which is app/page.tsx.
// Anything else in this position is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return TRANSLATED.map((lang) => ({ lang }));
}

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLanguage(lang) ? homeMetadata(lang) : {};
}

// Spanish and Catalan are already in the page's code; these three are passed in.
const FILES: Partial<Record<Language, () => Promise<Locale>>> = {
  de: () => import("../i18n/locales/de").then((m) => m.locale),
  fr: () => import("../i18n/locales/fr").then((m) => m.locale),
  nl: () => import("../i18n/locales/nl").then((m) => m.locale),
};

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return (
    <HomeLanguage language={lang} locale={await FILES[lang]?.()}>
      <HomePage />
    </HomeLanguage>
  );
}
