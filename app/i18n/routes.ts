import type { Language } from "./language.types";

/**
 * The home page has one address per language, so search engines can index each
 * translation. English is the default and lives at "/".
 */
export const LANGUAGE_CODES = ["en", "es", "ca", "de", "fr", "nl"] as const satisfies readonly Language[];
export const TRANSLATED: Language[] = LANGUAGE_CODES.filter((code) => code !== "en");

export const isLanguage = (value: string | null): value is Language =>
  !!value && (LANGUAGE_CODES as readonly string[]).includes(value);

export const homePath = (language: Language) => (language === "en" ? "/" : `/${language}`);

/** True for the addresses that decide the language themselves. */
export const isHomePath = (pathname: string) => LANGUAGE_CODES.some((code) => homePath(code) === pathname);

/** Title and description of the home page in each language, as shown in search results. */
export const HOME_META: Record<Language, { title: string; description: string; ogLocale: string }> = {
  en: {
    title: "NIE, TIE, Padrón: Moving to Spain and Europe | Paprs",
    description:
      "Moving to Spain? See which paperwork you need, in what order and by when: NIE, TIE, padrón and more, with official links. Free for up to 3 tasks.",
    ogLocale: "en_US",
  },
  es: {
    title: "NIE, TIE y padrón: mudarse a España y Europa | Paprs",
    description:
      "¿Te mudas a España? Descubre qué trámites necesitas, en qué orden y para cuándo: NIE, TIE, empadronamiento y más, con enlaces oficiales. Gratis hasta 3 tareas.",
    ogLocale: "es_ES",
  },
  ca: {
    title: "NIE, TIE i padró: viure a Espanya i Europa | Paprs",
    description:
      "Et trasllades a Espanya? Descobreix quins tràmits necessites, en quin ordre i per a quan: NIE, TIE, empadronament i més, amb enllaços oficials. Gratis fins a 3 tasques.",
    ogLocale: "ca_ES",
  },
  de: {
    title: "NIE, TIE, Padrón: Umzug nach Spanien und Europa | Paprs",
    description:
      "Du ziehst nach Spanien? Sieh, welche Unterlagen du brauchst, in welcher Reihenfolge und bis wann: NIE, TIE, Padrón und mehr, mit offiziellen Links. Bis zu 3 Aufgaben gratis.",
    ogLocale: "de_DE",
  },
  fr: {
    title: "NIE, TIE, padrón : s'installer en Espagne et en Europe | Paprs",
    description:
      "Vous partez en Espagne ? Voyez quelles démarches faire, dans quel ordre et pour quand : NIE, TIE, padrón et plus, avec les liens officiels. Gratuit jusqu'à 3 tâches.",
    ogLocale: "fr_FR",
  },
  nl: {
    title: "NIE, TIE, padrón: verhuizen naar Spanje en Europa | Paprs",
    description:
      "Verhuis je naar Spanje? Zie welk papierwerk je nodig hebt, in welke volgorde en voor wanneer: NIE, TIE, padrón en meer, met officiële links. Gratis tot 3 taken.",
    ogLocale: "nl_NL",
  },
};
