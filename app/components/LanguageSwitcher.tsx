"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { Language } from "../i18n/language.types";
import { homePath } from "../i18n/routes";
import { LanguageFlag } from "./LanguageFlag";

const LANGUAGES: { code: Language; title: string }[] = [
  { code: "en", title: "English" },
  { code: "es", title: "Español" },
  { code: "ca", title: "Català" },
  { code: "de", title: "Deutsch" },
  { code: "fr", title: "Français" },
  { code: "nl", title: "Nederlands" },
];

/** Set when a choice opens another address: that page mounts a new switcher, which takes the focus back. */
let refocus = false;

/** Pull-down menu: the current language is ticked, arrow keys move, Escape closes. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { language, setLanguage, hasOwnUrl } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const items = useRef<Array<HTMLElement | null>>([]);
  const menuId = useId();
  const current = LANGUAGES.findIndex((l) => l.code === language);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!refocus) return;
    refocus = false;
    button.current?.focus({ preventScroll: true });
  }, [language]);

  // The menu must be visible before it can take focus, hence the frame.
  const openAt = (index: number) => {
    setOpen(true);
    if (hasOwnUrl) {
      for (const { code } of LANGUAGES) if (code !== language) router.prefetch(homePath(code));
    }
    requestAnimationFrame(() => items.current[index]?.focus({ preventScroll: true }));
  };

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    const at = items.current.findIndex((el) => el === document.activeElement);
    const last = LANGUAGES.length - 1;
    const target =
      e.key === "ArrowDown" ? (at >= last ? 0 : at + 1)
      : e.key === "ArrowUp" ? (at <= 0 ? last : at - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : e.key.length === 1 ? LANGUAGES.findIndex((l) => l.title.toLowerCase().startsWith(e.key.toLowerCase()))
      : -1;
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      setOpen(false);
    } else if (e.key === " " && hasOwnUrl && at >= 0) {
      // Links ignore Space, but menu items must react to it. Buttons already do.
      e.preventDefault();
      items.current[at]?.click();
    } else if (target >= 0 && e.key !== " ") {
      e.preventDefault();
      items.current[target]?.focus({ preventScroll: true });
    }
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${language.toUpperCase()}, language: ${LANGUAGES[current]?.title}`}
        onClick={() => (open ? close() : openAt(current))}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openAt(e.key === "ArrowDown" ? current : LANGUAGES.length - 1);
          }
        }}
        className={`apple-press relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-black before:absolute before:inset-x-0 before:-inset-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
          open ? "bg-black/10" : "bg-black/5 hover:bg-black/10"
        }`}
      >
        <LanguageFlag code={language} />
        <span className="uppercase" aria-hidden="true">{language}</span>
        <ChevronDown
          className={`h-3 w-3 text-zinc-600 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </button>

      <div
        id={menuId}
        role="menu"
        aria-label="Language"
        onKeyDown={onMenuKeyDown}
        className={`menu-pop flex flex-col gap-px absolute top-full right-0 z-50 mt-5 w-44 sm:w-48 rounded-2xl bg-white p-1.5 font-sans tracking-normal normal-case shadow-[0_0_0_0.5px_rgba(0,0,0,0.12),0_12px_40px_-8px_rgba(0,0,0,0.22)] ${
          open ? "is-open" : ""
        }`}
      >
        {LANGUAGES.map((lang, i) => {
          const on = lang.code === language;
          const shared = {
            ref: (el: HTMLElement | null) => {
              items.current[i] = el;
            },
            role: "menuitemradio",
            "aria-checked": on,
            tabIndex: -1,
            lang: lang.code,
            className:
              "relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-left text-[15px] text-black outline-none hover:bg-black/5 focus-visible:bg-black/5 active:bg-black/10 not-last:after:absolute not-last:after:right-2.5 not-last:after:-bottom-px not-last:after:left-[43px] not-last:after:h-px not-last:after:bg-black/10 sm:min-h-10",
          };
          const content = (
            <>
              <LanguageFlag code={lang.code} />
              <span className={`flex-1 ${on ? "font-semibold" : ""}`}>{lang.title}</span>
              {on && <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
            </>
          );
          const choose = () => {
            refocus = hasOwnUrl && !on;
            setLanguage(lang.code);
            close();
          };
          // On the home page each language is a real link, so search engines can follow it.
          return hasOwnUrl ? (
            <a
              key={lang.code}
              {...shared}
              href={homePath(lang.code)}
              hrefLang={lang.code}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                choose();
              }}
            >
              {content}
            </a>
          ) : (
            <button key={lang.code} {...shared} type="button" onClick={choose}>
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}
