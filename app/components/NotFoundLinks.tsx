"use client";

import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { homePath } from "../i18n/routes";

/** The links of the 404 page, leading to the home page in the visitor's language. */
export function NotFoundLinks() {
  const { language } = useLanguage();
  const home = homePath(language);
  const links = [
    { href: home, label: "Home: moving country in Europe, step by step" },
    { href: `${home}#how-it-works`, label: "How Paprs works" },
    { href: `${home}#faq`, label: "FAQ" },
    { href: "/career", label: "Careers" },
  ];

  return (
    <nav aria-label="Main sections" className="mt-8 flex w-full max-w-sm flex-col gap-2">
      {links.map(({ href, label }) => (
        <Link
          key={label}
          href={href}
          className="rounded-xl border border-zinc-200 px-4 py-3 text-sm font-medium transition-colors hover:border-black"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
