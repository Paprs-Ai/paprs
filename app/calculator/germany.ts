/**
 * Germany — Arbeitnehmer + Selbstständige/Freiberufler. Parameters: Paprs research pack 02-de-ch.md
 * (§ 32a EStG 2026, Soli 2026, SV Rechengrößen 2026 bundeseinheitlich).
 * Illustrative annual Einkommensteuer — NOT the payroll Lohnsteuer (Steuerklassen / PAP).
 */
import { clamp, round2, type CountryResult, type Line } from "./common";

export type DeLand =
  | "BW" | "BY" | "BE" | "BB" | "HB" | "HH" | "HE" | "MV"
  | "NI" | "NW" | "RP" | "SL" | "SN" | "ST" | "SH" | "TH";

export const DE_LAENDER: Record<DeLand, string> = {
  BW: "Baden-Württemberg", BY: "Bayern", BE: "Berlin", BB: "Brandenburg", HB: "Bremen",
  HH: "Hamburg", HE: "Hessen", MV: "Mecklenburg-Vorpommern", NI: "Niedersachsen",
  NW: "Nordrhein-Westfalen", RP: "Rheinland-Pfalz", SL: "Saarland", SN: "Sachsen",
  ST: "Sachsen-Anhalt", SH: "Schleswig-Holstein", TH: "Thüringen",
};

const churchRate = (land: DeLand) => (land === "BY" || land === "BW" ? 0.08 : 0.09);

const BBG_KV_PV = 69_750;
const BBG_RV_AV = 101_400;
const KV_GENERAL = 0.146;
const KV_ZUSATZ_AVG = 0.029; // Ø Zusatzbeitrag 2026 — kassenindividuell
const RV_RATE = 0.186;
const AV_RATE = 0.026;
const MIN_BASIS_KV_MONTHLY = 1_318.33; // voluntary GKV, self-employed
const BBG_KV_MONTHLY = 5_812.5;
const AN_PAUSCHBETRAG = 1_230;

/** § 32a EStG 2026 Grundtarif on zvE (rounded down to full euros; result rounded down). */
export function est2026(zvE: number): number {
  const x = Math.floor(Math.max(0, zvE));
  let tax: number;
  if (x <= 12_348) tax = 0;
  else if (x <= 17_799) {
    const y = (x - 12_348) / 10_000;
    tax = (914.51 * y + 1_400) * y;
  } else if (x <= 69_878) {
    const z = (x - 17_799) / 10_000;
    tax = (173.1 * z + 2_397) * z + 1_034.87;
  } else if (x <= 277_825) tax = 0.42 * x - 11_135.63;
  else tax = 0.45 * x - 19_470.38;
  return Math.floor(tax);
}

/** Splitting tariff for jointly assessed spouses (spouse without income). */
const estJoint = (zvE: number) => 2 * est2026(Math.floor(zvE / 2));

function soli(est: number, joint: boolean): number {
  const freigrenze = joint ? 40_700 : 20_350;
  if (est <= freigrenze) return 0;
  return Math.min(0.055 * est, 0.119 * (est - freigrenze));
}

/** Pflegeversicherung employee-side rate adjustment for the number of children. */
function pvAdjustment(children: number): number {
  if (children === 0) return 0.006; // Kinderlosenzuschlag (employee only)
  return -0.0025 * (Math.min(children, 5) - 1);
}

export interface DeInput {
  land: DeLand;
  children: number;
  church: boolean;
  jointAssessment: boolean;
}

export interface DeEmployeeInput extends DeInput {
  grossAnnual: number;
}

export function calcGermanyEmployee(input: DeEmployeeInput): CountryResult {
  const g = Math.max(0, input.grossAnnual);
  const sachsen = input.land === "SN";
  const kvBase = Math.min(g, BBG_KV_PV);
  const rvBase = Math.min(g, BBG_RV_AV);

  const kvEmployee = kvBase * ((KV_GENERAL + KV_ZUSATZ_AVG) / 2);
  const pvEmployee = kvBase * ((sachsen ? 0.023 : 0.018) + pvAdjustment(input.children));
  const rvEmployee = rvBase * (RV_RATE / 2);
  const avEmployee = rvBase * (AV_RATE / 2);
  const svEmployee = kvEmployee + pvEmployee + rvEmployee + avEmployee;

  // Simplified Vorsorgeaufwendungen: RV + KV + PV employee shares (AV falls inside the sonstige-Vorsorge cap).
  const zvE = Math.max(0, Math.floor(g - AN_PAUSCHBETRAG - rvEmployee - kvEmployee - pvEmployee));
  const est = input.jointAssessment ? estJoint(zvE) : est2026(zvE);
  const soliAmt = soli(est, input.jointAssessment);
  const church = input.church ? est * churchRate(input.land) : 0;

  const net = g - svEmployee - est - soliAmt - church;

  const employerSv =
    kvBase * ((KV_GENERAL + KV_ZUSATZ_AVG) / 2) +
    kvBase * (sachsen ? 0.013 : 0.018) +
    rvBase * (RV_RATE / 2) +
    rvBase * (AV_RATE / 2);

  const lines: Line[] = [
    { label: "Gross salary (Brutto)", amount: g, kind: "plain" },
    { label: "Sozialversicherung (KV, PV, RV, AV)", amount: svEmployee, kind: "deduction" },
    { label: "Einkommensteuer (illustrative annual)", amount: est, kind: "deduction" },
  ];
  if (soliAmt > 0) lines.push({ label: "Solidaritätszuschlag", amount: soliAmt, kind: "deduction" });
  if (input.church) lines.push({ label: `Kirchensteuer (${churchRate(input.land) * 100}%)`, amount: church, kind: "deduction" });
  lines.push(
    { label: "Estimated net", amount: net, kind: "net" },
    { label: "Employer social security (excl. Umlagen)", amount: employerSv, kind: "info" },
    { label: "Total employer cost", amount: g + employerSv, kind: "info" },
  );

  return {
    currency: "EUR",
    netAnnual: round2(net),
    netMonthly: round2(net / 12),
    netPerPayment: round2(net / 12),
    payments: 12,
    keepBase: g,
    keepLabel: "gross",
    lines: lines.map((l) => ({ ...l, amount: round2(l.amount) })),
    detail: `zu versteuerndes Einkommen ${Math.round(zvE).toLocaleString("en-IE")} € · KV includes Ø Zusatzbeitrag 2.9% (kassenindividuell)`,
    notes: [
      "Tax is the annual § 32a Einkommensteuer on a simplified base. Your monthly Lohnsteuer depends on Steuerklasse and can differ; the difference settles in your Steuererklärung.",
      ...(input.jointAssessment ? ["Joint assessment assumes your spouse has no income of their own."] : []),
    ],
  };
}

export interface DeSelfInput extends DeInput {
  revenueAnnual: number;
  expensesAnnual: number;
  /** contributes to statutory pension (not mandatory for most freelancers) */
  rv: boolean;
}

export function calcGermanySelf(input: DeSelfInput): CountryResult {
  const revenue = Math.max(0, input.revenueAnnual);
  const profit = revenue - Math.max(0, input.expensesAnnual);
  const positive = Math.max(0, profit);

  // Voluntary GKV: full contribution, on economic capacity between the floor and the BBG.
  const monthlyBase = clamp(positive / 12, MIN_BASIS_KV_MONTHLY, BBG_KV_MONTHLY);
  const kv = monthlyBase * 12 * (KV_GENERAL + KV_ZUSATZ_AVG);
  const pvRate = 0.036 + pvAdjustment(input.children); // full PV rate borne by the member
  const pv = monthlyBase * 12 * pvRate;
  const rv = input.rv ? Math.min(positive, BBG_RV_AV) * RV_RATE : 0;

  const zvE = Math.max(0, Math.floor(profit - kv - pv - rv));
  const est = input.jointAssessment ? estJoint(zvE) : est2026(zvE);
  const soliAmt = soli(est, input.jointAssessment);
  const church = input.church ? est * churchRate(input.land) : 0;
  const net = profit - kv - pv - rv - est - soliAmt - church;

  const lines: Line[] = [
    { label: "Revenue", amount: revenue, kind: "plain" },
    { label: "Business expenses", amount: revenue - profit, kind: "sub" },
    { label: "Profit (Gewinn)", amount: profit, kind: "plain" },
    { label: "Health + care insurance (voluntary GKV)", amount: kv + pv, kind: "deduction" },
  ];
  if (input.rv) lines.push({ label: "Pension insurance (RV, 18.6%)", amount: rv, kind: "deduction" });
  lines.push({ label: "Einkommensteuer (illustrative annual)", amount: est, kind: "deduction" });
  if (soliAmt > 0) lines.push({ label: "Solidaritätszuschlag", amount: soliAmt, kind: "deduction" });
  if (input.church) lines.push({ label: `Kirchensteuer (${churchRate(input.land) * 100}%)`, amount: church, kind: "deduction" });
  lines.push({ label: "Estimated net", amount: net, kind: "net" });

  return {
    currency: "EUR",
    netAnnual: round2(net),
    netMonthly: round2(net / 12),
    netPerPayment: null,
    payments: null,
    keepBase: Math.max(profit, 0),
    keepLabel: "profit",
    lines: lines.map((l) => ({ ...l, amount: round2(l.amount) })),
    detail: `zu versteuerndes Einkommen ${Math.round(zvE).toLocaleString("en-IE")} € · GKV base ${Math.round(monthlyBase).toLocaleString("en-IE")} €/month`,
    notes: [
      "Assumes voluntary statutory health insurance (private PKV not modelled). Pension insurance is mandatory only for some professions, so it is a toggle. Gewerbesteuer applies to trades, not to freelancers (Freiberufler), and is not included.",
    ],
  };
}
