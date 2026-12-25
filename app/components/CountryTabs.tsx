"use client";

import React from "react";
import { COUNTRY_CODES } from "../data/countries";
import { useEurope, useShowcaseCountry } from "../context/ShowcaseCountry";

/** Segmented control that sets the country shown across the page. */
export function CountryTabs({ className = "" }: { className?: string }) {
  const { country, select } = useShowcaseCountry();
  const copy = useEurope();
  const index = COUNTRY_CODES.indexOf(country.code);

  return (
    <div
      role="group"
      aria-label={copy.chooseCountry}
      className={`relative grid w-full max-w-sm grid-cols-6 rounded-full bg-zinc-100 p-1 ${className}`}
    >
      <span
        aria-hidden="true"
        className="country-tab-thumb absolute inset-y-1 left-1 rounded-full bg-white shadow-sm ring-1 ring-zinc-200"
        style={{ width: "calc((100% - 0.5rem) / 6)", transform: `translateX(${index * 100}%)` }}
      />
      {COUNTRY_CODES.map((code) => {
        const active = code === country.code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => select(code)}
            aria-pressed={active}
            aria-label={copy.names[code]}
            title={copy.names[code]}
            className={`relative z-10 min-h-11 cursor-pointer rounded-full text-[13px] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
              active ? "text-black" : "text-zinc-600 hover:text-black"
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}

/** Text that cross-fades whenever `id` changes. */
export function Swap({
  id,
  children,
  className = "",
  delay = 0,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <span key={id} className={`country-swap block ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </span>
  );
}
