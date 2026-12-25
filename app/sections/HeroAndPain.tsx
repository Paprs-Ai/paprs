"use client";

import { AlertTriangle, ChevronRight, Globe } from "lucide-react";
import React, { useEffect, useState } from "react";
import DocumentCard from "../components/DocumentCard";
import { PaprsWebDashboard } from "../components/BrowserWindow";
import { DeadlineBoard, DeskCheck, PaperLoop } from "../components/PainScenes";
import { useEurope } from "../context/ShowcaseCountry";
import type { CountryCode } from "../data/countries";
import { useScrollProgress } from "../hooks/useScrollProgress";
import { useLanguage } from "../context/LanguageContext";

/** One paper per country: the same request, in four languages. */
const PILE: CountryCode[] = ["ES", "DE", "FR", "NL"];

// ─── Stat counter (monochrome variant) ─────────────────────────────────────────────
function StatCounter({
  target,
  label,
  sublabel,
  isActive,
}: {
  /** null shows an infinity sign. */
  target: number | null;
  label: string;
  sublabel?: string;
  isActive: boolean;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isActive || target === null) return;
    const steps = 40;
    let current = 0;
    const timer = setInterval(() => {
      current += 1;
      setValue(Math.round((current / steps) * target));
      if (current >= steps) clearInterval(timer);
    }, 700 / steps);
    return () => clearInterval(timer);
  }, [isActive, target]);

  return (
    <div className="flex flex-col short-tight rounded-2xl bg-zinc-100 p-3 sm:p-5">
      <span className="font-syne text-3xl leading-none font-extrabold tabular-nums text-black sm:text-5xl">
        {target === null ? "∞" : isActive ? value : 0}
      </span>
      <span className="mt-1.5 text-[13px] leading-snug font-semibold text-black sm:mt-2 sm:text-[15px]">{label}</span>
      {sublabel && <span className="text-[12px] leading-snug text-zinc-600 sm:text-[13px]">{sublabel}</span>}
    </div>
  );
}

// ─── Slide dot indicator ───────────────────────────────────────────────────────
function SlideDots({ total, active }: { total: number; active: number }) {
  return (
    <div className="flex gap-2 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`rounded-full transition-all duration-500 ${
            i === active ? "w-5 h-1.5 bg-black" : "w-1.5 h-1.5 bg-zinc-300"
          }`}
        />
      ))}
    </div>
  );
}

export default function HeroAndPain() {
  const { ref, progress: rawProgress, reduced } = useScrollProgress();
  // Reduced motion: hold the hero still, then cut straight to the first slide.
  const progress = reduced && rawProgress < 0.18 ? 0 : rawProgress;
  const [lettersAnimate, setLettersAnimate] = useState(false);
  const { dict } = useLanguage();
  const { pain } = useEurope();



  useEffect(() => {
    const t = setTimeout(() => setLettersAnimate(true), 500);
    return () => clearTimeout(t);
  }, []);

  const interp = (val: number, inMin: number, inMax: number, outMin: number, outMax: number) => {
    if (val <= inMin) return outMin;
    if (val >= inMax) return outMax;
    return outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);
  };

  const leftWidth = interp(progress, 0.05, 0.18, 50, 100);
  const rightWidth = interp(progress, 0.05, 0.18, 50, 0);
  const heroTextOpacity = interp(progress, 0, 0.10, 1, 0);
  const rightCardsX = interp(progress, 0, 0.15, 0, 120);

  const bgR = Math.round(interp(progress, 0.05, 0.18, 255, 255));
  const bgG = Math.round(interp(progress, 0.05, 0.18, 255, 255));
  const bgB = Math.round(interp(progress, 0.05, 0.18, 255, 255));
  const leftBgColor = `rgb(${bgR},${bgG},${bgB})`;

  const d1 = { x: interp(progress, 0, 0.18, -24, 18), y: interp(progress, 0, 0.18, -26, -6),  r: interp(progress, 0, 0.18, -15, -4) };
  const d2 = { x: interp(progress, 0, 0.18, -12, 22), y: interp(progress, 0, 0.18,  26,  6),  r: interp(progress, 0, 0.18,  20,  8) };
  const d3 = { x: interp(progress, 0, 0.18, -32, 20), y: interp(progress, 0, 0.18,  12,  2),  r: interp(progress, 0, 0.18, -25, -8) };
  const d4 = { x: interp(progress, 0, 0.18, -16, 24), y: interp(progress, 0, 0.18, -24, -2),  r: interp(progress, 0, 0.18,  18,  4) };

  // Mobile & tablet scroll interpolation (continuous full-viewport motion from top-right scattered to bottom-center Slide 0 pile)
  const m1 = { x: interp(progress, 0, 0.18, 14, -2),  y: interp(progress, 0, 0.18, -28, 24),  r: interp(progress, 0, 0.18, -14, -4) };
  const m2 = { x: interp(progress, 0, 0.18, 36,  3),  y: interp(progress, 0, 0.18, -24, 28),  r: interp(progress, 0, 0.18,  12,  8) };
  const m3 = { x: interp(progress, 0, 0.18, 18, -3),  y: interp(progress, 0, 0.18, -18, 27),  r: interp(progress, 0, 0.18,  -8, -8) };
  const m4 = { x: interp(progress, 0, 0.18, 30,  2),  y: interp(progress, 0, 0.18, -34, 22),  r: interp(progress, 0, 0.18,   5,  4) };

  const SW = 100 / 5;

  // Cubic ease on each slide-to-slide crossing so the handoff reads as one
  // continuous swoosh instead of a linear (mechanical) slide-snap.
  const easedZone = (p: number, start: number, end: number, from: number, to: number) => {
    const t = interp(p, start, end, 0, 1);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    return from + (to - from) * eased;
  };

  const getStickyTranslate = (p: number): number => {
    if (p < 0.30) return 0;
    if (p < 0.34) return easedZone(p, 0.30, 0.34, 0, SW);
    if (p < 0.46) return SW;
    if (p < 0.50) return easedZone(p, 0.46, 0.50, SW, SW * 2);
    if (p < 0.62) return SW * 2;
    if (p < 0.66) return easedZone(p, 0.62, 0.66, SW * 2, SW * 3);
    if (p < 0.78) return SW * 3;
    if (p < 0.82) return easedZone(p, 0.78, 0.82, SW * 3, SW * 4);
    return SW * 4;
  };

  const slide = progress >= 0.18 ? getStickyTranslate(progress) : 0;
  const translatePercent = reduced ? Math.round(slide / SW) * SW : slide;
  const activeSlide = Math.min(4, Math.round(translatePercent / SW));
  const sliderOpacity = interp(progress, 0.97, 1.0, 1, 0);

  const headlineLeft = dict.hero.headlineLeft;
  const headlineRight = dict.hero.headlineRight;

  return (
    <div ref={ref} id="pain" className="story-section story-section--hero relative h-[500svh] w-full z-30">
      <div className="story-viewport sticky top-0 flex h-[100svh] w-full flex-col lg:flex-row z-30">

        {/* ── BACKGROUNDS ── */}
        {progress < 0.18 && (
          <>
            <div
              className="absolute top-0 left-0 z-0 hidden h-full transition-all duration-100 lg:block"
              style={{ width: `${leftWidth}%`, backgroundColor: leftBgColor }}
            />
            <div
              className="absolute top-0 right-0 z-0 hidden h-full bg-[#FFFFFF] transition-all duration-100 lg:block"
              style={{ width: `${rightWidth}%` }}
            />
            <div className="absolute inset-0 z-0 bg-[#FFFFFF] lg:hidden" />
          </>
        )}

        {/* ── HERO (progress < 0.18) ── */}
        {progress < 0.18 && (
          <>
            {/* Responsive gradient divider: vertical on desktop, horizontal when stacked. */}
            <div
              className="pointer-events-none absolute inset-0 z-30"
              style={{ opacity: heroTextOpacity }}
            >
              <div 
                className="hero-divider hero-divider--vertical absolute top-24 bottom-24 left-1/2 hidden w-[1.5px] -translate-x-1/2 bg-gradient-to-b from-transparent via-black/25 to-transparent lg:block"
              />
              <div
                className="hero-divider hero-divider--horizontal absolute top-1/2 right-5 left-5 h-[1.5px] -translate-y-1/2 bg-gradient-to-r from-transparent via-black/25 to-transparent sm:right-12 sm:left-12 lg:hidden"
              />
            </div>

            {/* Legacy combined mobile hero is replaced by the stacked split below. */}
            <div
              className="mobile-hero hidden"
              style={{ opacity: heroTextOpacity }}
            >
              <div className="inline-flex items-center gap-1.5 bg-zinc-100 border border-zinc-300/80 px-3 py-1 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest text-black mb-4 shadow-2xs">
                <span className="text-zinc-500">{dict.hero.withoutPaprs}</span>
                <span className="text-zinc-400">→</span>
                <span className="text-black">{dict.hero.withPaprs}</span>
              </div>

              <div className="max-w-md w-full p-5 sm:p-7 rounded-3xl glass-card-subtle transition-all pointer-events-auto border border-zinc-200/80 shadow-xl bg-white/90 backdrop-blur-md">
                <h1 className="text-3xl sm:text-4xl font-black tracking-[-0.04em] font-syne leading-[1.05] mb-2.5 text-black">
                  {headlineLeft}
                  <span className="block text-zinc-500 font-semibold text-2xl sm:text-3xl mt-1">
                    {headlineRight}
                  </span>
                </h1>

                <p className="font-sans text-xs sm:text-sm text-zinc-600 leading-relaxed font-medium mb-5 max-w-xs mx-auto">
                  {dict.hero.descRight}
                </p>

                <a
                  href="#pain"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-black text-white border border-black hover:bg-zinc-800 transition-all font-syne font-bold text-xs tracking-wider uppercase shadow-md active:scale-95"
                >
                  {dict.hero.getStarted}
                  <ChevronRight className="w-3.5 h-3.5 text-white" />
                </a>
              </div>
            </div>

            {/* Problem / solution split: horizontal on desktop, vertical on narrow screens. */}
            <div
              className="hero-split pointer-events-none absolute inset-0 z-30 flex flex-col lg:flex-row"
              style={{ opacity: heroTextOpacity }}
            >
              <div className="hero-split-panel hero-problem-panel flex h-1/2 w-full flex-col justify-between p-5 pt-20 sm:p-8 sm:pt-24 lg:h-full lg:w-1/2 lg:p-16 lg:pt-28">
                <span className="hero-split-label w-fit rounded-full border-[1.5px] border-black bg-transparent px-3 py-1.5 sm:px-4 sm:py-2 self-start font-mono text-[9px] font-extrabold tracking-[0.2em] text-black uppercase sm:text-xs lg:text-sm">{dict.hero.withoutPaprs}</span>
                <div
                  className="hero-split-card glass-card-subtle max-w-xl rounded-3xl p-4 transition-all sm:p-6 lg:p-8"
                >
                  <h1 className="hero-split-heading mb-2 font-syne text-2xl leading-[0.98] font-black tracking-[-0.04em] text-black sm:mb-3 sm:text-4xl lg:mb-5 lg:text-[4rem] xl:text-[4.75rem]">
                    {headlineLeft.split(" ").map((word, wi) => (
                      <span key={wi} className="inline-block whitespace-nowrap mr-[0.16em]">
                        {word.split("").map((ch, ci) => (
                          <span
                            key={ci}
                            className="inline-block transition-all duration-700 ease-out"
                            style={{
                              transform: lettersAnimate ? "translateY(0)" : "translateY(20px)",
                              opacity: lettersAnimate ? 1 : 0,
                              transitionDelay: `${(wi * 8 + ci) * 15}ms`,
                            }}
                          >{ch}</span>
                        ))}
                      </span>
                    ))}
                  </h1>
                  <p className="hero-split-description max-w-md font-sans text-[11px] leading-relaxed font-medium text-zinc-600 sm:text-sm lg:text-base">
                    {dict.hero.descLeft}
                  </p>
                </div>
                <div className="h-4" />
              </div>

              <div className="hero-split-panel hero-solution-panel pointer-events-none z-30 flex h-1/2 w-full flex-col justify-between p-5 sm:p-8 lg:h-full lg:w-1/2 lg:p-16 lg:pt-28">
                <span className="hero-split-label w-fit rounded-full border-[1.5px] border-black bg-transparent px-3 py-1.5 sm:px-4 sm:py-2 self-start text-left font-mono text-[9px] font-extrabold tracking-[0.2em] text-black uppercase sm:text-xs lg:self-end lg:text-right lg:text-sm">{dict.hero.withPaprs}</span>
                <div
                  className="hero-split-card glass-card-subtle max-w-xl rounded-3xl p-4 transition-all sm:p-6 lg:p-8"
                >
                  <h1 className="hero-split-heading mb-2 font-syne text-2xl leading-[0.98] font-black tracking-[-0.04em] text-black sm:mb-3 sm:text-4xl lg:mb-5 lg:text-[4rem] xl:text-[4.75rem]">
                    {headlineRight.split(" ").map((word, wi) => (
                      <span key={wi} className="inline-block whitespace-nowrap mr-[0.16em]">
                        {word.split("").map((ch, ci) => (
                          <span
                            key={ci}
                            className="inline-block transition-all duration-700 ease-out"
                            style={{
                              transform: lettersAnimate ? "translateY(0)" : "translateY(20px)",
                              opacity: lettersAnimate ? 1 : 0,
                              transitionDelay: `${(wi * 8 + ci) * 12}ms`,
                            }}
                          >{ch}</span>
                        ))}
                      </span>
                    ))}
                  </h1>
                  <p className="hero-split-description max-w-md font-sans text-[11px] leading-relaxed font-medium text-zinc-600 sm:text-sm lg:text-base">
                    {dict.hero.descRight}
                  </p>
                  <a
                    href="#pain"
                    className="ink-button pointer-events-auto mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-black px-4 py-2 font-syne text-[10px] font-bold tracking-wider text-white uppercase shadow-md lg:hidden"
                  >
                    {dict.hero.getStarted}
                    <ChevronRight className="h-3 w-3 text-white" />
                  </a>
                </div>
                <div className="h-4" />
              </div>
            </div>

            {/* Scattered documents stay visible at every breakpoint. */}
            <div className="hero-chaos-visual pointer-events-none absolute inset-0 z-10 lg:opacity-55">
              {[
                { d: d1, m: m1 },
                { d: d2, m: m2 },
                { d: d3, m: m3 },
                { d: d4, m: m4 },
              ].map(({ d, m }, i) => (
                <div
                  key={i}
                  className={`hero-chaos-card hero-chaos-card--${i} transition-all duration-100 ease-out`}
                  style={{
                    "--desktop-x": `${d.x}vw`,
                    "--desktop-y": `${d.y}vh`,
                    "--desktop-r": `${d.r}deg`,
                    "--mobile-x": `${m.x}vw`,
                    "--mobile-y": `${m.y}vh`,
                    "--mobile-r": `${m.r}deg`,
                    zIndex: i + 1,
                  } as React.CSSProperties}
                >
                  <div
                    className="hero-paper-drift"
                    style={{
                      "--paper-drift-delay": `${i * -1.15}s`,
                      "--paper-drift-distance": `${6 + i * 1.5}px`,
                    } as React.CSSProperties}
                  >
                    <DocumentCard
                      country={PILE[i]}
                      shadow={i === 3 ? "shadow-2xl" : i === 2 ? "shadow-lg" : "shadow-md"}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Clean dashboard remains part of the solution story on every screen. */}
            <div className="hero-dashboard-visual pointer-events-none absolute inset-0 z-20 flex items-center justify-end overflow-hidden lg:pr-8 xl:pr-12">
              <div
                className="hero-dashboard-frame relative w-full max-w-[560px] transition-all duration-100 md:max-w-[580px] lg:max-w-[580px] xl:max-w-[620px]"
                style={{ transform: `translateX(${rightCardsX}%) translateY(var(--hero-dashboard-y, 0px)) scale(var(--hero-dashboard-scale, 1))` } as React.CSSProperties}
              >
                <div className="hero-dashboard-surface">
                  <PaprsWebDashboard
                    style={{
                      WebkitMaskImage: "linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.25) 20%, rgba(0,0,0,0.65) 48%, rgba(0,0,0,1) 70%, #000 100%)",
                      maskImage: "linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.25) 20%, rgba(0,0,0,0.65) 48%, rgba(0,0,0,1) 70%, #000 100%)",
                    }}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── PAIN SLIDES (progress >= 0.18) ── */}
        {progress >= 0.18 && (
          <div className="absolute inset-0 w-full h-full overflow-hidden z-30 flex items-center">
            <div
              className="flex h-full"
              style={{
                transform: `translateX(-${translatePercent}%)`,
                width: "500%",
              }}
            >

              {/* SLIDE 0 — The First Request / Document Pile */}
              <div className="w-screen h-full flex-shrink-0 flex items-center justify-center select-none relative overflow-hidden">
                <div className="pain-slide-layout relative mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-12 lg:px-20">
                  {/* Faint spatial blueprint grid background matching subsequent slides */}
                  <div className="absolute inset-0 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none -z-10" />
                  <div className="absolute top-12 left-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div className="absolute top-12 right-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div className="absolute bottom-12 left-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div className="absolute bottom-12 right-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>

                  <div className="pain-slide-copy relative z-[2] flex w-full flex-col justify-center gap-3 pr-0 sm:gap-4 sm:pr-4 lg:w-5/12">
                    <span className="text-[13px] font-semibold text-zinc-600">{pain.pile.tag}</span>
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-black leading-[1.08] font-syne">
                      {pain.pile.title}
                      <span className="mt-2 block text-zinc-500 font-normal text-xl sm:text-2xl md:text-3xl leading-tight">{pain.pile.sub}</span>
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-md">
                      {pain.pile.body}
                    </p>
                    <div className="flex items-start gap-2.5 bg-zinc-100 rounded-xl px-3.5 py-3 max-w-md">
                      <AlertTriangle className="w-4 h-4 text-black flex-shrink-0 mt-0.5" aria-hidden="true" />
                      <p className="text-[13px] text-black leading-snug font-medium">{pain.pile.note}</p>
                    </div>
                  </div>

                  <div className="pain-slide-visual pain-slide-pile-visual relative z-[1] flex w-full items-center justify-center lg:w-6/12 h-56 sm:h-64 md:h-72 lg:h-[380px]">
                    <div className="pain-document-visual relative w-full h-full flex items-center justify-center">
                      {/* Visual link pointing to top document in pile */}
                      <div className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 border border-zinc-300 bg-white text-black text-[12px] font-semibold px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 whitespace-nowrap z-20">
                        <span>{pain.pile.chip}</span>
                      </div>

                      <div className="absolute left-1/2 top-1/2 paper-float" style={{ "--paper-rotate": "-4deg" } as React.CSSProperties}>
                        <div style={{ transform: "translate(calc(-50% + var(--pile-x-1, -6px)), calc(-50% + var(--pile-y-1, -4px))) rotate(-4deg)" }}>
                          <DocumentCard country="ES" shadow="shadow-md" />
                        </div>
                      </div>
                      <div className="absolute left-1/2 top-1/2 paper-float [animation-delay:-1.4s]" style={{ "--paper-rotate": "8deg" } as React.CSSProperties}>
                        <div style={{ transform: "translate(calc(-50% + var(--pile-x-2, 10px)), calc(-50% + var(--pile-y-2, 8px))) rotate(8deg)" }}>
                          <DocumentCard country="DE" shadow="shadow-lg" />
                        </div>
                      </div>
                      <div className="absolute left-1/2 top-1/2 paper-float [animation-delay:-2.7s]" style={{ "--paper-rotate": "-8deg" } as React.CSSProperties}>
                        <div style={{ transform: "translate(calc(-50% + var(--pile-x-3, -8px)), calc(-50% + var(--pile-y-3, 6px))) rotate(-8deg)" }}>
                          <DocumentCard country="FR" shadow="shadow-xl" />
                        </div>
                      </div>
                      <div className="absolute left-1/2 top-1/2 paper-float [animation-delay:-3.6s]" style={{ "--paper-rotate": "4deg" } as React.CSSProperties}>
                        <div style={{ transform: "translate(calc(-50% + var(--pile-x-4, 8px)), calc(-50% + var(--pile-y-4, -6px))) rotate(4deg)" }}>
                          <DocumentCard country="NL" shadow="shadow-2xl" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SLIDE 1 — The loop: four papers that block each other */}
              <div className="w-screen h-full flex-shrink-0 flex items-center justify-center select-none relative overflow-hidden">
                <div className="pain-slide-layout relative mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-10 lg:px-16 gap-4 sm:gap-8">
                  <div className="pain-slide-copy relative z-[2] flex w-full flex-col justify-center gap-2 sm:gap-4 sm:pr-2 lg:w-[38%]">
                    <span className="text-[13px] font-semibold text-zinc-600">{pain.loop.tag}</span>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-black leading-[1.08] font-syne whitespace-pre-line">
                      {pain.loop.title}
                      <span className="mt-1 sm:mt-2 block text-zinc-500 font-normal text-base sm:text-xl md:text-2xl leading-tight">{pain.loop.sub}</span>
                    </h2>
                    <p className="hidden sm:block text-sm sm:text-base text-zinc-600 leading-relaxed max-w-md">
                      {pain.loop.body}
                    </p>
                  </div>

                  <div className="pain-slide-visual relative z-[1] flex w-full items-center justify-center lg:w-[58%]">
                    <PaperLoop active={activeSlide === 1} />
                  </div>
                </div>
              </div>

              {/* SLIDE 2 — The clocks: first deadline in each country */}
              <div className="w-screen h-full flex-shrink-0 flex items-center justify-center select-none relative overflow-hidden">
                <div className="pain-slide-layout relative mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-10 lg:px-16 gap-4 sm:gap-8">
                  <div className="pain-slide-copy relative z-[2] flex w-full flex-col justify-center gap-2 sm:gap-4 sm:pr-2 lg:w-[38%]">
                    <span className="text-[13px] font-semibold text-zinc-600">{pain.clocks.tag}</span>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-black leading-[1.08] font-syne whitespace-pre-line">
                      {pain.clocks.title}
                      <span className="short-hide mt-1 sm:mt-2 block text-zinc-500 font-normal text-base sm:text-xl md:text-2xl leading-tight">{pain.clocks.sub}</span>
                    </h2>
                    <p className="hidden sm:block text-sm sm:text-base text-zinc-600 leading-relaxed max-w-md">
                      {pain.clocks.body}
                    </p>
                  </div>

                  <div className="pain-slide-visual relative z-[1] flex w-full items-center justify-center lg:w-[58%]">
                    <DeadlineBoard active={activeSlide === 2} />
                  </div>
                </div>
              </div>

              {/* SLIDE 3 — The desk: one small gap ends the visit */}
              <div className="w-screen h-full flex-shrink-0 flex items-center justify-center select-none relative overflow-hidden">
                <div className="pain-slide-layout relative mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-10 lg:px-16 gap-4 sm:gap-8">
                  <div className="pain-slide-copy relative z-[2] flex w-full flex-col justify-center gap-2 sm:gap-4 sm:pr-2 lg:w-[38%]">
                    <span className="text-[13px] font-semibold text-zinc-600">{pain.desk.tag}</span>
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-black leading-[1.08] font-syne whitespace-pre-line">
                      {pain.desk.title}
                      <span className="mt-1 sm:mt-2 block text-zinc-500 font-normal text-base sm:text-xl md:text-2xl leading-tight">{pain.desk.sub}</span>
                    </h2>
                    <p className="hidden sm:block text-sm sm:text-base text-zinc-600 leading-relaxed max-w-md">
                      {pain.desk.body}
                    </p>
                  </div>

                  <div className="pain-slide-visual relative z-[1] flex w-full items-center justify-center lg:w-[58%]">
                    <DeskCheck active={activeSlide === 3} />
                  </div>
                </div>
              </div>

              {/* SLIDE 4 (FINAL SLIDE) — The real cost (KEPT AS IT IS) */}
              <div className="w-screen h-full flex-shrink-0 flex items-center justify-center select-none relative overflow-hidden">
                <div className="pain-slide-layout relative mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:px-12 lg:px-20">
                  {/* Faint spatial blueprint grid background matching earlier slides */}
                  <div className="absolute inset-0 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none -z-10" />
                  <div className="absolute top-12 left-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div className="absolute top-12 right-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div className="absolute bottom-12 left-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div className="absolute bottom-12 right-6 text-zinc-300 font-mono text-xs pointer-events-none hidden sm:block">+</div>
                  <div
                    className="pain-slide-copy pain-cost-copy glass-card-subtle relative z-30 flex w-full flex-col justify-center gap-3 rounded-2xl p-4 transition-all sm:gap-4 sm:rounded-3xl sm:p-6 md:p-8 lg:w-5/12"
                  >
                    <span className="text-[13px] font-semibold text-zinc-600">{pain.cost.tag}</span>
                    <h2 className="text-2xl md:text-3xl lg:text-5xl font-extrabold text-black leading-[1.08] font-syne">
                      {pain.cost.title}
                    </h2>
                    <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-md short-hide">{pain.cost.body}</p>
                    <ul className="mt-1 hidden flex-col gap-2.5 sm:flex">
                      {pain.cost.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-[14px] leading-snug text-zinc-800">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pain-slide-visual pain-cost-visual relative z-10 flex w-full flex-col gap-2.5 lg:w-6/12">
                    <div className="grid w-full grid-cols-2 gap-2 sm:gap-3">
                      {pain.cost.stats.map((stat) => (
                        <StatCounter
                          key={stat.label}
                          target={stat.value}
                          label={stat.label}
                          sublabel={stat.sub}
                          isActive={activeSlide === 4}
                        />
                      ))}
                    </div>
                    <p className="text-center text-[13px] text-zinc-600 pt-1 short-hide">{pain.cost.closing}</p>
                  </div>

                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── SLIDE DOTS ── */}
        {progress >= 0.18 && (
          <div
            className="absolute bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 z-40 transition-opacity duration-300"
            style={{ opacity: sliderOpacity }}
          >
            <SlideDots total={5} active={activeSlide} />
          </div>
        )}

        {/* ── SCROLL HINT ── */}
        {progress >= 0.18 && progress < 0.92 && (
          <div
            className="absolute bottom-4 sm:bottom-8 right-4 sm:right-8 z-40 flex items-center gap-2 transition-opacity duration-500"
            style={{ opacity: interp(progress, 0.18, 0.26, 0, 0.55) }}
          >
            <span className="font-mono text-[8px] sm:text-[9px] uppercase tracking-widest text-zinc-500 font-bold">{dict.hero.scrollToContinue}</span>
            <Globe className="scroll-cue-motion h-3 w-3 text-black" />
          </div>
        )}

        {/* ── HERO CTA BUTTON (Desktop) ── */}
        {progress < 0.13 && (
          <div
            className="pointer-events-auto absolute top-[80%] left-1/2 z-40 hidden transition-all duration-300 lg:block"
            style={{
              opacity: heroTextOpacity,
              transform: `translate(-50%, -50%) scale(${interp(progress, 0, 0.10, 1, 0.8)})`,
            }}
          >
            <a
              href="#pain"
              className="ink-button flex items-center justify-center gap-3 rounded-full border border-black bg-black px-8 py-4 font-syne text-xs font-bold tracking-wider whitespace-nowrap text-white uppercase shadow-xl"
            >
              {dict.hero.getStarted}
              <ChevronRight className="w-4 h-4 text-white" />
            </a>
          </div>
        )}

        {/* ── SCROLL INDICATOR ── */}
        {progress < 0.08 && (
          <div className="scroll-cue-motion absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 lg:block">
            <a href="#pain" className="flex flex-col items-center opacity-70 hover:opacity-100 transition-opacity">
              <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-600 mb-1 font-bold">{dict.hero.scroll}</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4 text-black">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </a>
          </div>
        )}



      </div>
    </div>
  );
}
