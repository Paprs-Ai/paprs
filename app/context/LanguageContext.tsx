"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { europeCopy, type EuropeCopy } from "../i18n/europe";
import type { BaseLanguage, Language, Locale, Translations } from "../i18n/language.types";
import { homePath, isHomePath, isLanguage } from "../i18n/routes";
import { translations } from "../i18n/translations";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  dict: Translations;
  europe: EuropeCopy;
  /** True on the home page, where every language has its own address. */
  hasOwnUrl: boolean;
}

const STORAGE_KEY = "paprs_landing_language";

const base = (lang: BaseLanguage): Locale => ({ dict: translations[lang], europe: europeCopy[lang] });

// French, German and Dutch are separate files, so other visitors never download them.
const LOADERS: Record<Language, () => Locale | Promise<Locale>> = {
  en: () => base("en"),
  es: () => base("es"),
  ca: () => base("ca"),
  fr: () => import("../i18n/locales/fr").then((m) => m.locale),
  de: () => import("../i18n/locales/de").then((m) => m.locale),
  nl: () => import("../i18n/locales/nl").then((m) => m.locale),
};

const INITIAL = { language: "en" as Language, ...base("en") };

const LanguageContext = createContext<LanguageContextValue>({ ...INITIAL, setLanguage: () => {}, hasOwnUrl: false });

function save(language: Language) {
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Ignore storage errors (e.g. incognito)
  }
}

/** Every page except the home page: one address, and the text follows the saved choice. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(INITIAL);
  const wanted = useRef<Language | null>("en");
  const onHome = isHomePath(usePathname());

  const show = useCallback(async (language: Language) => {
    wanted.current = language;
    try {
      const locale = await LOADERS[language]();
      // A newer choice made while this one was loading wins.
      if (wanted.current !== language) return;
      setCurrent({ language, ...locale });
      document.documentElement.lang = language;
    } catch {
      // The language file did not load: keep the language already on screen.
    }
  }, []);

  // Runs again when the visitor leaves the home page, where the language may have changed.
  useEffect(() => {
    if (onHome) {
      // The address decides there (see HomeLanguage): load nothing, and drop a load still under way.
      wanted.current = null;
      return;
    }
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Ignore localStorage errors (e.g. incognito)
    }
    // English for everyone until they pick a language themselves.
    if (isLanguage(saved)) show(saved);
  }, [show, onHome]);

  const setLanguage = useCallback(
    (lang: Language) => {
      save(lang);
      show(lang);
    },
    [show],
  );

  const value = useMemo(() => ({ ...current, setLanguage, hasOwnUrl: false }), [current, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** The home page: the address decides the language, and choosing another one opens its address. */
export function HomeLanguage({ language, locale, children }: { language: Language; locale?: Locale; children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = language;
    // The legal and career pages follow the language the visitor was reading. A plain
    // visit to "/" is not a choice, though, so it must not replace a saved language.
    if (language !== "en") save(language);
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      ...(locale ?? base(language as BaseLanguage)),
      hasOwnUrl: true,
      setLanguage: (next) => {
        if (next === language) return;
        save(next);
        // Stay at the same place on the page: the layout is the same in every language.
        router.push(homePath(next), { scroll: false });
      },
    }),
    [language, locale, router],
  );

  // <html lang> is "en" in the static file, so mark the language here as well.
  return (
    <LanguageContext.Provider value={value}>
      <div lang={language} className="contents">{children}</div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
