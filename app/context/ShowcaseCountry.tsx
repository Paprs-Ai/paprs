"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { COUNTRIES, COUNTRY_CODES, type Country, type CountryCode } from "../data/countries";
import { useLanguage } from "./LanguageContext";

const STEP_MS = 4200;
/** Hold the change until the page has been still this long, so it never costs a scroll frame. */
const QUIET_MS = 350;

interface ShowcaseCountryValue {
  country: Country;
  /** Picking a country stops the automatic tour for good. */
  select: (code: CountryCode) => void;
}

const ShowcaseCountryContext = createContext<ShowcaseCountryValue>({
  country: COUNTRIES.ES,
  select: () => {},
});

/**
 * The one country every scene on the page is showing. It moves on by itself until
 * the visitor picks one. It stays still in a hidden tab and with reduced motion.
 */
export function ShowcaseCountryProvider({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState<CountryCode>("ES");
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (pinned || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastScroll = 0;
    let timer = 0;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    const advance = () => {
      const busy = document.hidden || performance.now() - lastScroll < QUIET_MS;
      if (!busy) setCode((c) => COUNTRY_CODES[(COUNTRY_CODES.indexOf(c) + 1) % COUNTRY_CODES.length]);
      timer = window.setTimeout(advance, busy ? QUIET_MS : STEP_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    timer = window.setTimeout(advance, STEP_MS);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [pinned]);

  const select = useCallback((next: CountryCode) => {
    setPinned(true);
    setCode(next);
  }, []);

  const value = useMemo(() => ({ country: COUNTRIES[code], select }), [code, select]);
  return <ShowcaseCountryContext.Provider value={value}>{children}</ShowcaseCountryContext.Provider>;
}

export const useShowcaseCountry = () => useContext(ShowcaseCountryContext);

export function useEurope() {
  return useLanguage().europe;
}
