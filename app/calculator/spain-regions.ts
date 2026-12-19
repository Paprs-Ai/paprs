/**
 * Autonomous-community IRPF parameters — ejercicio 2025 (AEAT Manual práctico Renta 2025).
 *
 * Scales: https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/
 *   irpf-2025/c15-calculo-impuesto-determinacion-cuotas-integras/gravamen-base-liquidable-general/gravamen-autonomico.html
 * Minimums: .../irpf-2025/c14-adecuacion-impuesto-circunstancias-personales/minimo-autonomico-personal-familiar/
 *   cuadro-minimos-personales-familiares-estatal-autonomicos.html
 *
 * Every scale below was cross-checked: the AEAT "cuota íntegra" column equals the cumulative
 * tax implied by the marginal rates at each band boundary. Retrieved 27 Sep 2026.
 *
 * Not covered (different regimes): País Vasco and Navarra (haciendas forales), Ceuta and Melilla
 * (60% cuota deduction for residents).
 */
import type { Bracket } from "./common";

export type Region =
  | "AND" | "ARA" | "AST" | "BAL" | "CAN" | "CNT" | "CLM" | "CYL"
  | "CAT" | "EXT" | "GAL" | "MAD" | "MUR" | "RIO" | "VAL";

/** [lower bound of the band, marginal rate in %] — converted to upper-bound brackets below. */
type LowerBand = readonly [number, number];

const fromLower = (bands: readonly LowerBand[]): readonly Bracket[] =>
  bands.map(([, rate], i): Bracket => [i + 1 < bands.length ? bands[i + 1][0] : Infinity, rate / 100]);

export const REGIONAL_SCALES: Record<Region, readonly Bracket[]> = {
  AND: fromLower([[0, 9.5], [13_000, 12], [21_100, 15], [35_200, 18.5], [60_000, 22.5]]),
  ARA: fromLower([
    [0, 9.5], [13_072.5, 12], [21_210, 15], [36_960, 18.5], [52_500, 20.5],
    [60_000, 23], [80_000, 24], [90_000, 25], [130_000, 25.5],
  ]),
  AST: fromLower([
    [0, 9], [12_450, 12], [17_707.2, 14], [33_007.2, 19.2], [53_407.2, 21.5],
    [70_000, 22.5], [90_000, 25], [175_000, 26],
  ]),
  BAL: fromLower([
    [0, 9], [10_000, 11.25], [18_000, 14.25], [30_000, 17.5], [48_000, 19],
    [70_000, 21.75], [90_000, 22.75], [120_000, 23.75], [175_000, 24.75],
  ]),
  CAN: fromLower([
    [0, 9], [13_748, 11.5], [19_422, 14], [35_924, 18.5], [57_566, 23.5], [93_268, 25], [123_745, 26],
  ]),
  CNT: fromLower([[0, 8.5], [13_000, 11], [21_000, 14.5], [35_200, 18], [60_000, 22.5], [90_000, 24.5]]),
  CLM: fromLower([[0, 9.5], [12_450, 12], [20_200, 15], [35_200, 18.5], [60_000, 22.5]]),
  CYL: fromLower([[0, 9], [12_450, 12], [20_200, 14], [35_200, 18.5], [53_407.2, 21.5]]),
  // Cataluña + Madrid: Paprs research pack 01-es-fr.md §1.2 (same AEAT source)
  CAT: fromLower([
    [0, 9.5], [12_500, 12.5], [22_000, 16], [33_000, 19], [53_000, 21.5],
    [90_000, 23.5], [120_000, 24.5], [175_000, 25.5],
  ]),
  EXT: fromLower([
    [0, 8], [12_450, 10], [20_200, 16], [24_200, 17.5], [35_200, 21],
    [60_000, 23.5], [80_200, 24], [99_200, 24.5], [120_200, 25],
  ]),
  GAL: fromLower([[0, 9], [12_985.35, 11.65], [21_068.6, 14.9], [35_200, 18.4], [60_000, 22.5]]),
  MAD: fromLower([[0, 8.5], [13_362.22, 10.7], [19_004.63, 12.8], [35_425.68, 17.4], [57_320.4, 20.5]]),
  MUR: fromLower([[0, 9.5], [12_450, 11.2], [20_200, 13.3], [34_000, 17.9], [60_000, 22.5]]),
  RIO: fromLower([
    [0, 8], [12_450, 10.6], [20_200, 13.6], [35_200, 17.8], [40_000, 18.3],
    [50_000, 19], [60_000, 24.5], [120_000, 27],
  ]),
  VAL: fromLower([
    [0, 9], [12_000, 12], [22_000, 15], [32_000, 17.5], [42_000, 20], [52_000, 22.5],
    [62_000, 25], [72_000, 26.5], [100_000, 27.5], [150_000, 28.5], [200_000, 29.5],
  ]),
};

export const REGION_LABELS: Record<Region, string> = {
  AND: "Andalucía",
  ARA: "Aragón",
  AST: "Principado de Asturias",
  BAL: "Illes Balears",
  CAN: "Canarias",
  CNT: "Cantabria",
  CLM: "Castilla-La Mancha",
  CYL: "Castilla y León",
  CAT: "Cataluña",
  VAL: "Comunitat Valenciana",
  EXT: "Extremadura",
  GAL: "Galicia",
  RIO: "La Rioja",
  MAD: "Comunidad de Madrid",
  MUR: "Región de Murcia",
};

/** Alphabetical (Spanish collation) for the picker. */
export const REGION_ORDER: Region[] = (Object.keys(REGION_LABELS) as Region[]).sort((a, b) =>
  REGION_LABELS[a].localeCompare(REGION_LABELS[b], "es"),
);

/** Personal & family minimums (€/year). Regional half of the IRPF uses these. */
export interface Minimums {
  taxpayer: number;
  /** Baleares only: contribuyente minimum for taxpayers over 65. */
  taxpayerOver65?: number;
  /** Increase when over 65 / additional increase when over 75. */
  age65: number;
  age75: number;
  /** 1st, 2nd, 3rd, 4th and following descendant. */
  children: readonly [number, number, number, number];
  /** Extra per descendant under 3. */
  under3: number;
}

export const STATE_MINIMUMS: Minimums = {
  taxpayer: 5_550,
  age65: 1_150,
  age75: 1_400,
  children: [2_400, 2_700, 4_000, 4_500],
  under3: 2_800,
};

/**
 * Communities with their own minimums. Everyone else applies the state amounts: Cataluña,
 * Castilla y León and La Rioja are listed by AEAT with state amounts; Aragón, Cantabria,
 * Castilla-La Mancha, Extremadura and Murcia do not appear in the table (no own regulation,
 * so the state amounts apply by default).
 */
const REGIONAL_MINIMUMS: Partial<Record<Region, Minimums>> = {
  AND: { taxpayer: 5_790, age65: 1_200, age75: 1_460, children: [2_510, 2_820, 4_170, 4_700], under3: 2_920 },
  AST: { taxpayer: 6_105, age65: 1_265, age75: 1_540, children: [2_640, 2_970, 4_400, 4_950], under3: 3_080 },
  BAL: {
    taxpayer: 5_550, taxpayerOver65: 6_105, age65: 1_265, age75: 1_540,
    children: [2_400, 2_970, 4_400, 4_950], under3: 2_800,
  },
  CAN: { taxpayer: 5_606, age65: 1_162, age75: 1_414, children: [2_424, 2_727, 4_040, 4_545], under3: 2_828 },
  GAL: { taxpayer: 5_789, age65: 1_199, age75: 1_460, children: [2_503, 2_816, 4_172, 4_694], under3: 2_920 },
  MAD: {
    taxpayer: 5_956.65, age65: 1_234.26, age75: 1_502.58,
    children: [2_575.85, 2_897.83, 4_400, 4_950], under3: 3_005.16,
  },
  VAL: { taxpayer: 6_105, age65: 1_265, age75: 1_540, children: [2_640, 2_970, 4_400, 4_950], under3: 3_080 },
};

export const minimumsFor = (region: Region): Minimums => REGIONAL_MINIMUMS[region] ?? STATE_MINIMUMS;
