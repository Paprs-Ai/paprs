/**
 * Switzerland — employee + independent. Parameters: Paprs research pack 02-de-ch.md (§7, §9–11, §13), 2026.
 * FEDERAL tax (IFD) only. Cantonal + communal income tax is required for a real figure and is NOT modelled
 * (no cantonal tables in the pack) — the UI must say so next to the result.
 */
import { clamp, round2, type CountryResult, type Line } from "./common";

export type ChStatus = "single" | "married" | "singleParent";
export type ChAge = "25-34" | "35-44" | "45-54" | "55-65";

/** [threshold CHF, tax at threshold CHF, CHF per 100 of income above the threshold] */
type Row = readonly [number, number, number];

const SINGLE: readonly Row[] = [
  [15_200, 0, 0.77], [33_200, 138.6, 0.88], [43_500, 229.2, 2.64], [58_000, 612, 2.97],
  [76_200, 1_152.5, 5.94], [82_100, 1_502.95, 6.6], [108_900, 3_271.75, 8.8],
  [141_500, 6_140.55, 11], [185_100, 10_936.55, 13.2],
];
const SINGLE_FLAT_FROM = 794_000;

const MARRIED: readonly Row[] = [
  [29_700, 0, 1], [53_400, 237, 2], [61_300, 395, 3], [79_100, 929, 4], [94_900, 1_561, 5],
  [108_700, 2_251, 6], [120_600, 2_965, 7], [130_500, 3_658, 8], [138_400, 4_290, 9],
  [144_300, 4_821, 10], [148_300, 5_221, 11], [150_400, 5_452, 12], [152_400, 5_692, 13],
];
const MARRIED_FLAT_FROM = 941_400;

const CHILD_DEDUCTION = 263;

function tariff(income: number, rows: readonly Row[], flatFrom: number): number {
  const x = Math.floor(Math.max(0, income) / 100) * 100; // fractions < CHF 100 disregarded
  if (x >= flatFrom) return x * 0.115;
  let tax = 0;
  for (const [threshold, base, per100] of rows) {
    if (x < threshold) break;
    tax = base + ((x - threshold) / 100) * per100;
  }
  return tax;
}

/** Direct federal tax (IFD), rounded down to CHF 0.05; under CHF 25 is not collected. */
export function ifd2026(income: number, status: ChStatus, children: number): number {
  let tax =
    status === "single"
      ? tariff(income, SINGLE, SINGLE_FLAT_FROM)
      : Math.max(0, tariff(income, MARRIED, MARRIED_FLAT_FROM) - CHILD_DEDUCTION * children);
  tax = Math.floor(tax * 20) / 20;
  return tax < 25 ? 0 : tax;
}

const LPP_CREDIT: Record<ChAge, number> = { "25-34": 0.07, "35-44": 0.1, "45-54": 0.15, "55-65": 0.18 };

export interface ChEmployeeInput {
  grossAnnual: number;
  payments: 12 | 13;
  status: ChStatus;
  children: number;
  age: ChAge;
}

const WARNING =
  "Cantonal and communal income tax are NOT included. In Switzerland they are usually larger than the federal tax, so your real take-home will be lower than shown.";

export function calcSwitzerlandEmployee(input: ChEmployeeInput): CountryResult {
  const g = Math.max(0, input.grossAnnual);
  const avs = g * 0.053; // AVS/AI/APG, no ceiling
  const ac = Math.min(g, 148_200) * 0.011;
  const coordinated = g >= 22_680 ? clamp(g - 26_460, 3_780, 64_260) : 0;
  // Legal-minimum credit; employer pays at least half → employee ≈ 50% (risk premiums excluded).
  const lppEmployee = coordinated * LPP_CREDIT[input.age] * 0.5;

  const taxable = g - avs - ac - lppEmployee;
  const ifd = ifd2026(taxable, input.status, input.children);
  const net = g - avs - ac - lppEmployee - ifd;
  const employer = g * 0.053 + Math.min(g, 148_200) * 0.011 + lppEmployee;

  const lines: Line[] = [
    { label: "Gross salary (Bruttolohn)", amount: g, kind: "plain" },
    { label: "AHV/IV/EO (5.30%)", amount: avs, kind: "deduction" },
    { label: "Unemployment insurance (1.1%, up to CHF 148,200)", amount: ac, kind: "deduction" },
    { label: "Pension fund (BVG, legal minimum, employee half)", amount: lppEmployee, kind: "deduction" },
    { label: "Federal income tax (IFD) only", amount: ifd, kind: "deduction" },
    { label: "Net before cantonal + communal tax", amount: net, kind: "net" },
    { label: "Employer social contributions (excl. family allowances, risk premiums)", amount: employer, kind: "info" },
    { label: "Total employer cost (incomplete)", amount: g + employer, kind: "info" },
  ];

  return {
    currency: "CHF",
    netAnnual: round2(net),
    netMonthly: round2(net / 12),
    netPerPayment: round2(net / input.payments),
    payments: input.payments,
    keepBase: g,
    keepLabel: "gross",
    lines: lines.map((l) => ({ ...l, amount: round2(l.amount) })),
    detail: `Federal taxable income ${Math.round(taxable).toLocaleString("en-IE")} CHF · coordinated BVG salary ${Math.round(coordinated).toLocaleString("en-IE")} CHF`,
    notes: [
      "Pension-fund deductions depend on your employer's plan; the legal minimum is shown, not your payslip amount. A 13th month is common but not a legal entitlement.",
    ],
    warning: WARNING,
  };
}

/** AVS/AI/APG for independents: degressive scale between CHF 10,100 and 60,500. */
const AVS_SELF: readonly (readonly [number, number])[] = [
  [10_100, 5.371], [17_600, 5.494], [23_000, 5.617], [25_500, 5.741], [28_000, 5.864],
  [30_500, 5.987], [33_000, 6.235], [35_500, 6.481], [38_000, 6.728], [40_500, 6.976],
  [43_000, 7.222], [45_500, 7.469], [48_000, 7.84], [50_500, 8.209], [53_000, 8.58],
  [55_500, 8.951], [58_000, 9.321], [60_500, 10],
];

function avsSelfEmployed(income: number): number {
  if (income <= 0) return 0;
  if (income < 10_100) return 530;
  let rate = AVS_SELF[0][1];
  for (const [from, r] of AVS_SELF) if (income >= from) rate = r;
  return income * (rate / 100);
}

export interface ChSelfInput {
  revenueAnnual: number;
  expensesAnnual: number;
  status: ChStatus;
  children: number;
}

export function calcSwitzerlandSelf(input: ChSelfInput): CountryResult {
  const revenue = Math.max(0, input.revenueAnnual);
  const profit = revenue - Math.max(0, input.expensesAnnual);
  const avs = avsSelfEmployed(profit);
  const ifd = ifd2026(profit - avs, input.status, input.children);
  const net = profit - avs - ifd;

  const lines: Line[] = [
    { label: "Revenue", amount: revenue, kind: "plain" },
    { label: "Business expenses", amount: revenue - profit, kind: "sub" },
    { label: "Net business income", amount: profit, kind: "plain" },
    { label: "AHV/IV/EO (self-employed, degressive scale)", amount: avs, kind: "deduction" },
    { label: "Federal income tax (IFD) only", amount: ifd, kind: "deduction" },
    { label: "Net before cantonal + communal tax", amount: net, kind: "net" },
  ];

  return {
    currency: "CHF",
    netAnnual: round2(net),
    netMonthly: round2(net / 12),
    netPerPayment: null,
    payments: null,
    keepBase: Math.max(profit, 0),
    keepLabel: "net income",
    lines: lines.map((l) => ({ ...l, amount: round2(l.amount) })),
    detail: `Federal taxable income ${Math.round(profit - avs).toLocaleString("en-IE")} CHF`,
    notes: [
      "Unemployment insurance is not compulsory for independents and the pension fund (BVG) is optional; neither is included. Compensation-fund admin fees (up to ~5%) are not included.",
    ],
    warning: WARNING,
  };
}
