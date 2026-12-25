"use client";

import React, { memo } from "react";
import { FileText, Home, IdCard, Landmark, Lock, RefreshCw, X } from "lucide-react";
import { COUNTRY_LIST, type LoopNode } from "../data/countries";
import { useEurope, useShowcaseCountry } from "../context/ShowcaseCountry";
import { CountryTabs, Swap } from "./CountryTabs";

// Scenes for the pinned "without Paprs" story. They are memoised because the
// parent re-renders on every scroll frame.

const LOOP: Array<{ id: LoopNode; icon: typeof Home; place: string }> = [
  { id: "bank", icon: Landmark, place: "sm:top-0 sm:left-0" },
  { id: "home", icon: Home, place: "sm:top-0 sm:right-0" },
  { id: "address", icon: FileText, place: "sm:bottom-0 sm:right-0" },
  { id: "id", icon: IdCard, place: "sm:bottom-0 sm:left-0" },
];

const R = 200;
const CX = 340;
const CY = 230;
const onCircle = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
};

/** Clockwise arrowheads, each just before the circle runs under the next card. */
const ARROWS = [-72, 27, 108, 207];

/** What locks the next card, pinned to the middle of each side of the circle. */
const LOCKS: Array<{ id: LoopNode; at: string }> = [
  { id: "home", at: "top-[30px] left-1/2" },
  { id: "address", at: "top-1/2 left-[calc(50%+200px)]" },
  { id: "id", at: "top-[430px] left-1/2" },
  { id: "bank", at: "top-1/2 left-[calc(50%-200px)]" },
];

/** Four papers that each need the previous one, in the words of the chosen country. */
export const PaperLoop = memo(function PaperLoop({ active }: { active: boolean }) {
  const copy = useEurope();
  const { country } = useShowcaseCountry();
  const t = copy.pain.loop;

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col items-center gap-4 @container sm:gap-6">
      <CountryTabs />
      <div className={`paper-loop relative grid w-full grid-cols-2 gap-2 sm:block sm:h-[460px] ${active ? "" : "is-paused"}`}>
        <svg
          className="absolute top-0 left-1/2 hidden h-[460px] w-[680px] max-w-none -translate-x-1/2 sm:block"
          viewBox="0 0 680 460"
          fill="none"
          aria-hidden="true"
        >
          <circle cx={CX} cy={CY} r={122} stroke="#e4e4e7" strokeDasharray="3 3" />
          <circle cx={CX} cy={CY} r={216} stroke="#f0f0f1" strokeDasharray="4 4" />
          <circle cx={CX} cy={CY} r={R} stroke="#18181b" strokeWidth="2" strokeDasharray="6 6" className="animate-line-dash" />
          {ARROWS.map((deg) => {
            const { x, y } = onCircle(deg);
            return (
              <path
                key={deg}
                d="M5 0 L-6 -5.5 L-3.5 0 L-6 5.5 z"
                fill="#18181b"
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg + 90})`}
              />
            );
          })}
        </svg>

        {LOCKS.map(({ id, at }, i) => (
          <div key={id} className={`absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 sm:block ${at}`} aria-hidden="true">
            <span className="loop-pulse absolute inset-0 rounded-full border border-zinc-400" style={{ animationDelay: `${i * 0.6}s` }} />
            <span className="relative flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-black shadow-xs">
              <Lock className="h-3 w-3 shrink-0" />
              <Swap id={country.code}>{country.loop[id].needs}</Swap>
            </span>
          </div>
        ))}

        <div className="absolute top-1/2 left-1/2 z-0 hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center sm:flex">
          <div className="relative">
            <span className="loop-pulse absolute -inset-1.5 rounded-full border border-zinc-300" aria-hidden="true" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-black bg-white font-syne text-3xl font-black text-black shadow-lg" aria-hidden="true">
              ?
            </span>
          </div>
          <p className="mt-3 max-w-[210px] font-syne text-[15px] leading-tight font-extrabold text-black">{t.question}</p>
          <p className="mt-1 flex max-w-[210px] items-center gap-1.5 text-[12px] leading-tight text-zinc-600">
            <RefreshCw className="h-3 w-3 shrink-0 animate-spin [animation-duration:8s]" aria-hidden="true" />
            {t.badge}
          </p>
        </div>

        {LOOP.map(({ id, icon: Icon, place }, i) => (
          <div
            key={id}
            className={`relative z-10 rounded-2xl border border-zinc-200 bg-white p-3 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.18)] sm:absolute sm:w-[196px] @min-[660px]:w-[248px] sm:p-4 ${place}`}
          >
            <div className="flex items-center gap-2 text-[12px] text-zinc-600">
              <Icon className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
              <span className="truncate">{t.nodes[id]}</span>
            </div>
            <Swap id={country.code} delay={i * 70}>
              <span
                className="mt-1.5 block font-syne text-[15px] leading-tight font-extrabold text-black sm:text-lg"
              >
                {country.loop[id].name}
              </span>
              <span className="mt-2 block border-t border-dashed border-zinc-200 pt-2 text-[12px] leading-snug text-zinc-600">
                {t.asksFor}
                <span className="block font-semibold text-black">{country.loop[id].needs}</span>
              </span>
            </Swap>
          </div>
        ))}
      </div>
    </div>
  );
});

/** Departure-board view of the first deadline in each country. */
export const DeadlineBoard = memo(function DeadlineBoard({ active }: { active: boolean }) {
  const copy = useEurope();
  const { country, select } = useShowcaseCountry();
  const t = copy.pain.clocks;

  return (
    <div className="mx-auto w-full max-w-[700px]">
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1.5 text-black shadow-[0_24px_60px_-32px_rgba(0,0,0,0.25)] sm:rounded-3xl sm:p-3">
        <div className="hidden grid-cols-[1.05fr_1.35fr_1.35fr] gap-3 px-3 pt-1 pb-2 text-[12px] text-zinc-600 sm:grid" aria-hidden="true">
          <span>{t.columns.country}</span>
          <span>{t.columns.paper}</span>
          <span className="text-right">{t.columns.time}</span>
        </div>
        <ul aria-label={t.boardTitle}>
          {COUNTRY_LIST.map((c, i) => {
            const selected = c.code === country.code;
            return (
              <li key={c.code} className={`board-item py-1 sm:py-1.5 ${i ? "border-t border-zinc-200" : ""}`}>
                <button
                  type="button"
                  onClick={() => select(c.code)}
                  aria-pressed={selected}
                  tabIndex={active ? 0 : -1}
                  className={`board-row grid w-full cursor-pointer grid-cols-[1fr_1.15fr] items-center gap-x-3 rounded-xl px-2.5 py-1 text-left transition-colors duration-500 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black sm:grid-cols-[1.05fr_1.35fr_1.35fr] sm:px-3 sm:py-2 ${
                    selected ? "bg-zinc-100" : "hover:bg-zinc-50"
                  } ${active ? "is-in" : ""}`}
                  style={{ transitionDelay: active ? `${i * 70}ms` : "0ms" }}
                >
                  <span className="min-w-0">
                    <span className="block font-syne text-[14px] font-bold sm:text-[17px]">{copy.names[c.code]}</span>
                    <span className="block truncate text-[12px] text-zinc-600 sm:hidden">{c.route.name}</span>
                  </span>
                  <span className="hidden min-w-0 sm:block">
                    <span className="block truncate text-[14px] font-medium">{c.route.name}</span>
                    <span className="block truncate text-[12px] text-zinc-600">{c.route.office}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-[15px] font-bold tabular-nums sm:text-base xl:text-xl">{t.time[c.code].value}</span>
                    <span className="block text-[11px] leading-tight text-zinc-600 sm:text-[12px]">{t.time[c.code].from}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-2.5 px-2 text-[11px] leading-snug text-zinc-600 sm:text-[12px]">{t.footnote}</p>
    </div>
  );
});

/** Three nearly complete folders, each stopped by one small gap. */
export const DeskCheck = memo(function DeskCheck({ active }: { active: boolean }) {
  const copy = useEurope();
  const t = copy.pain.desk;

  return (
    <div className="mx-auto w-full max-w-[700px]">
      <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
        {t.items.map((item, i) => (
          <div
            key={item.country}
            className={`desk-paper short-tight relative flex flex-col rounded-2xl border border-zinc-200 bg-[#FAF9F6] p-3 sm:min-h-[290px] sm:p-4 ${active ? "is-in" : ""}`}
            style={{ transitionDelay: active ? `${i * 110}ms` : "0ms" }}
          >
            <span className="text-[12px] text-zinc-600">{copy.names[item.country]}</span>
            <span className="mt-0.5 pr-32 font-syne text-[14px] leading-tight font-extrabold [overflow-wrap:anywhere] text-black sm:mt-1 sm:pr-0 sm:text-[16px]">
              {item.paper}
            </span>
            <div className="my-3 hidden space-y-1.5 sm:block" aria-hidden="true">
              <div className="h-1.5 w-[92%] rounded-full bg-black/10" />
              <div className="h-1.5 w-[74%] rounded-full bg-black/10" />
              <div className="h-1.5 w-[83%] rounded-full bg-black/10" />
            </div>
            <span className="mt-1 text-[12px] font-semibold text-black sm:mt-0 sm:text-[13px]">{item.brought}</span>
            <span className="short-hide text-[12px] leading-snug text-zinc-600 sm:mt-1 sm:text-[13px]">{item.problem}</span>
            <span
              className={`desk-stamp absolute top-3 right-3 inline-flex w-fit items-center gap-1 rounded-md border-2 border-black bg-white px-2 py-0.5 text-[12px] font-bold text-black sm:static sm:mt-auto sm:py-1 sm:text-[13px] ${active ? "is-in" : ""}`}
              style={{ animationDelay: `${450 + i * 220}ms` }}
            >
              <X className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
              {item.verdict}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-zinc-100 px-4 py-3 text-black sm:mt-3 sm:px-5 sm:py-4">
        <div>
          <p className="font-syne text-[15px] font-bold sm:text-lg">{t.outcome}</p>
          <p className="text-[12px] text-zinc-600 sm:text-[13px]">{t.outcomeSub}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold sm:text-[13px]">
          {t.stamp}
        </span>
      </div>
    </div>
  );
});
