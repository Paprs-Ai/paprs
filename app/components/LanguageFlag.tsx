import React, { useId } from "react";
import type { Language } from "../i18n/language.types";

const Bands = ({ colors, vertical = false }: { colors: string[]; vertical?: boolean }) => (
  <>
    {colors.map((fill, i) =>
      vertical ? (
        <rect key={i} x={(i * 24) / colors.length} width={24 / colors.length} height={16} fill={fill} />
      ) : (
        <rect key={i} y={(i * 16) / colors.length} width={24} height={16 / colors.length} fill={fill} />
      ),
    )}
  </>
);

/**
 * Drawn instead of emoji: Windows shows no flag emoji, and Catalan has none
 * that works everywhere.
 */
export function LanguageFlag({ code, className = "" }: { code: Language; className?: string }) {
  const clip = useId();
  return (
    <svg
      viewBox="0 0 24 16"
      className={`language-flag h-[14px] w-[21px] shrink-0 rounded-[3px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.25)] ${className}`}
      aria-hidden="true"
    >
      {code === "en" && (
        <>
          <clipPath id={clip}>
            <path d="M12 8h12v8zM12 8v8H0zM12 8H0V0zM12 8V0h12z" />
          </clipPath>
          <rect width={24} height={16} fill="#012169" />
          <path d="M0 0l24 16M24 0L0 16" stroke="#fff" strokeWidth={3.2} />
          <path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" strokeWidth={2.1} clipPath={`url(#${clip})`} />
          <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth={5.3} />
          <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth={3.2} />
        </>
      )}
      {code === "es" && (
        <>
          <rect width={24} height={16} fill="#aa151b" />
          <rect y={4} width={24} height={8} fill="#f1bf00" />
          <rect x={5.5} y={6} width={3} height={4} rx={0.8} fill="#aa151b" />
        </>
      )}
      {code === "ca" && (
        <Bands colors={["#fcdd09", "#da121a", "#fcdd09", "#da121a", "#fcdd09", "#da121a", "#fcdd09", "#da121a", "#fcdd09"]} />
      )}
      {code === "de" && <Bands colors={["#000", "#dd0000", "#ffce00"]} />}
      {code === "fr" && <Bands vertical colors={["#0055a4", "#fff", "#ef4135"]} />}
      {code === "nl" && <Bands colors={["#ae1c28", "#fff", "#21468b"]} />}
    </svg>
  );
}
