/**
 * Unified entry point: one Inputs shape in, one CountryResult out.
 * Countries live behind `compute`; add a new one by writing a module and a case here.
 */
import type { CountryResult, Line } from "./common";
import { calcAutonomo, calcEmployee, REGION_LABELS, type AgeBand, type ContractType, type RetaBaseChoice, type Region } from "./spain";
import { calcFranceEmployee, calcFranceMicro, type FrActivity } from "./france";
import { calcGermanyEmployee, calcGermanySelf, type DeLand } from "./germany";
import { calcSwitzerlandEmployee, calcSwitzerlandSelf, type ChAge, type ChStatus } from "./switzerland";

export type CountryCode = "ES" | "FR" | "DE" | "CH";
export type Mode = "employee" | "self";

export interface Inputs {
  country: CountryCode;
  mode: Mode;
  // employee
  gross: number;
  payments: 12 | 13 | 14;
  // self-employed
  revenue: number;
  expenses: number;
  // shared family
  children: number;
  // ES
  region: Region;
  contract: ContractType;
  ageBand: AgeBand;
  childrenUnder3: number;
  retaBase: RetaBaseChoice;
  // FR
  married: boolean;
  frActivity: FrActivity;
  frLiberatoire: boolean;
  // DE
  deLand: DeLand;
  deChurch: boolean;
  deJoint: boolean;
  deRv: boolean;
  // CH
  chStatus: ChStatus;
  chAge: ChAge;
}

export interface CountryMeta {
  code: CountryCode;
  name: string;
  selfLabel: string;
  authority: string;
  taxYears: string[];
  omitted: string;
}

export const COUNTRIES: Record<CountryCode, CountryMeta> = {
  ES: {
    code: "ES",
    name: "Spain",
    selfLabel: "Autónomo",
    authority: "the Agencia Tributaria or your payroll",
    taxYears: ["Seguridad Social 2026", "IRPF scales: Renta 2025 (AEAT)"],
    omitted:
      "reducción por rendimientos del trabajo (art. 20 LIRPF, which can lower IRPF noticeably on lower salaries), regional deductions, mortgage, pension-plan and donation deductions, disability, Ceuta/Melilla and the País Vasco / Navarra foral regimes, non-residents, special regimes (Beckham), the AT/EP employer rate, tarifa plana, pluriactividad and the 5% autónomo expense allowance. Real payroll withholding (retención) differs from annual IRPF.",
  },
  FR: {
    code: "FR",
    name: "France",
    selfLabel: "Micro-entreprise",
    authority: "impots.gouv.fr or URSSAF",
    taxYears: ["Cotisations 2026", "IR barème 2026 (revenus 2025)"],
    omitted:
      "décote, CEHR, frais réels, the floor and ceiling of the 10% allowance, AT/MP (Carsat), versement mobilité, formation and apprentissage contributions, mutuelle, benefits in kind, Alsace-Moselle, payroll reductions (RGDU), single-parent half-part, and régime réel / TNS. Your prélèvement à la source rate may differ.",
  },
  DE: {
    code: "DE",
    name: "Germany",
    selfLabel: "Selbstständig / Freiberufler",
    authority: "your Finanzamt",
    taxYears: ["Steuerjahr 2026", "SV Rechengrößen 2026"],
    omitted:
      "Lohnsteuer classes and monthly PAP, your Krankenkasse's own Zusatzbeitrag (average 2.9% used), Kinderfreibetrag and Kindergeld, deductions above the Pauschbeträge, employer Umlagen (U1/U2/U3), private health insurance, and the exact Vorsorgeaufwendungen calculation.",
  },
  CH: {
    code: "CH",
    name: "Switzerland",
    selfLabel: "Independent",
    authority: "your cantonal tax administration",
    taxYears: ["Tax + social 2026", "Federal tax only"],
    omitted:
      "cantonal and communal income tax (required for a real figure), deductions (professional expenses, 3rd pillar, insurance premiums), your employer's actual pension plan and risk premiums, family allowances, and church tax.",
  },
};

export const COUNTRY_ORDER: CountryCode[] = ["ES", "FR", "DE", "CH"];

/** EU member states without a research pack yet — shown as "coming soon", never as live. */
export const COMING_SOON: { code: string; name: string }[] = [
  { code: "IT", name: "Italy" }, { code: "PT", name: "Portugal" }, { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" }, { code: "IE", name: "Ireland" }, { code: "AT", name: "Austria" },
  { code: "BG", name: "Bulgaria" }, { code: "HR", name: "Croatia" }, { code: "CY", name: "Cyprus" },
  { code: "CZ", name: "Czechia" }, { code: "DK", name: "Denmark" }, { code: "EE", name: "Estonia" },
  { code: "FI", name: "Finland" }, { code: "GR", name: "Greece" }, { code: "HU", name: "Hungary" },
  { code: "LV", name: "Latvia" }, { code: "LT", name: "Lithuania" }, { code: "LU", name: "Luxembourg" },
  { code: "MT", name: "Malta" }, { code: "PL", name: "Poland" }, { code: "RO", name: "Romania" },
  { code: "SK", name: "Slovakia" }, { code: "SI", name: "Slovenia" }, { code: "SE", name: "Sweden" },
];

export const DEFAULT_INPUTS: Inputs = {
  country: "ES",
  mode: "employee",
  gross: 45_000,
  payments: 14,
  revenue: 48_000,
  expenses: 12_000,
  children: 0,
  region: "MAD",
  contract: "indefinido",
  ageBand: "under65",
  childrenUnder3: 0,
  retaBase: "min",
  married: false,
  frActivity: "services",
  frLiberatoire: false,
  deLand: "BE",
  deChurch: false,
  deJoint: false,
  deRv: false,
  chStatus: "single",
  chAge: "35-44",
};

function spainEmployee(i: Inputs): CountryResult {
  const r = calcEmployee({
    grossAnnual: i.gross,
    pagas: i.payments === 12 ? 12 : 14,
    contract: i.contract,
    region: i.region,
    family: { ageBand: i.ageBand, children: i.children, childrenUnder3: Math.min(i.childrenUnder3, i.children) },
  });
  const region = REGION_LABELS[i.region];
  const lines: Line[] = [
    { label: "Gross salary", amount: r.gross, kind: "plain" },
    { label: `Seguridad Social (${(r.socialSecurityRate * 100).toFixed(1)}%)`, amount: r.socialSecurity, kind: "deduction" },
    { label: "IRPF — state", amount: r.irpf.state, kind: "sub" },
    { label: `IRPF — ${region}`, amount: r.irpf.regional, kind: "sub" },
    { label: `IRPF total (${(r.irpf.effectiveRate * 100).toFixed(1)}% of gross)`, amount: r.irpf.total, kind: "deduction" },
    { label: "Estimated net", amount: r.netAnnual, kind: "net" },
    { label: "Employer social security (excl. AT/EP)", amount: r.employerSocialSecurity, kind: "info" },
    { label: "Total employer cost", amount: r.employerCost, kind: "info" },
  ];
  const notes: string[] = [];
  if (r.baseFloored) notes.push("Your pay is below the minimum contribution base, so social security is calculated on the minimum.");
  if (r.baseCapped) notes.push("Contributions are capped at the 2026 maximum base (5,101.20 €/month); the solidarity contribution applies above it.");
  return {
    currency: "EUR",
    netAnnual: r.netAnnual,
    netMonthly: r.netMonthly,
    netPerPayment: r.netPerPayment,
    payments: i.payments === 12 ? 12 : 14,
    keepBase: r.gross,
    keepLabel: "gross",
    lines,
    detail: `Taxable base ${Math.round(r.irpf.taxableBase).toLocaleString("en-IE")} € · state minimum ${Math.round(r.irpf.personalMinimum).toLocaleString("en-IE")} € · ${region} minimum ${Math.round(r.irpf.regionalMinimum).toLocaleString("en-IE")} €`,
    notes,
  };
}

function spainSelf(i: Inputs): CountryResult {
  const r = calcAutonomo({
    revenueAnnual: i.revenue,
    expensesAnnual: i.expenses,
    region: i.region,
    baseChoice: i.retaBase,
    family: { ageBand: i.ageBand, children: i.children, childrenUnder3: Math.min(i.childrenUnder3, i.children) },
  });
  const region = REGION_LABELS[i.region];
  const lines: Line[] = [
    { label: "Revenue", amount: r.revenue, kind: "plain" },
    { label: "Expenses", amount: r.expenses, kind: "sub" },
    { label: "Net yield (rendimiento neto)", amount: r.netYield, kind: "plain" },
    { label: `RETA quota · ${r.tramoLabel} · base ${r.monthlyBase.toFixed(2)} €/mo`, amount: r.socialSecurityAnnual, kind: "deduction" },
    { label: "IRPF — state", amount: r.irpf.state, kind: "sub" },
    { label: `IRPF — ${region}`, amount: r.irpf.regional, kind: "sub" },
    { label: "IRPF total", amount: r.irpf.total, kind: "deduction" },
    { label: "Estimated net", amount: r.netAnnual, kind: "net" },
    { label: "Monthly RETA quota", amount: r.socialSecurityMonthly, kind: "info" },
    { label: "Modelo 130 advances (~20% of yield, quarterly)", amount: r.modelo130Annual, kind: "info" },
  ];
  return {
    currency: "EUR",
    netAnnual: r.netAnnual,
    netMonthly: r.netMonthly,
    netPerPayment: null,
    payments: null,
    keepBase: Math.max(r.netYield, 0),
    keepLabel: "net yield",
    lines,
    detail: `Taxable base ${Math.round(r.irpf.taxableBase).toLocaleString("en-IE")} € · state minimum ${Math.round(r.irpf.personalMinimum).toLocaleString("en-IE")} € · ${region} minimum ${Math.round(r.irpf.regionalMinimum).toLocaleString("en-IE")} €`,
    notes: [
      "Modelo 130 payments are advances on your annual return (Modelo 100), not additional tax. IVA (Modelo 303) is separate and excluded.",
    ],
  };
}

export function compute(i: Inputs): CountryResult {
  const self = i.mode === "self";
  switch (i.country) {
    case "ES":
      return self ? spainSelf(i) : spainEmployee(i);
    case "FR": {
      const family = { married: i.married, children: i.children };
      return self
        ? calcFranceMicro({ revenueAnnual: i.revenue, activity: i.frActivity, liberatoire: i.frLiberatoire, family })
        : calcFranceEmployee({ grossAnnual: i.gross, payments: i.payments === 13 ? 13 : 12, family });
    }
    case "DE": {
      const base = { land: i.deLand, children: i.children, church: i.deChurch, jointAssessment: i.deJoint };
      return self
        ? calcGermanySelf({ ...base, revenueAnnual: i.revenue, expensesAnnual: i.expenses, rv: i.deRv })
        : calcGermanyEmployee({ ...base, grossAnnual: i.gross });
    }
    case "CH":
      return self
        ? calcSwitzerlandSelf({ revenueAnnual: i.revenue, expensesAnnual: i.expenses, status: i.chStatus, children: i.children })
        : calcSwitzerlandEmployee({
            grossAnnual: i.gross,
            payments: i.payments === 13 ? 13 : 12,
            status: i.chStatus,
            children: i.children,
            age: i.chAge,
          });
  }
}

