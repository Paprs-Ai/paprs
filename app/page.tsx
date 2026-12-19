"use client";

import { APP_URL } from "./appUrl";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { useLanguage } from "./context/LanguageContext";
import AILearns from "./sections/AILearns";
import BureaucracyFAQ from "./sections/BureaucracyFAQ";
import Countries from "./sections/Countries";
import FinalCTA from "./sections/FinalCTA";
import HeroAndPain from "./sections/HeroAndPain";
import HowItWorks from "./sections/HowItWorks";
import DocumentPileBridge from "./components/DocumentPileBridge";
import { PaprsLogo } from "./components/PaprsLogo";
import { translations } from "./i18n/translations";

// FAQ structured data built from the same English copy the FAQ section renders,
// so the markup always matches what Google sees on the page.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: translations.en.faq.items.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function Home() {
  const { dict } = useLanguage();

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#FFFFFF] font-sans text-black selection:bg-black selection:text-white">
      
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Sticky Top Header — Apple-Grade Translucent Material & Instant Response */}
      <header 
        className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] max-w-5xl z-50 flex justify-between items-center px-3.5 sm:px-6 py-2.5 sm:py-3.5 rounded-full border border-black/10 shadow-[0_8px_32px_rgba(0,0,0,0.06)] select-none text-black transition-all"
        style={{
          backgroundColor: "transparent",
          backdropFilter: "blur(2px) saturate(150%)",
          WebkitBackdropFilter: "blur(2px) saturate(150%)",
        }}
      >
        {/* Brand */}
        <a href="#" className="flex items-center hover:opacity-85 apple-press">
          <span className="font-extrabold text-xl sm:text-2xl tracking-tighter text-black">
            <PaprsLogo />
          </span>
        </a>

        {/* Navigation Links */}
        <nav className="hidden lg:flex gap-5 text-[13px] font-mono uppercase tracking-widest text-black/75">
          <a href="#how-it-works" className="transition-colors hover:text-black font-bold apple-press">{dict.nav.howItWorks}</a>
          <a href="#faq" className="transition-colors hover:text-black font-bold apple-press">{dict.nav.faq}</a>
          <a href="/calculator" className="transition-colors hover:text-black font-bold apple-press">{dict.nav.calculator}</a>
        </nav>

        {/* Nav Controls: Language Switcher & CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitcher />
          <a 
            href={APP_URL} 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full border border-black/20 text-white bg-black/85 backdrop-blur-md hover:bg-black font-mono text-[11px] sm:text-[13px] font-bold uppercase tracking-wider shadow-xs apple-press flex items-center justify-center text-center leading-none"
          >
            {dict.nav.openApp}
          </a>
        </div>
      </header>

      {/* Main Sections Storyline */}
      <main className="flex-1">
        <HeroAndPain />
        <HowItWorks />
        <DocumentPileBridge />
        {/* <AutonomoEngine /> */}
        <AILearns />
        <Countries />
        <BureaucracyFAQ />
        <FinalCTA />
      </main>

      {/* Footer */}
      <footer className="site-footer border-t border-zinc-100 bg-[#FFFFFF] px-4 py-8 text-center font-mono text-[9px] text-zinc-500 select-none sm:px-6 sm:py-12 sm:text-[10px]">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p>{dict.footer.copyright}</p>
            <div className="flex flex-wrap justify-center sm:justify-end gap-3 sm:gap-6 items-center">
              <a href="/calculator" className="hover:text-black transition-colors font-bold text-black/80">{dict.nav.calculator}</a>
              <a href="/career" className="hover:text-black transition-colors font-bold text-black/80">Careers (3 Open)</a>
              <a href="/aviso-legal" className="hover:text-black transition-colors font-medium">{dict.footer.legalNotice}</a>
              <a href="/privacy" className="hover:text-black transition-colors font-medium">{dict.footer.privacyPolicy}</a>
              <a href="/terms" className="hover:text-black transition-colors font-medium">{dict.footer.termsOfService}</a>
              <a href="/cookies" className="hover:text-black transition-colors font-medium">{dict.footer.cookies}</a>
            </div>
          </div>
          <p className="text-[8px] sm:text-[9px] leading-relaxed text-zinc-400 max-w-4xl mx-auto">
            {dict.footer.disclaimer}
          </p>
        </div>
      </footer>

    </div>
  );
}
