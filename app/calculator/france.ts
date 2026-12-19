/**
 * France — salarié + micro-entreprise. Parameters from the Paprs research pack (01-es-fr.md §4–5):
 * URSSAF / Agirc-Arrco 2026, IR barème 2026 (on revenus 2025), micro rates 2026.
 * Household model: the salary entered is assumed to be the household's only income.
 */
import { applyScale, clamp, round2, type Bracket, type CountryResult, type Line } from "./common";

export type FrActivity = "sales" | "services" | "bnc" | "cipav";

const PASS = 48_060; // PMSS 4 005 € × 12
const T2_CEILING = 8 * PASS; // Agirc-Arrco tranche 2 upper limit (32 040 €/month)
const FOUR_PASS = 4 * PASS; // 192 240 €

const IR_SCALE: readonly Bracket[] = [
  [11_600, 0],
  [29_579, 0.11],
  [84_577, 0.3],
  [181_917, 0.41],
  [Infinity, 0.45],
];
/** Plafonnement de l'avantage du quotient familial, per half-part (service-public F1419, 2026 barème). */
const QF_CAP_PER_HALF_PART = 1_807;

export interface FrFamily {
  married: boolean;
  children: number;
}

function parts({ married, children }: FrFamily): { base: number; total: number } {
  const base = married ? 2 : 1;
  let total = base;
  for (let i = 0; i < children; i++) total += i < 2 ? 0.5 : 1;
  return { base, total };
}

/** IR with quotient familial + plafonnement. (Décote and CEHR are not modelled.) */
export function frIncomeTax(taxable: number, family: FrFamily): number {
  const income = Math.max(0, taxable);
  const { base, total } = parts(family);
  const withQf = total * applyScale(income / total, IR_SCALE);
  const withoutQf = base * applyScale(income / base, IR_SCALE);
  const halfParts = (total - base) / 0.5;
  return Math.max(withQf, withoutQf - halfParts * QF_CAP_PER_HALF_PART);
}

export interface FrEmployeeInput {
  grossAnnual: number;
  payments: 12 | 13;
  family: FrFamily;
}

export function calcFranceEmployee(input: FrEmployeeInput): CountryResult {
  const g = Math.max(0, input.grossAnnual);
  const t1 = Math.min(g, PASS);
  const t2 = clamp(g - PASS, 0, T2_CEILING - PASS);

  // Part salariale (URSSAF + Agirc-Arrco 2026). CEG/CET employee shares = 40% of the totals in the pack.
  const vieillesse = 0.069 * t1 + 0.004 * g;
  const agircArrco = 0.0315 * t1 + 0.0864 * t2;
  const cegCet = 0.0086 * t1 + 0.0108 * t2 + (g > PASS ? 0.0014 * Math.min(g, T2_CEILING) : 0);
  const socialDeductible = vieillesse + agircArrco + cegCet;

  const csgBase = 0.9825 * Math.min(g, FOUR_PASS) + Math.max(0, g - FOUR_PASS);
  const csgDeductible = 0.068 * csgBase;
  const csgNonDeductible = 0.024 * csgBase;
  const crds = 0.005 * csgBase;

  const netBeforeTax = g - socialDeductible - csgDeductible - csgNonDeductible - crds;

  // Impôt sur le revenu: net imposable = brut − cotisations − CSG déductible, then 10% frais pro.
  const netImposable = g - socialDeductible - csgDeductible;
  const taxable = netImposable * 0.9;
  const ir = frIncomeTax(taxable, input.family);
  const netAnnual = netBeforeTax - ir;

  // Part patronale (indicative; AT/MP, versement mobilité, formation and réductions excluded).
  const employer =
    0.13 * g + // maladie (taux plein)
    0.003 * g + // CSA
    (0.0855 * t1 + 0.0211 * g) + // vieillesse
    0.0525 * g + // allocations familiales (taux plein)
    0.04 * Math.min(g, FOUR_PASS) + // chômage
    0.0025 * Math.min(g, FOUR_PASS) + // AGS
    0.001 * t1 + // FNAL (<50 salariés)
    0.00016 * g + // dialogue social
    (0.0472 * t1 + 0.1295 * t2) + // Agirc-Arrco
    (0.0129 * t1 + 0.0162 * t2 + (g > PASS ? 0.0021 * Math.min(g, T2_CEILING) : 0)); // CEG + CET

  const lines: Line[] = [
    { label: "Gross salary (brut)", amount: g, kind: "plain" },
    { label: "Cotisations salariales (vieillesse, Agirc-Arrco)", amount: socialDeductible, kind: "deduction" },
    { label: "CSG + CRDS", amount: csgDeductible + csgNonDeductible + crds, kind: "deduction" },
    { label: "Net before income tax (net avant impôt)", amount: netBeforeTax, kind: "info" },
    { label: `Impôt sur le revenu (${parts(input.family).total} ${parts(input.family).total === 1 ? "part" : "parts"})`, amount: ir, kind: "deduction" },
    { label: "Estimated net", amount: netAnnual, kind: "net" },
    { label: "Employer contributions (indicative, excl. AT/MP)", amount: employer, kind: "info" },
    { label: "Total employer cost (incomplete)", amount: g + employer, kind: "info" },
  ];

  return {
    currency: "EUR",
    netAnnual: round2(netAnnual),
    netMonthly: round2(netAnnual / 12),
    netPerPayment: round2(netAnnual / input.payments),
    payments: input.payments,
    keepBase: g,
    keepLabel: "gross",
    lines: lines.map((l) => ({ ...l, amount: round2(l.amount) })),
    detail: `Taxable income after 10% allowance ${fmt(taxable)} · ${parts(input.family).total} quotient-familial parts`,
    notes: [
      "Income tax is modelled on the 2026 barème (revenus 2025) and assumes this salary is your household's only income. Prélèvement à la source on your payslip depends on your personalised rate.",
    ],
  };
}

const fmt = (n: number) => `${Math.round(n).toLocaleString("en-IE")} €`;

// ── Micro-entreprise ────────────────────────────────────────────────────────
interface MicroRates {
  label: string;
  social: number;
  liberatoire: number;
  /** abattement forfaitaire for the standard IR path */
  allowance: number;
}

export const FR_ACTIVITIES: Record<FrActivity, MicroRates> = {
  sales: { label: "Sales / accommodation supply", social: 0.123, liberatoire: 0.01, allowance: 0.71 },
  services: { label: "Services (BIC)", social: 0.212, liberatoire: 0.017, allowance: 0.5 },
  bnc: { label: "Liberal profession (BNC, non-regulated)", social: 0.256, liberatoire: 0.022, allowance: 0.34 },
  cipav: { label: "Regulated liberal profession (Cipav)", social: 0.232, liberatoire: 0.022, allowance: 0.34 },
};

export interface FrMicroInput {
  revenueAnnual: number;
  activity: FrActivity;
  /** user says they already opted for the versement libératoire */
  liberatoire: boolean;
  family: FrFamily;
}

export function calcFranceMicro(input: FrMicroInput): CountryResult {
  const ca = Math.max(0, input.revenueAnnual);
  const a = FR_ACTIVITIES[input.activity];
  const social = ca * a.social;

  let taxLabel: string;
  let tax: number;
  if (input.liberatoire) {
    tax = ca * a.liberatoire;
    taxLabel = `Versement libératoire (${(a.liberatoire * 100).toFixed(1)}% of revenue)`;
  } else {
    tax = frIncomeTax(ca * (1 - a.allowance), input.family);
    taxLabel = `Impôt sur le revenu (abattement ${Math.round(a.allowance * 100)}%)`;
  }
  const net = ca - social - tax;

  const lines: Line[] = [
    { label: "Revenue (chiffre d'affaires)", amount: ca, kind: "plain" },
    { label: `Cotisations sociales (${(a.social * 100).toFixed(1)}%)`, amount: social, kind: "deduction" },
    { label: taxLabel, amount: tax, kind: "deduction" },
    { label: "Estimated net", amount: net, kind: "net" },
  ];

  return {
    currency: "EUR",
    netAnnual: round2(net),
    netMonthly: round2(net / 12),
    netPerPayment: null,
    payments: null,
    keepBase: ca,
    keepLabel: "revenue",
    lines: lines.map((l) => ({ ...l, amount: round2(l.amount) })),
    detail: `Micro-entreprise · ${a.label}`,
    notes: [
      "Only pick the versement libératoire if you have opted in and meet the income-eligibility rule (RFR per part). Régime réel / TNS is not modelled.",
    ],
  };
}
