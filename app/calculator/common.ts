export type Currency = "EUR" | "CHF";

/** [upper bound of the band (Infinity = open), marginal rate] */
export type Bracket = readonly [number, number];

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Progressive tax on `base` over a bracket scale. */
export function applyScale(base: number, scale: readonly Bracket[]): number {
  let tax = 0;
  let lower = 0;
  for (const [upper, rate] of scale) {
    if (base <= lower) break;
    tax += (Math.min(base, upper) - lower) * rate;
    lower = upper;
  }
  return tax;
}

export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/** One row of the breakdown card. */
export interface Line {
  label: string;
  amount: number;
  /** plain = neutral value, deduction = "− x", sub = muted "− x" (part of the line above), net = emphasised, info = muted, no sign */
  kind: "plain" | "deduction" | "sub" | "net" | "info";
}

/** Country-agnostic result the UI renders. */
export interface CountryResult {
  currency: Currency;
  netAnnual: number;
  netMonthly: number;
  /** Amount per payslip when the user picked 12/13/14 payments; null for self-employed. */
  netPerPayment: number | null;
  payments: number | null;
  /** Denominator for the "keeps x%" line. */
  keepBase: number;
  keepLabel: string;
  lines: Line[];
  /** Small print under the breakdown (taxable base etc.). */
  detail: string;
  /** Contextual notes shown under the breakdown. */
  notes: string[];
  /** Optional strong warning (e.g. Swiss cantonal tax missing). */
  warning?: string;
}
