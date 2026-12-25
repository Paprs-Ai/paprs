"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from "react";
import { europeCopy, type EuropeCopy } from "../i18n/europe";
import type { BaseLanguage, Language, Locale, Translations } from "../i18n/language.types";
import { translations } from "../i18n/translations";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  dict: Translations;
  europe: EuropeCopy;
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

const isLanguage = (value: string | null): value is Language => !!value && Object.hasOwn(LOADERS, value);

const INITIAL = { language: "en" as Language, ...base("en") };

const LanguageContext = createContext<LanguageContextValue>({ ...INITIAL, setLanguage: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(INITIAL);
  const wanted = useRef<Language>("en");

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

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Ignore localStorage errors (e.g. incognito)
    }
    // English for everyone until they pick a language themselves.
    if (isLanguage(saved)) show(saved);
  }, [show]);

  const setLanguage = useCallback(
    (lang: Language) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
      show(lang);
    },
    [show],
  );

  const value = useMemo(() => ({ ...current, setLanguage }), [current, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
