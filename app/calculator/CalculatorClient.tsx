"use client";

import { APP_URL } from "../appUrl";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, House, Info, TriangleAlert } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import type { Currency, Line } from "./common";
import { COMING_SOON, COUNTRIES, COUNTRY_ORDER, DEFAULT_INPUTS, compute, type CountryCode, type Inputs, type Mode } from "./engine";
import { REGION_LABELS, REGION_ORDER, type Region } from "./spain";
import { FR_ACTIVITIES, type FrActivity } from "./france";
import { DE_LAENDER, type DeLand } from "./germany";
import { PaprsLogo } from "../components/PaprsLogo";

const money = (n: number, currency: Currency, digits = 0) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const fieldClass =
  "w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-black outline-none transition-colors focus:border-black";
const labelClass = "mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500";

function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border border-zinc-200 bg-zinc-50 p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
            value === o.value ? "bg-black text-white" : "text-zinc-500 hover:text-black"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  suffix,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix: string;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step={100}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Math.max(0, Number(e.target.value)))}
          className={`${fieldClass} pr-12`}
        />
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-400">{suffix}</span>
      </div>
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={fieldClass}>
        {children}
      </select>
    </div>
  );
}

function Checkbox({ id, checked, onChange, children }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm text-zinc-700">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-black"
      />
      <span>{children}</span>
    </label>
  );
}

function Row({ line, currency }: { line: Line; currency: Currency }) {
  const muted = line.kind === "sub" || line.kind === "info";
  const strong = line.kind === "net";
  const signed = line.kind === "deduction" || line.kind === "sub";
  return (
    <div className={`flex items-baseline justify-between gap-4 py-2 ${line.kind === "sub" ? "pl-3" : ""}`}>
      <span className={`text-sm ${muted ? "text-zinc-500" : "text-zinc-700"} ${strong ? "font-bold text-black" : ""}`}>{line.label}</span>
      <span className={`shrink-0 font-mono text-sm tabular-nums ${strong ? "font-bold text-black" : muted ? "text-zinc-500" : "text-zinc-800"}`}>
        {signed ? "− " : ""}
        {money(line.amount, currency)}
      </span>
    </div>
  );
}

const childOptions = [0, 1, 2, 3, 4, 5];

export default function CalculatorClient() {
  const { dict } = useLanguage();
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const set = <K extends keyof Inputs>(key: K, value: Inputs[K]) => setInputs((prev) => ({ ...prev, [key]: value }));

  const meta = COUNTRIES[inputs.country];
  const result = useMemo(() => compute(inputs), [inputs]);
  const cur = result.currency;
  const symbol = cur === "CHF" ? "CHF" : "€";
  const employee = inputs.mode === "employee";
  const keepPct = result.keepBase > 0 ? Math.max(0, Math.min(1, result.netAnnual / result.keepBase)) : 0;

  const changeCountry = (code: CountryCode) => {
    setInputs((prev) => ({
      ...prev,
      country: code,
      payments: code === "ES" ? 14 : code === "DE" ? 12 : 12,
      children: 0,
      childrenUnder3: 0,
      // default a gross that makes sense in the local currency
      gross: code === "CH" ? Math.max(prev.gross, 60_000) : prev.gross,
    }));
  };

  const paymentOptions: { value: 12 | 13 | 14; label: string }[] | null =
    inputs.country === "ES"
      ? [{ value: 12, label: "12 pagas" }, { value: 14, label: "14 pagas" }]
      : inputs.country === "FR" || inputs.country === "CH"
        ? [{ value: 12, label: "12 months" }, { value: 13, label: "13th month" }]
        : null;

  const showChildren = inputs.country !== "CH" || inputs.chStatus !== "single";

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-white font-sans text-black selection:bg-black selection:text-white">
      <header
        className="fixed top-3 left-1/2 z-50 flex w-[calc(100%-1.25rem)] max-w-5xl -translate-x-1/2 items-center justify-between gap-2 rounded-full border border-black/10 px-3.5 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.06)] sm:top-4 sm:w-[calc(100%-2rem)] sm:px-6 sm:py-3.5"
        style={{ backgroundColor: "rgba(255,255,255,0.85)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
      >
        <Link href="/" className="flex items-center hover:opacity-85" aria-label="paprs home">
          <span className="text-xl font-extrabold tracking-tighter text-black sm:text-2xl"><PaprsLogo /></span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/15 px-3 py-1 font-mono text-[11px] sm:text-[13px] font-bold uppercase tracking-wider text-black transition-colors hover:bg-black hover:text-white sm:px-3.5 sm:py-1.5"
          >
            <House className="h-3 w-3" aria-hidden />
            Home
          </Link>
          <span
            aria-current="page"
            className="hidden rounded-full bg-zinc-100 px-3.5 py-1.5 font-mono text-[11px] sm:text-[13px] font-bold uppercase tracking-wider text-black sm:inline-block"
          >
            Calculator
          </span>
          <Link
            href={APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-full bg-black px-3 py-1 font-mono text-[11px] sm:text-[13px] font-bold uppercase tracking-wider text-white hover:bg-zinc-800 sm:px-4 sm:py-1.5"
          >
            {dict.nav.openApp}
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-28 pb-20 sm:px-6 sm:pt-36">
        <Link
          href="/"
          className="mb-6 flex w-fit items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-zinc-500 transition-colors hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>

        <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-700">
          Free · No sign-up · Nothing stored
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Salary &amp; income tax calculator for Europe</h1>
        <p className="mt-3 max-w-2xl text-base text-zinc-600">
          Turn a gross salary into an estimated take-home: income tax, social security and what your employer really pays.
          Employees and self-employed. Spain, France, Germany and Switzerland today, more EU countries on the way.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          {/* ── Inputs ── */}
          <section aria-label="Inputs" className="space-y-5 self-start rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7">
            <SelectField id="country" label="Country" value={inputs.country} onChange={(v) => changeCountry(v as CountryCode)}>
              <optgroup label="Available now">
                {COUNTRY_ORDER.map((c) => (
                  <option key={c} value={c}>
                    {COUNTRIES[c].name}
                    {c === "CH" ? " (non-EU, compare)" : ""}
                  </option>
                ))}
              </optgroup>
              <optgroup label="EU — coming soon">
                {COMING_SOON.map((c) => (
                  <option key={c.code} value={c.code} disabled>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            </SelectField>

            <Segmented<Mode>
              label="Work status"
              value={inputs.mode}
              onChange={(v) => set("mode", v)}
              options={[
                { value: "employee", label: "Employee" },
                { value: "self", label: meta.selfLabel },
              ]}
            />

            {employee ? (
              <>
                <NumberField id="gross" label="Gross salary / year" value={inputs.gross} onChange={(n) => set("gross", n)} suffix={symbol} />
                {paymentOptions && (
                  <div>
                    <span className={labelClass}>Payments per year</span>
                    <Segmented<12 | 13 | 14>
                      label="Payments per year"
                      value={inputs.payments}
                      onChange={(v) => set("payments", v)}
                      options={paymentOptions}
                    />
                  </div>
                )}
                {inputs.country === "ES" && (
                  <div>
                    <span className={labelClass}>Contract</span>
                    <Segmented
                      label="Contract type"
                      value={inputs.contract}
                      onChange={(v) => set("contract", v)}
                      options={[{ value: "indefinido", label: "Indefinido" }, { value: "temporal", label: "Temporal" }]}
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                <NumberField
                  id="revenue"
                  label={inputs.country === "FR" ? "Revenue / year (chiffre d'affaires)" : "Revenue / year (excl. VAT)"}
                  value={inputs.revenue}
                  onChange={(n) => set("revenue", n)}
                  suffix={symbol}
                />
                {inputs.country !== "FR" && (
                  <NumberField id="expenses" label="Business expenses / year" value={inputs.expenses} onChange={(n) => set("expenses", n)} suffix={symbol} />
                )}
                {inputs.country === "ES" && (
                  <div>
                    <span className={labelClass}>RETA contribution base</span>
                    <Segmented
                      label="RETA base"
                      value={inputs.retaBase}
                      onChange={(v) => set("retaBase", v)}
                      options={[{ value: "min", label: "Minimum of tramo" }, { value: "max", label: "Maximum of tramo" }]}
                    />
                  </div>
                )}
                {inputs.country === "FR" && (
                  <>
                    <SelectField id="frActivity" label="Activity" value={inputs.frActivity} onChange={(v) => set("frActivity", v as FrActivity)}>
                      {(Object.keys(FR_ACTIVITIES) as FrActivity[]).map((a) => (
                        <option key={a} value={a}>
                          {FR_ACTIVITIES[a].label}
                        </option>
                      ))}
                    </SelectField>
                    <Checkbox id="frLib" checked={inputs.frLiberatoire} onChange={(v) => set("frLiberatoire", v)}>
                      I already opted for the <em>versement libératoire</em> of income tax
                    </Checkbox>
                  </>
                )}
                {inputs.country === "DE" && (
                  <Checkbox id="deRv" checked={inputs.deRv} onChange={(v) => set("deRv", v)}>
                    I pay into the statutory pension insurance (mandatory only for some professions)
                  </Checkbox>
                )}
              </>
            )}

            {/* Region */}
            {inputs.country === "ES" && (
              <div>
                <SelectField id="region" label="Autonomous community" value={inputs.region} onChange={(v) => set("region", v as Region)}>
                  {REGION_ORDER.map((r) => (
                    <option key={r} value={r}>
                      {REGION_LABELS[r]}
                    </option>
                  ))}
                </SelectField>
                <p className="mt-1.5 text-xs text-zinc-400">
                  All 15 common-regime communities, with their own IRPF scale and personal minimums. País Vasco, Navarra, Ceuta and Melilla have
                  separate regimes and are not covered.
                </p>
              </div>
            )}
            {inputs.country === "DE" && (
              <div>
                <SelectField id="land" label="Bundesland" value={inputs.deLand} onChange={(v) => set("deLand", v as DeLand)}>
                  {(Object.keys(DE_LAENDER) as DeLand[]).map((l) => (
                    <option key={l} value={l}>
                      {DE_LAENDER[l]}
                    </option>
                  ))}
                </SelectField>
                <p className="mt-1.5 text-xs text-zinc-400">Sets the church tax rate (8% or 9%) and the Sachsen care-insurance split.</p>
              </div>
            )}
            {inputs.country === "CH" && (
              <p className="rounded-xl bg-zinc-50 p-3 text-xs text-zinc-500">
                Canton and commune are not modelled yet — only federal tax is included.
              </p>
            )}

            {/* Family */}
            {inputs.country === "ES" && (
              <div className="grid grid-cols-2 gap-4">
                <SelectField id="age" label="Age" value={inputs.ageBand} onChange={(v) => set("ageBand", v as Inputs["ageBand"])}>
                  <option value="under65">Under 65</option>
                  <option value="65to74">65–74</option>
                  <option value="75plus">75+</option>
                </SelectField>
                <SelectField
                  id="children"
                  label="Children"
                  value={inputs.children}
                  onChange={(v) => setInputs((p) => ({ ...p, children: Number(v), childrenUnder3: Math.min(p.childrenUnder3, Number(v)) }))}
                >
                  {childOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </SelectField>
              </div>
            )}
            {inputs.country === "ES" && inputs.children > 0 && (
              <SelectField id="under3" label="Of which under 3 years old" value={Math.min(inputs.childrenUnder3, inputs.children)} onChange={(v) => set("childrenUnder3", Number(v))}>
                {Array.from({ length: inputs.children + 1 }, (_, n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </SelectField>
            )}

            {inputs.country === "FR" && (
              <>
                <div>
                  <span className={labelClass}>Household</span>
                  <Segmented
                    label="Household"
                    value={inputs.married ? "couple" : "single"}
                    onChange={(v) => set("married", v === "couple")}
                    options={[{ value: "single", label: "Single" }, { value: "couple", label: "Married / PACS" }]}
                  />
                </div>
                <SelectField id="children" label="Children" value={inputs.children} onChange={(v) => set("children", Number(v))}>
                  {childOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </SelectField>
              </>
            )}

            {inputs.country === "DE" && (
              <>
                <SelectField id="children" label="Children (sets the care-insurance rate)" value={inputs.children} onChange={(v) => set("children", Number(v))}>
                  {childOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </SelectField>
                <Checkbox id="deJoint" checked={inputs.deJoint} onChange={(v) => set("deJoint", v)}>
                  Married, joint assessment (spouse has no income)
                </Checkbox>
                <Checkbox id="deChurch" checked={inputs.deChurch} onChange={(v) => set("deChurch", v)}>
                  I pay church tax (Kirchensteuer)
                </Checkbox>
              </>
            )}

            {inputs.country === "CH" && (
              <>
                <SelectField id="chStatus" label="Civil status" value={inputs.chStatus} onChange={(v) => set("chStatus", v as Inputs["chStatus"])}>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="singleParent">Single parent</option>
                </SelectField>
                {showChildren && (
                  <SelectField id="children" label="Children" value={inputs.children} onChange={(v) => set("children", Number(v))}>
                    {childOptions.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </SelectField>
                )}
                {employee && (
                  <SelectField id="chAge" label="Age (pension-fund credit rate)" value={inputs.chAge} onChange={(v) => set("chAge", v as Inputs["chAge"])}>
                    <option value="25-34">25–34</option>
                    <option value="35-44">35–44</option>
                    <option value="45-54">45–54</option>
                    <option value="55-65">55–65</option>
                  </SelectField>
                )}
              </>
            )}
          </section>

          {/* ── Result ── */}
          <section aria-label="Result" aria-live="polite" className="space-y-5">
            <div className="rounded-3xl bg-black p-6 text-white sm:p-8">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Estimated take-home in {meta.name} (not a payslip)
              </p>
              <p className="mt-2 text-4xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
                {money(result.netMonthly, cur)}
                <span className="ml-2 text-base font-medium text-zinc-400">/ month</span>
              </p>
              <p className="mt-1 text-sm text-zinc-400 tabular-nums">
                {money(result.netAnnual, cur)} per year · keeps {pct(keepPct)} of {result.keepLabel}
              </p>
              {result.netPerPayment !== null && result.payments !== null && result.payments !== 12 && (
                <p className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] tabular-nums">
                  {result.payments} payments of ≈ {money(result.netPerPayment, cur)}
                </p>
              )}
              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/15" aria-hidden>
                <div className="h-full rounded-full bg-white" style={{ width: `${Math.round(keepPct * 100)}%` }} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {meta.taxYears.map((y) => (
                  <span key={y} className="rounded-full border border-white/20 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-300">
                    {y}
                  </span>
                ))}
              </div>
            </div>

            {result.warning && (
              <div role="alert" className="flex gap-3 rounded-2xl border border-black bg-zinc-50 p-4 text-sm text-zinc-800">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{result.warning}</p>
              </div>
            )}

            <div className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-7">
              <h2 className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">Breakdown · per year</h2>
              <div className="divide-y divide-zinc-100">
                {result.lines.map((l, i) => (
                  <Row key={`${l.label}-${i}`} line={l} currency={cur} />
                ))}
              </div>
              <p className="mt-3 text-xs text-zinc-400">{result.detail}</p>
              {result.notes.map((n) => (
                <p key={n} className="mt-2 text-xs text-zinc-400">
                  {n}
                </p>
              ))}
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-5 text-xs leading-relaxed text-zinc-600 sm:p-6">
              <p className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-700">
                <Info className="h-3.5 w-3.5" /> Read this before relying on the number
              </p>
              <p>
                Rough take-home estimate for {meta.name}. Not advice. You check and file. This is not tax advice, a tax assessment or a
                filing, and Paprs is not a gestoría, asesoría fiscal, lawyer, Steuerberater or fiduciaire. It may omit regional or municipal
                rules, deductions, family situation, non-resident rules and annual updates. Confirm with {meta.authority}. Based on publicly
                described rates for the tax years shown above; verify on the official tax site.
              </p>
              <p className="mt-2">
                <span className="font-bold text-zinc-700">Not modelled for {meta.name}:</span> {meta.omitted}
              </p>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-black bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="font-bold">Moving to Spain? Sort the paperwork next.</p>
                <p className="mt-1 text-sm text-zinc-600">NIE, TIE, padrón and autónomo setup — step by step. Forms ready; you submit.</p>
              </div>
              <Link
                href={APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-black px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white hover:bg-zinc-800"
              >
                {dict.nav.openApp}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-zinc-100 bg-white px-4 py-8 text-center font-mono text-[9px] text-zinc-500 sm:px-6 sm:py-12 sm:text-[10px]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p>{dict.footer.copyright}</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <a href="/aviso-legal" className="font-medium transition-colors hover:text-black">{dict.footer.legalNotice}</a>
            <a href="/privacy" className="font-medium transition-colors hover:text-black">{dict.footer.privacyPolicy}</a>
            <a href="/terms" className="font-medium transition-colors hover:text-black">{dict.footer.termsOfService}</a>
            <a href="/cookies" className="font-medium transition-colors hover:text-black">{dict.footer.cookies}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
