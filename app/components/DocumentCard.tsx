"use client";

import React, { memo } from "react";
import { AlertTriangle } from "lucide-react";
import { COUNTRIES, type CountryCode } from "../data/countries";

interface DocumentCardProps {
  country: CountryCode;
  className?: string;
  style?: React.CSSProperties;
  shadow?: string;
}

/** Sample official paper, written the way that country writes it. Not a real form. */
export default memo(function DocumentCard({ country, className = "", style, shadow = "shadow-2xl" }: DocumentCardProps) {
  const { localName, paper } = COUNTRIES[country];
  const values = ["JOHN DOE SMITH", paper.nationality.toUpperCase(), "17/06/2031"];

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-[340px] w-72 flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#CCCCCC] bg-[#FAF9F6] p-6 font-sans text-black select-none ${shadow} ${className}`}
      style={style}
    >
      {/* Oversized country code as the watermark */}
      <span className="pointer-events-none absolute -right-3 -bottom-10 font-syne text-[150px] leading-none font-black tracking-tighter text-black/[0.045]">
        {country}
      </span>

      <div>
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#CCCCCC] bg-[#F4F4F5] text-[12px] font-bold">
            {country}
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">{localName}</p>
            <p className="truncate font-syne text-[15px] leading-tight font-bold">{paper.title}</p>
          </div>
        </div>

        <p className="mt-4 font-mono text-[11px] text-zinc-500">{paper.ref}</p>
        <p className="mt-0.5 text-[13px] font-semibold text-zinc-800">{paper.subtitle}</p>
        <hr className="my-3 border-dashed border-[#CCCCCC]" />

        <div className="space-y-2">
          {paper.fields.map((field, i) => (
            <div key={field} className="flex justify-between gap-3 font-mono text-[10px]">
              <span className="text-zinc-500">{field}</span>
              <span>{values[i]}</span>
            </div>
          ))}
          <div className="space-y-1.5 pt-2">
            {["90%", "75%", "80%"].map((width) => (
              <div key={width} className="h-1.5 rounded-full bg-black/10" style={{ width }} />
            ))}
          </div>
        </div>
      </div>

      <span className="flex w-fit -rotate-6 items-center gap-1 rounded border-2 border-zinc-800 bg-zinc-200/50 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-zinc-900 uppercase opacity-80">
        <AlertTriangle className="h-3 w-3" /> {paper.stamp}
      </span>
    </div>
  );
});
