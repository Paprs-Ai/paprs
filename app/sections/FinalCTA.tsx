"use client";

import { ArrowRight, Bell, Check, Info, Mail, MapPin } from "lucide-react";
import { APP_URL, FEEDBACK_EMAIL } from "../appUrl";
import { useLanguage } from "../context/LanguageContext";

export default function FinalCTA() {
  const { dict } = useLanguage();

  return (
    <section
      id="get-started"
      className="final-cta relative flex min-h-[80svh] w-full flex-col items-center justify-center overflow-hidden bg-white px-4 py-16 text-black select-none scroll-mt-28 sm:px-6 sm:py-24 md:px-8"
    >
 
      {/* Decorative floating badge */}
      <div className="cta-badge relative mb-4 flex items-center gap-1.5 rounded-full border border-black/15 bg-zinc-100 px-3.5 py-1 font-mono text-[9px] font-bold tracking-widest uppercase sm:mb-6 sm:px-4 sm:py-1.5 sm:text-[10px]">
        <Bell className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-black" /> {dict.finalCTA.badge}
      </div>
 
      {/* Content */}
      <div className="cta-content relative flex max-w-3xl flex-col items-center gap-4 text-center sm:gap-6">
        <h2 className="text-3xl sm:text-5xl md:text-7xl font-extrabold font-syne tracking-tight leading-[0.95] text-black whitespace-pre-line">
          {dict.finalCTA.title}
        </h2>
        
        <p className="font-sans text-xs sm:text-base md:text-xl text-zinc-600 font-medium max-w-lg leading-relaxed">
          {dict.finalCTA.desc}
        </p>
 
        <a
          href={APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-button group mt-4 flex min-h-11 items-center justify-center gap-2 rounded-full bg-black px-7 text-center font-syne text-[11px] font-bold tracking-wider text-white uppercase shadow-md sm:mt-6 sm:min-h-12 sm:px-9 sm:text-xs"
        >
          <span>{dict.finalCTA.openAppBtn}</span>
          <ArrowRight className="h-3.5 sm:h-4 w-3.5 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </a>

        {/* Early-release limit and where to send feedback */}
        <div className="flex max-w-xl flex-col items-center gap-2 px-2 font-sans text-[11px] text-zinc-600 sm:text-xs">
          <p className="flex items-start gap-1.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black" aria-hidden="true" />
            <span>{dict.finalCTA.limitNotice}</span>
          </p>
          <p className="flex items-start gap-1.5">
            <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-black" aria-hidden="true" />
            <span>
              {dict.finalCTA.feedbackPrompt}{" "}
              <a href={`mailto:${FEEDBACK_EMAIL}`} className="font-semibold text-black underline underline-offset-2 hover:text-zinc-700">
                {FEEDBACK_EMAIL}
              </a>
            </span>
          </p>
        </div>

        <div className="flex justify-center w-full">
          <a
            href="#pain"
            className="secondary-button apple-press flex items-center justify-center rounded-full border border-black/20 bg-transparent px-5 py-2.5 text-center font-syne text-[10px] font-bold tracking-wider text-black uppercase sm:px-6 sm:py-3 sm:text-xs"
          >
            {dict.finalCTA.seeHowItWorks}
          </a>
        </div>
 
        {/* Trust signals */}
        <div className="trust-signals mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[9px] font-semibold tracking-wider text-zinc-600 uppercase sm:mt-12 sm:gap-x-6 sm:text-[10px]">
          <span className="flex items-center gap-1"><Check className="w-3 h-3 text-black" /> {dict.finalCTA.freeToUse}</span>
          <span>•</span>
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-black" /> {dict.finalCTA.builtInSpain}</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Bell className="w-3 h-3 text-black" /> {dict.finalCTA.liveNow}</span>
        </div>
      </div>
 
    </section>
  );
}
