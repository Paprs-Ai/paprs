"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { MAP_COUNTRIES, type MapCode, type MapCountry } from "../data/countries";
import { useEurope } from "../context/ShowcaseCountry";

// The map pulls in react-simple-maps and d3-geo; loading it on demand keeps
// that code out of the first-paint bundle.
const CountryMap = dynamic(() => import("../components/CountryMap"), { ssr: false });

const flag = (code: string) => String.fromCodePoint(...[...code].map((ch) => 127397 + ch.charCodeAt(0)));
const byStatus = (status: MapCountry["status"]) => MAP_COUNTRIES.filter((c) => c.status === status);

const CARD =
  "flex w-full items-center rounded-xl border bg-white/90 transition-colors duration-300";

export default function Countries() {
  const copy = useEurope();
  // The country the dot on the map passed last. The list only shows it; nothing here is clickable.
  const [current, setCurrent] = useState<MapCode>("ES");
  const t = copy.countries;
  const border = (code: MapCode) => (code === current ? "border-black" : "border-zinc-300");

  return (
    <section
      id="countries"
      className="relative w-full scroll-mt-20 overflow-hidden bg-white text-black lg:scroll-mt-0"
    >
      {/* Background map: fills the section on desktop, sits behind the title gap on phones */}
      <div className="absolute inset-x-0 top-36 h-[500px] [contain:paint] lg:top-1/2 lg:aspect-[8/5] lg:h-auto lg:-translate-y-1/2">
        <CountryMap selected={current} names={copy.names} hq={t.hq} onPass={setCurrent} />
        <div className="map-fade pointer-events-none absolute inset-0" />
      </div>
      <div className="map-fade-section pointer-events-none absolute inset-0 hidden lg:block" />

      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-col px-4 py-16 sm:px-6 md:px-12 lg:py-24 lg:min-h-[max(100svh,720px)] lg:flex-row lg:items-center lg:justify-between lg:px-20 2xl:max-w-[1680px]">
        <div className="lg:w-[25%] xl:w-[31%]">
          <h2 className="font-syne text-3xl leading-[1.05] font-extrabold whitespace-pre-line sm:text-5xl lg:text-[2rem] xl:text-5xl">
            {t.title}
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-700 lg:max-w-[13rem] xl:max-w-sm sm:text-base">{t.body}</p>
        </div>

        <div className="h-[330px] lg:hidden" />

        {/* Launch list: Spain first, then what comes after it */}
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 select-none sm:gap-4 lg:mx-0 lg:w-[29%] xl:w-[27%]">
          {byStatus("live").map((c) => (
            <div
              key={c.code}
              data-on={c.code === current}
              className={`${CARD} justify-between p-3.5 shadow-sm sm:p-4 ${border(c.code)}`}
            >
              <span className="flex items-center gap-2.5 sm:gap-3">
                <span className="text-2xl leading-none sm:text-3xl lg:text-2xl xl:text-3xl" aria-hidden="true">{flag(c.code)}</span>
                <span className="font-syne text-lg leading-none font-extrabold text-black sm:text-xl lg:text-base xl:text-xl">{copy.names[c.code]}</span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0 rounded-full bg-black px-3 py-1.5 text-white lg:px-2 xl:px-3 shadow-sm">
                <span className="block h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                <span className="font-mono text-[11px] font-bold uppercase">{copy.status.live}</span>
              </span>
            </div>
          ))}

          {(["next", "building", "later"] as const).map((status) => (
            <div key={status}>
              <div className="mb-2 flex items-center gap-2 sm:mb-2.5">
                <div className="h-px flex-1 bg-zinc-200" />
                <span className="font-mono text-[11px] font-bold tracking-widest text-zinc-600 uppercase">{copy.status[status]}</span>
                <div className="h-px flex-1 bg-zinc-200" />
              </div>
              <div className={`grid gap-1.5 sm:gap-2 ${status === "building" ? "grid-cols-2" : "grid-cols-3"}`}>
                {byStatus(status).map((c) => (
                  <div
                    key={c.code}
                    data-on={c.code === current}
                    className={`${CARD} flex-col gap-1 px-1 py-2.5 sm:gap-1.5 sm:py-3 ${border(c.code)}`}
                  >
                    <span className="text-xl leading-none sm:text-2xl" aria-hidden="true">{flag(c.code)}</span>
                    <span className="font-mono text-[11px] font-bold tracking-wider text-zinc-600 uppercase">{c.code}</span>
                    <span className="text-center font-syne text-[13px] leading-tight font-bold text-black lg:text-[11px] xl:text-[13px]">{copy.names[c.code]}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
