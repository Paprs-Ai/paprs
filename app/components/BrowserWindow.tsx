"use client";

import React, { memo } from "react";
import {
  Bell,
  Check,
  ChevronRight,
  Clock,
  FileText,
  HeartPulse,
  Home,
  IdCard,
  Layers,
  Lock,
  MapPin,
  QrCode,
  Receipt,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { PaprsLogo } from "./PaprsLogo";
import { Swap } from "./CountryTabs";
import { useEurope, useShowcaseCountry } from "../context/ShowcaseCountry";

export function WebFloatingNav({
  activeTab = "dashboard",
  className = "",
}: {
  activeTab?: "dashboard" | "todo" | "vault";
  className?: string;
}) {
  const { dict } = useLanguage();
  const tabs = [
    { id: "dashboard", label: dict.nav.overview, icon: Home },
    { id: "todo", label: dict.nav.actionPlan, icon: Layers },
    { id: "vault", label: dict.nav.vault, icon: FileText },
  ];

  return (
    <div className={`px-3.5 py-2 bg-zinc-50/40 flex items-center justify-between gap-2 shrink-0 select-none ${className}`}>
      {/* Brand */}
      <div className="flex items-center gap-1.5">
        <span className="font-syne font-black text-[13px] tracking-tight text-black">
          <PaprsLogo />
        </span>
      </div>

      {/* Center Nav Pills */}
      <div className="flex items-center gap-0.5 bg-zinc-100/80 p-0.5 rounded-full border border-zinc-200/80">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;
          const Icon = t.icon;
          return (
            <div
              key={t.id}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[7.5px] font-mono transition-all duration-150 cursor-pointer ${
                isActive
                  ? "bg-black text-white font-bold shadow-xs"
                  : "text-zinc-500 hover:text-black font-medium"
              }`}
            >
              <Icon className="w-2.5 h-2.5" />
              <span>{t.label}</span>
            </div>
          );
        })}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5">
        <div className="w-5 h-5 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-black transition-colors cursor-pointer">
          <QrCode className="w-2.5 h-2.5" />
        </div>
        <div className="w-5 h-5 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-black transition-colors cursor-pointer relative">
          <Bell className="w-2.5 h-2.5" />
          <span className="w-1 h-1 rounded-full bg-black absolute top-1 right-1" />
        </div>
        <div className="w-5 h-5 rounded-full bg-black text-white flex items-center justify-center font-mono text-[7px] font-bold shadow-xs">
          JD
        </div>
      </div>
    </div>
  );
}

export interface BrowserPlaceholderProps {
  children: React.ReactNode;
  url?: string;
  badgeText?: string;
  className?: string;
  shadow?: string;
  style?: React.CSSProperties;
  headerContent?: React.ReactNode;
  footerContent?: React.ReactNode;
}

export function BrowserPlaceholder({
  children,
  url = "app.paprs.app",
  badgeText = "Live Sync",
  className = "",
  shadow = "shadow-[0_20px_50px_rgba(0,0,0,0.12)]",
  style,
  headerContent,
  footerContent,
}: BrowserPlaceholderProps) {
  return (
    <div
      className={`w-full h-[520px] md:h-[540px] bg-white rounded-2xl border-2 border-zinc-200 ${shadow} overflow-hidden flex flex-col font-sans select-none text-left transition-all duration-300 pointer-events-auto ${className}`}
      style={style}
    >
      {/* macOS / Web Browser Chrome Bar */}
      <div className="px-4 py-2 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400/80 border border-red-500/20" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80 border border-amber-500/20" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 border border-emerald-500/20" />
        </div>

        {/* Address / URL Bar */}
        <div className="flex-1 max-w-xs mx-auto bg-white border border-zinc-200 rounded-lg px-3 py-0.5 flex items-center justify-center gap-1.5 shadow-xs">
          <Lock className="w-2.5 h-2.5 text-zinc-400" />
          <span className="font-mono text-[9px] text-zinc-600 font-medium">{url}</span>
        </div>

        {/* Live sync status badge */}
        {badgeText ? (
          <div className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-wider text-black font-extrabold bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
            {badgeText}
          </div>
        ) : (
          <div className="w-8" />
        )}
      </div>

      {/* Optional Top Workspace Header */}
      {headerContent}

      {/* Main Viewport Content Slot */}
      <div className="flex-1 flex flex-col min-h-0 bg-white overflow-hidden">
        {children}
      </div>

      {/* Optional Bottom Nav Footer */}
      {footerContent}
    </div>
  );
}

const PROCEDURE_ICONS = {
  address: MapPin,
  permit: IdCard,
  health: HeartPulse,
  tax: Receipt,
  digitalId: Lock,
} as const;

/** The five procedures every newcomer meets, with the chosen country's names. */
export function useProcedures() {
  const copy = useEurope();
  const { country } = useShowcaseCountry();
  const progress = { address: 50, permit: 25, health: 100, tax: 0, digitalId: 0 };
  const badge = { address: "active", permit: "next", health: "done", tax: "queued", digitalId: "queued" } as const;
  return (Object.keys(PROCEDURE_ICONS) as Array<keyof typeof PROCEDURE_ICONS>).map((id) => ({
    id,
    Icon: PROCEDURE_ICONS[id],
    title: copy.app.procedures[id],
    localName: country.procedures[id],
    pct: progress[id],
    state: badge[id],
    badge: copy.app.badges[badge[id]],
  }));
}

/** Countries that are not open yet are always labelled as a preview. */
export function useCountryBadge() {
  const copy = useEurope();
  const { country } = useShowcaseCountry();
  return country.status === "live" ? copy.app.live : copy.app.preview;
}

function ProcedureList() {
  const { country } = useShowcaseCountry();
  const procedures = useProcedures();
  return (
    <div className="flex flex-col gap-1.5">
      {procedures.map((d, i) => (
        <div
          key={d.id}
          className={`flex items-center gap-2 rounded-xl border bg-white px-2.5 py-2 shadow-2xs ${
            d.state === "active" ? "border-black" : "border-zinc-200/80"
          }`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-100">
            <d.Icon className="h-3.5 w-3.5 text-black" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-syne text-[10px] leading-tight font-bold text-black">{d.title}</p>
            <Swap id={country.code} delay={i * 40} className="truncate text-[9px] text-zinc-500">
              {d.localName}
            </Swap>
          </div>
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-[8px] font-semibold whitespace-nowrap ${
              d.state === "done" ? "bg-black text-white" : d.state === "active" ? "bg-zinc-200 text-black" : "bg-zinc-100 text-zinc-500"
            }`}
          >
            {d.badge}
          </span>
        </div>
      ))}
    </div>
  );
}

export const CommandBar = memo(function CommandBar() {
  const copy = useEurope();
  return (
    <div className="flex shrink-0 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 shadow-2xs">
      <Sparkles className="h-3 w-3 shrink-0 text-black" />
      <span className="truncate text-[9px] text-zinc-500">{copy.app.ask}</span>
    </div>
  );
});

/** Hero preview: the whole move in one country, on one screen. */
export const HeroDashboardView = memo(function HeroDashboardView() {
  const copy = useEurope();
  const { country } = useShowcaseCountry();
  const time = copy.pain.clocks.time[country.code];

  return (
    <div className="flex h-full flex-1 flex-col bg-zinc-50/40">
      <WebFloatingNav activeTab="dashboard" />
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
        <div className="grid shrink-0 grid-cols-3 gap-2">
          {[
            { icon: MapPin, label: copy.app.route, value: `${copy.names[country.code]} · ${country.city}` },
            { icon: FileText, label: copy.app.documents, value: copy.app.documentsValue },
            { icon: Clock, label: copy.app.firstDeadline, value: time.value },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex min-w-0 items-center gap-2 rounded-xl border border-zinc-200/80 bg-white p-2 shadow-2xs">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-100">
                <Icon className="h-3 w-3 text-black" />
              </span>
              <div className="min-w-0">
                <span className="block text-[8px] text-zinc-500 first-letter:uppercase">{label}</span>
                <Swap id={value} className="truncate font-syne text-[10px] font-bold text-black">
                  {value}
                </Swap>
              </div>
            </div>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-12 gap-3">
          <div className="col-span-7 flex flex-col gap-1.5">
            <span className="text-[9px] font-semibold text-zinc-500">{copy.app.actionPlans}</span>
            <ProcedureList />
          </div>
          <div className="col-span-5 flex flex-col gap-1.5">
            <span className="text-[9px] font-semibold text-black">{copy.app.thisWeek}</span>
            <div className="flex flex-1 flex-col justify-between rounded-xl border border-black bg-white p-3 shadow-xs">
              <Swap id={country.code}>
                <span className="block font-syne text-[14px] leading-tight font-extrabold text-black">{country.route.name}</span>
                <span className="mt-0.5 block text-[9px] text-zinc-500">{country.route.office}</span>
                <span className="mt-3 block font-syne text-[22px] leading-none font-extrabold text-black">{time.value}</span>
                <span className="mt-1 block text-[9px] leading-snug text-zinc-500">{time.from}</span>
                <span className="mt-3 flex flex-wrap gap-1 border-t border-zinc-100 pt-2.5">
                  {country.route.papers.map((paper) => (
                    <span key={paper} className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[8px] font-semibold text-black">
                      <Check className="h-2 w-2" /> {paper}
                    </span>
                  ))}
                </span>
              </Swap>
              <p className="mt-2 text-[9px] leading-snug text-zinc-600">{copy.app.youSubmit}</p>
            </div>
          </div>
        </div>
        <CommandBar />
      </div>
    </div>
  );
});

/** How it works, screen 0: one procedure as an ordered list of steps. */
export const CountryRouteView = memo(function CountryRouteView() {
  const copy = useEurope();
  const { country } = useShowcaseCountry();
  const { route } = country;
  const time = copy.pain.clocks.time[country.code];
  const t = copy.app.steps;
  const steps = [
    { title: t.collect, sub: route.papers.join(" · "), status: "done" },
    { title: t.check, sub: t.checkSub, status: "done" },
    { title: `${t.go} ${route.office}`, sub: `${time.value} ${time.from}`, status: "active" },
    { title: t.keep, sub: `${route.result} · ${t.keepSub}`, status: "pending" },
  ];

  return (
    <div className="flex h-full flex-1 flex-col bg-zinc-50/40">
      <WebFloatingNav activeTab="todo" />
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3.5 sm:p-4">
        <div className="how-dashboard-grid grid min-h-0 flex-1 grid-cols-12 gap-3">
          <div className="how-dashboard-grid-secondary col-span-5 flex min-h-0 flex-col gap-1.5">
            <span className="text-[9px] font-semibold text-zinc-500">{copy.app.actionPlans}</span>
            <ProcedureList />
            <span className="mt-auto text-[8px] text-zinc-500">{copy.app.ordered}</span>
          </div>

          <div className="how-dashboard-grid-primary col-span-7 flex min-h-0 flex-col gap-1.5">
            <span className="text-[9px] font-semibold text-zinc-500">
              {copy.names[country.code]} · {country.city}
            </span>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-black bg-white p-3.5 shadow-xs">
              <Swap id={country.code}>
                <span className="block border-b border-zinc-100 pb-2.5 font-syne text-[15px] leading-tight font-extrabold text-black">
                  {route.name}
                </span>
                <span className="mt-3 flex flex-col">
                  {steps.map((s, i) => (
                    <span key={i} className="flex gap-2.5">
                      <span className="flex flex-col items-center self-stretch">
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            s.status === "done"
                              ? "border-black bg-black"
                              : s.status === "active"
                              ? "border-black bg-white ring-2 ring-black/10"
                              : "border-zinc-300 bg-zinc-50"
                          }`}
                        >
                          {s.status === "done" && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                          {s.status === "active" && <span className="h-1.5 w-1.5 rounded-full bg-black" />}
                        </span>
                        {i < steps.length - 1 && (
                          <span className={`my-0.5 w-[1.5px] flex-1 ${s.status === "done" ? "bg-black" : "bg-zinc-200"}`} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 pb-4">
                        <span className={`block text-[11px] leading-tight font-bold ${s.status === "done" ? "text-zinc-500" : "text-black"}`}>
                          {s.title}
                        </span>
                        <span className="mt-0.5 block text-[9px] leading-snug text-zinc-500">{s.sub}</span>
                        {s.status === "active" && (
                          <span className="mt-2 flex items-center justify-center gap-1 rounded-lg border border-black py-1.5 text-[9px] font-semibold text-black">
                            {copy.app.openOfficial} <ChevronRight className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </span>
                    </span>
                  ))}
                </span>
              </Swap>
              <p className="mt-auto border-t border-zinc-100 pt-2 text-[9px] leading-snug text-zinc-600">{copy.app.summary}</p>
            </div>
          </div>
        </div>
        <CommandBar />
      </div>
    </div>
  );
});

export const PaprsWebDashboard = memo(function PaprsWebDashboard({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const badge = useCountryBadge();
  return (
    <BrowserPlaceholder className={className} style={style} badgeText={badge}>
      <HeroDashboardView />
    </BrowserPlaceholder>
  );
});
