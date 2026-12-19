/**
 * Spain salary / income-tax estimator — pure functions, no I/O.
 * Parameters transcribed from the Paprs research pack (01-es-fr.md, 17 Sep 2026):
 *  - Social security (RG + RETA): Orden PJC/297/2026 → tax year 2026
 *  - IRPF state scale (art. 63 LIRPF): AEAT Manual Renta 2025; regional scales + minimums: spain-regions.ts
 * Estimate only. See OMITTED below for what the model deliberately leaves out.
 */

export type ContractType = "indefinido" | "temporal";
export type AgeBand = "under65" | "65to74" | "75plus";

import { applyScale, round2, type Bracket } from "./common";
import {
  REGIONAL_SCALES,
  STATE_MINIMUMS,
  minimumsFor,
  type Minimums,
  type Region,
} from "./spain-regions";

export { REGION_LABELS, REGION_ORDER, type Region } from "./spain-regions";

const STATE_SCALE: readonly Bracket[] = [
  [12_450, 0.095],
  [20_200, 0.12],
  [35_200, 0.15],
  [60_000, 0.185],
  [300_000, 0.225],
  [Infinity, 0.245],
];

// ── Régimen General 2026 ────────────────────────────────────────────────────
const RG_MIN_BASE_MONTHLY = 1_424.4; // grupos 4–7 (also the AT/EP floor)
const RG_MAX_BASE_MONTHLY = 5_101.2;

const RG_EMPLOYEE_COMMON = 0.047 + 0.0015 + 0.001; // CC + MEI + FP
const RG_EMPLOYER_COMMON = 0.236 + 0.0075 + 0.002 + 0.006; // CC + MEI + FOGASA + FP
const UNEMPLOYMENT: Record<ContractType, { employee: number; employer: number }> = {
  indefinido: { employee: 0.0155, employer: 0.055 },
  temporal: { employee: 0.016, employer: 0.067 },
};

/** Cotización adicional de solidaridad 2026 — monthly pay above the max base. */
const SOLIDARITY: readonly { from: number; to: number; employee: number; employer: number }[] = [
  { from: 5_101.2, to: 5_611.32, employee: 0.0019, employer: 0.0096 },
  { from: 5_611.32, to: 7_651.8, employee: 0.0021, employer: 0.0104 },
  { from: 7_651.8, to: Infinity, employee: 0.0024, employer: 0.0122 },
];

/** Gastos deducibles "otros gastos" for employees (art. 19.2.f LIRPF). */
const OTHER_EXPENSES_EMPLOYEE = 2_000;

// ── RETA 2026 ───────────────────────────────────────────────────────────────
const RETA_RATE = 0.283 + 0.013 + 0.009 + 0.001 + 0.009; // = 31.5%

interface RetaTramo {
  table: "Reducida" | "General";
  n: number;
  /** upper bound of monthly net yield for this tramo */
  upTo: number;
  min: number;
  max: number;
}

const RETA_TRAMOS: readonly RetaTramo[] = [
  { table: "Reducida", n: 1, upTo: 670, min: 653.59, max: 718.94 },
  { table: "Reducida", n: 2, upTo: 900, min: 718.95, max: 900 },
  { table: "Reducida", n: 3, upTo: 1_166.69, min: 849.67, max: 1_166.7 },
  { table: "General", n: 1, upTo: 1_300, min: 950.98, max: 1_300 },
  { table: "General", n: 2, upTo: 1_500, min: 960.78, max: 1_500 },
  { table: "General", n: 3, upTo: 1_700, min: 960.78, max: 1_700 },
  { table: "General", n: 4, upTo: 1_850, min: 1_143.79, max: 1_850 },
  { table: "General", n: 5, upTo: 2_030, min: 1_209.15, max: 2_030 },
  { table: "General", n: 6, upTo: 2_330, min: 1_274.51, max: 2_330 },
  { table: "General", n: 7, upTo: 2_760, min: 1_356.21, max: 2_760 },
  { table: "General", n: 8, upTo: 3_190, min: 1_437.91, max: 3_190 },
  { table: "General", n: 9, upTo: 3_620, min: 1_519.61, max: 3_620 },
  { table: "General", n: 10, upTo: 4_050, min: 1_601.31, max: 4_050 },
  { table: "General", n: 11, upTo: 6_000, min: 1_732.03, max: 5_101.2 },
  { table: "General", n: 12, upTo: Infinity, min: 1_928.1, max: 5_101.2 },
];

export interface FamilyInput {
  ageBand: AgeBand;
  children: number; // 0–8
  childrenUnder3: number; // subset of children
}

function personalMinimum(m: Minimums, { ageBand, children, childrenUnder3 }: FamilyInput): number {
  const over65 = ageBand !== "under65";
  let min = over65 && m.taxpayerOver65 !== undefined ? m.taxpayerOver65 : m.taxpayer;
  if (over65) min += m.age65;
  if (ageBand === "75plus") min += m.age75;
  for (let i = 0; i < children; i++) min += m.children[Math.min(i, m.children.length - 1)];
  min += Math.min(childrenUnder3, children) * m.under3;
  return min;
}

export interface IrpfBreakdown {
  taxableBase: number;
  /** State personal & family minimum (applied to the state half). */
  personalMinimum: number;
  /** Regional minimum (applied to the regional half); equals the state one unless the CCAA sets its own. */
  regionalMinimum: number;
  state: number;
  regional: number;
  total: number;
  /** total ÷ gross pay */
  effectiveRate: number;
}

/**
 * IRPF = (scale(base) − scale(mínimo)) for the state half and, separately, for the regional half —
 * each half uses its own personal & family minimum (regions may set their own).
 */
function irpf(taxableBase: number, region: Region, family: FamilyInput, gross: number): IrpfBreakdown {
  const base = Math.max(0, taxableBase);
  const stateMin = personalMinimum(STATE_MINIMUMS, family);
  const regionalMin = personalMinimum(minimumsFor(region), family);
  const regionalScale = REGIONAL_SCALES[region];
  const state = Math.max(0, applyScale(base, STATE_SCALE) - applyScale(stateMin, STATE_SCALE));
  const regional = Math.max(0, applyScale(base, regionalScale) - applyScale(regionalMin, regionalScale));
  const total = state + regional;
  return {
    taxableBase: round2(base),
    personalMinimum: round2(stateMin),
    regionalMinimum: round2(regionalMin),
    state: round2(state),
    regional: round2(regional),
    total: round2(total),
    effectiveRate: gross > 0 ? total / gross : 0,
  };
}

// ── Employee ────────────────────────────────────────────────────────────────
export interface EmployeeInput {
  grossAnnual: number;
  pagas: 12 | 14;
  contract: ContractType;
  region: Region;
  family: FamilyInput;
}

export interface EmployeeResult {
  gross: number;
  socialSecurity: number;
  socialSecurityBase: number;
  socialSecurityRate: number;
  irpf: IrpfBreakdown;
  netAnnual: number;
  netMonthly: number;
  /** Ordinary monthly payslip net (12 or 14 payments). */
  netPerPayment: number;
  employerSocialSecurity: number;
  employerCost: number;
  baseCapped: boolean;
  baseFloored: boolean;
}

export function calcEmployee(input: EmployeeInput): EmployeeResult {
  const gross = Math.max(0, input.grossAnnual);
  const monthly = gross / 12; // extras are prorated into the monthly SS base (Orden art. 1)
  const un = UNEMPLOYMENT[input.contract];

  const minBase = RG_MIN_BASE_MONTHLY * 12;
  const maxBase = RG_MAX_BASE_MONTHLY * 12;
  const baseFloored = gross > 0 && gross < minBase;
  const baseCapped = gross > maxBase;
  const ssBase = gross === 0 ? 0 : Math.min(Math.max(gross, minBase), maxBase);

  let employeeSS = ssBase * (RG_EMPLOYEE_COMMON + un.employee);
  let employerSS = ssBase * (RG_EMPLOYER_COMMON + un.employer);

  // Solidarity contribution on the monthly slice above the max base.
  for (const t of SOLIDARITY) {
    if (monthly <= t.from) break;
    const slice = (Math.min(monthly, t.to) - t.from) * 12;
    employeeSS += slice * t.employee;
    employerSS += slice * t.employer;
  }

  const taxableBase = gross - employeeSS - OTHER_EXPENSES_EMPLOYEE;
  const tax = irpf(taxableBase, input.region, input.family, gross);

  const netAnnual = gross - employeeSS - tax.total;
  return {
    gross: round2(gross),
    socialSecurity: round2(employeeSS),
    socialSecurityBase: round2(ssBase),
    socialSecurityRate: gross > 0 ? employeeSS / gross : 0,
    irpf: tax,
    netAnnual: round2(netAnnual),
    netMonthly: round2(netAnnual / 12),
    netPerPayment: round2(netAnnual / input.pagas),
    employerSocialSecurity: round2(employerSS),
    employerCost: round2(gross + employerSS),
    baseCapped,
    baseFloored,
  };
}

// ── Autónomo ────────────────────────────────────────────────────────────────
export type RetaBaseChoice = "min" | "max";

export interface AutonomoInput {
  revenueAnnual: number;
  expensesAnnual: number;
  region: Region;
  family: FamilyInput;
  baseChoice: RetaBaseChoice;
}

export interface AutonomoResult {
  revenue: number;
  expenses: number;
  netYield: number;
  tramoLabel: string;
  monthlyBase: number;
  socialSecurityMonthly: number;
  socialSecurityAnnual: number;
  irpf: IrpfBreakdown;
  netAnnual: number;
  netMonthly: number;
  /** ~20% of net yield per year, paid quarterly as an advance — not extra tax. */
  modelo130Annual: number;
}

export function retaTramoFor(monthlyYield: number): RetaTramo {
  return RETA_TRAMOS.find((t) => monthlyYield <= t.upTo) ?? RETA_TRAMOS[RETA_TRAMOS.length - 1];
}

export function calcAutonomo(input: AutonomoInput): AutonomoResult {
  const revenue = Math.max(0, input.revenueAnnual);
  const expenses = Math.max(0, input.expensesAnnual);
  const netYield = revenue - expenses;

  const tramo = retaTramoFor(Math.max(0, netYield) / 12);
  const monthlyBase = input.baseChoice === "min" ? tramo.min : tramo.max;
  const ssMonthly = monthlyBase * RETA_RATE;
  const ssAnnual = ssMonthly * 12;

  const taxableBase = netYield - ssAnnual;
  const tax = irpf(taxableBase, input.region, input.family, Math.max(netYield, 0));

  const netAnnual = netYield - ssAnnual - tax.total;
  return {
    revenue: round2(revenue),
    expenses: round2(expenses),
    netYield: round2(netYield),
    tramoLabel: `${tramo.table} · tramo ${tramo.n}`,
    monthlyBase: round2(monthlyBase),
    socialSecurityMonthly: round2(ssMonthly),
    socialSecurityAnnual: round2(ssAnnual),
    irpf: tax,
    netAnnual: round2(netAnnual),
    netMonthly: round2(netAnnual / 12),
    modelo130Annual: round2(Math.max(0, netYield) * 0.2),
  };
}

export const TAX_YEARS = {
  socialSecurity: "2026",
  irpf: "Renta 2025 scales (AEAT Manual)",
} as const;
