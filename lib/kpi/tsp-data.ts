/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import D from "@/lib/data/107D.json";
import E from "@/lib/data/107E.json";
import F from "@/lib/data/107F.json";
import LD from "@/lib/data/LD_PI.json";
import LE from "@/lib/data/LE_PI.json";
import LF from "@/lib/data/LF_PI.json";

// ─────────────────────────────────────────────────────────────────────────────
// Target Values & Quality Thresholds (from to-do-v2.txt specification)
// ─────────────────────────────────────────────────────────────────────────────
export interface TargetRange {
  min?: number;
  max?: number;
  target?: number;
  unit?: string;
}

// Cuve D'attaque (bouillie) targets
export const CUVE_ATTAQUE_TARGETS = {
  p2o5Tot: { min: 32, max: 33, unit: "%" },
  p2o5SE: { min: 37.5, max: 38, unit: "%" },
  freeAcid: { min: 11, max: 11.5, unit: "%" },
  density: { min: 1710, max: 1720, unit: "" },
} as const;

// Sortie granulateur targets
export const SORTIE_GRANU_TARGETS = {
  p2o5SE: { min: 41, max: 42, unit: "%" },
  p2o5SESC: { min: 44, max: 45, unit: "%" },
  freeAcid: { max: 4, unit: "%" }, // < 4%
  h2o: { min: 6, max: 6.5, unit: "%" },
  p2o5Tot: { target: 46.46, unit: "%" },
} as const;

// Produit Fini TSP (Determination) targets
export const PRODUIT_FINI_TARGETS = {
  p2o5Tot: { min: 46.5, max: 48, unit: "%" },
  p2o5SE: { min: 41.5, max: 42, unit: "%" },
  p2o5SESC: { min: 45.5, max: 46, unit: "%" },
  h2o: { max: 3.5, unit: "%" }, // < 3.5%
  alAcetone: { max: 2, unit: "%" }, // < 2%
  alEau: { max: 3, unit: "%" }, // < 3%
} as const;

// Granulométrie targets
export const GRANULOMETRY_TARGETS = {
  gt2_5mm: { min: 90, unit: "%" }, // > 90%
  gt1mm: { min: 99.9, unit: "%" }, // > 99.9%
  gt2mm: { min: 98, unit: "%" }, // > 98%
  gt4mm: { max: 4, unit: "%" }, // < 4%
} as const;

// PI Sensor targets
export const PI_TARGETS = {
  reactionTemp: { min: 105, max: 108, unit: "°C" },
  passageTemp: { min: 105, max: 108, unit: "°C" },
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Target Status Types
// ─────────────────────────────────────────────────────────────────────────────
export type TargetStatus = "good" | "warning" | "critical" | "unknown";

/**
 * Check if a value is within target range
 * Returns status: good (within range), warning (close), critical (out of range)
 */
export function checkTargetStatus(
  value: number | null | undefined,
  target: TargetRange,
  warningThreshold = 0.1 // 10% tolerance for warning
): TargetStatus {
  if (value == null || isNaN(value)) return "unknown";

  const { min, max, target: targetValue } = target;

  // For single target value
  if (targetValue !== undefined) {
    const diff = Math.abs(value - targetValue) / targetValue;
    if (diff <= 0.02) return "good"; // Within 2%
    if (diff <= 0.05) return "warning"; // Within 5%
    return "critical";
  }

  // For min-max range
  if (min !== undefined && max !== undefined) {
    const range = max - min;
    const warningBuffer = range * warningThreshold;
    
    if (value >= min && value <= max) return "good";
    if (value >= min - warningBuffer && value <= max + warningBuffer) return "warning";
    return "critical";
  }

  // For max only (e.g., "< 4%")
  if (max !== undefined) {
    if (value <= max) return "good";
    if (value <= max * (1 + warningThreshold)) return "warning";
    return "critical";
  }

  // For min only (e.g., "> 90%")
  if (min !== undefined) {
    if (value >= min) return "good";
    if (value >= min * (1 - warningThreshold)) return "warning";
    return "critical";
  }

  return "unknown";
}

/**
 * Get color for target status
 */
export function getStatusColor(status: TargetStatus): string {
  switch (status) {
    case "good": return "var(--chart-4)"; // Green
    case "warning": return "var(--chart-8)"; // Yellow/Orange
    case "critical": return "var(--chart-7)"; // Red
    default: return "var(--muted-foreground)";
  }
}

/**
 * Get badge variant for target status
 */
export function getStatusBadgeVariant(status: TargetStatus): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "good": return "default";
    case "warning": return "secondary";
    case "critical": return "destructive";
    default: return "outline";
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Time Filter Types and Utilities
// ─────────────────────────────────────────────────────────────────────────────
export type TimeFilter = "day" | "7d" | "month" | "ytd" | "all";

// Fixed anchor date for dashboard time filters
// This ensures consistent data windows across all dashboards
const ANCHOR_DATE = "2025-05-05";

/**
 * Get date range based on time filter (using fixed anchor date)
 * All windows are inclusive on both ends
 */
export function getDateRange(filter: TimeFilter): { startDate: string; endDate: string } | null {
  const endDate = ANCHOR_DATE; // Fixed end date: 2025-05-05

  switch (filter) {
    case "day": {
      // Today only: 2025-05-05
      return { startDate: ANCHOR_DATE, endDate };
    }
    case "7d": {
      // Last 7 days: 2025-04-29 through 2025-05-05 (inclusive)
      return { startDate: "2025-04-29", endDate };
    }
    case "month": {
      // Last month: 2025-04-05 through 2025-05-05 (inclusive)
      return { startDate: "2025-04-05", endDate };
    }
    case "ytd": {
      // Year to date: 2025-01-10 through 2025-05-05 (inclusive)
      // Uses 2025-01-10 as start or earliest available date after that
      return { startDate: "2025-01-10", endDate };
    }
    case "all":
    default:
      return null;
  }
}

/**
 * Filter data by time filter preset
 */
export function filterByTimeFilter<T extends { date: string }>(
  data: T[],
  filter: TimeFilter
): T[] {
  const range = getDateRange(filter);
  if (!range) return data;
  return filterByDateRange(data, range.startDate, range.endDate);
}

/**
 * Get time filter label (with date info for clarity)
 */
export function getTimeFilterLabel(filter: TimeFilter): string {
  switch (filter) {
    case "day": return "Today (May 5, 2025)";
    case "7d": return "Last 7 Days (Apr 29 - May 5)";
    case "month": return "Last Month (Apr 5 - May 5)";
    case "ytd": return "YTD (Jan 10 - May 5)";
    case "all": return "All Time";
  }
}

/**
 * Export anchor date for UI display
 */
export const DASHBOARD_ANCHOR_DATE = ANCHOR_DATE;

/**
 * Check if filtered data has records
 */
export function hasDataForFilter<T extends { date: string }>(
  data: T[],
  filter: TimeFilter
): boolean {
  const filtered = filterByTimeFilter(data, filter);
  return filtered.length > 0;
}

/**
 * Get data count for filter (useful for empty state messages)
 */
export function getDataCountForFilter<T extends { date: string }>(
  data: T[],
  filter: TimeFilter
): number {
  return filterByTimeFilter(data, filter).length;
}

// ─────────────────────────────────────────────────────────────────────────────
// Types for Lab Analysis Data (107 D/E/F.json)
// ─────────────────────────────────────────────────────────────────────────────
export interface CuveAttaque {
  "%P2O5 TOT bouillie": number;
  "%P2O5  SE bouillie": number;
  "%Acide libre bouillie": number;
  "Densité bouillie": number;
}

export interface SortieGranulateur {
  "%P2O5 SE granu": number;
  "%P2O5  SE+SC gran": number;
  "%Acide libre granul": number;
  "%H2O tq granu": number;
  "%P2O5 total granu": number;
}

export interface Determination {
  "%P2O5  TOT PF": number;
  "%P2O5 SE PF "?: number;  // Line D has trailing space
  "%P2O5 SE PF"?: number;   // Line E/F have no trailing space
  "%P2O5  SE+SC PF": number;
  "%H2O Tq PF": number;
  "% AL à l'acetone PF": number;
  "% AL  à l'eau PF": number;
}

// Helper to get P2O5 SE PF value from either field name
export function getP2O5SEPF(det: Determination): number {
  return det["%P2O5 SE PF "] ?? det["%P2O5 SE PF"] ?? 0;
}

export interface Granulometrie {
  "˃2,5mm": number;
  "˃1mm": number;
  "˃2mm": number;
  "˃4mm": number;
}

export interface ProduitFiniTSP {
  Determination: Determination;
  Granulométrie: Granulometrie;
}

export interface TSP {
  "Cuve D'attaque (bouillie)": CuveAttaque;
  "Sortie granulateur": SortieGranulateur;
}

export interface LabEntry {
  date: string;
  poste: string;
  heure: string;
  TSP: TSP;
  "PRODUIT FINI TSP": ProduitFiniTSP;
}

// ─────────────────────────────────────────────────────────────────────────────
// Types for PI Sensor Data (LD/LE/LF_PI.json)
// ─────────────────────────────────────────────────────────────────────────────
export interface PIEntry {
  date: string;
  poste: string;
  hour: string;
  ACP_FLOW: number;
  PHOSPHATE_FLOW: number;
  REACTION_TANK_TEMPERATURE: number;
  PASSAGE_TANK_TEMPERATURE: number;
  SLURRY_MFLOW: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Data extraction with normalization
// ─────────────────────────────────────────────────────────────────────────────

// Lab data is nested under line key: { "107 D": [...] }
export const lab107D: LabEntry[] = (D as any)["107 D"] || [];
export const lab107E: LabEntry[] = (E as any)["107 E"] || [];
export const lab107F: LabEntry[] = (F as any)["107 F"] || [];

// PI data normalization - field names include line suffix (LD, LE, LF)
function normalizePiData(data: any[], suffix: string): PIEntry[] {
  return data.map((entry) => ({
    date: entry.date,
    poste: entry.poste,
    hour: entry.hour,
    ACP_FLOW: entry[`ACP_FLOW_L${suffix}`] ?? 0,
    PHOSPHATE_FLOW: entry[`PHOSPHATE_FLOW_L${suffix}`] ?? 0,
    REACTION_TANK_TEMPERATURE: entry[`REACTION_TANK_TEMPERATURE_L${suffix}`] ?? 0,
    PASSAGE_TANK_TEMPERATURE: entry[`PASSAGE_TANK_TEMPERATURE_L${suffix}`] ?? 0,
    SLURRY_MFLOW: entry[`SLURRY_MFLOW_L${suffix}`] ?? 0,
  }));
}

export const piLD: PIEntry[] = normalizePiData(LD as any[], "D");
export const piLE: PIEntry[] = normalizePiData(LE as any[], "E");
export const piLF: PIEntry[] = normalizePiData(LF as any[], "F");

// ─────────────────────────────────────────────────────────────────────────────
// Getter functions by line
// ─────────────────────────────────────────────────────────────────────────────
export type LineName = "D" | "E" | "F";

export function getLineLab(line: LineName): LabEntry[] {
  switch (line) {
    case "D": return lab107D;
    case "E": return lab107E;
    case "F": return lab107F;
  }
}

export function getLinePi(line: LineName): PIEntry[] {
  switch (line) {
    case "D": return piLD;
    case "E": return piLE;
    case "F": return piLF;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PI Data Operational Filter
// Filter out non-operational periods (plant shutdown/idle)
// Operational = temperature > 80°C (cold temps indicate shutdown)
// ─────────────────────────────────────────────────────────────────────────────
const OPERATIONAL_TEMP_THRESHOLD = 80; // °C - below this is considered shutdown

export function filterOperationalPi(pi: PIEntry[]): PIEntry[] {
  return pi.filter((p) => p.REACTION_TANK_TEMPERATURE >= OPERATIONAL_TEMP_THRESHOLD);
}

export function isOperational(entry: PIEntry): boolean {
  return entry.REACTION_TANK_TEMPERATURE >= OPERATIONAL_TEMP_THRESHOLD;
}

// ─────────────────────────────────────────────────────────────────────────────
// Utility functions for statistics
// ─────────────────────────────────────────────────────────────────────────────
export function calcAvg(values: number[]): number | null {
  const valid = values.filter((v) => v != null && !isNaN(v));
  if (!valid.length) return null;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100;
}

// Calculate average excluding zero values (for operational data)
export function calcAvgNonZero(values: number[]): number | null {
  const valid = values.filter((v) => v != null && !isNaN(v) && v > 0);
  if (!valid.length) return null;
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100;
}

export function calcMin(values: number[]): number | null {
  const valid = values.filter((v) => v != null && !isNaN(v));
  if (!valid.length) return null;
  return Math.round(Math.min(...valid) * 100) / 100;
}

export function calcMax(values: number[]): number | null {
  const valid = values.filter((v) => v != null && !isNaN(v));
  if (!valid.length) return null;
  return Math.round(Math.max(...valid) * 100) / 100;
}

export function calcSum(values: number[]): number {
  return Math.round(values.filter((v) => v != null && !isNaN(v)).reduce((a, b) => a + b, 0) * 100) / 100;
}

// ─────────────────────────────────────────────────────────────────────────────
// Get unique dates from data
// ─────────────────────────────────────────────────────────────────────────────
export function getUniqueDates(lab: LabEntry[], pi: PIEntry[]): string[] {
  const dates = new Set<string>();
  lab.forEach((e) => dates.add(e.date));
  pi.forEach((e) => dates.add(e.date));
  return Array.from(dates).sort();
}

// ─────────────────────────────────────────────────────────────────────────────
// Filter data by date range
// ─────────────────────────────────────────────────────────────────────────────
export function filterByDateRange<T extends { date: string }>(
  data: T[],
  startDate?: string,
  endDate?: string
): T[] {
  return data.filter((entry) => {
    if (startDate && entry.date < startDate) return false;
    if (endDate && entry.date > endDate) return false;
    return true;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Aggregate data by date for charts
// ─────────────────────────────────────────────────────────────────────────────
export interface DailyAggregate {
  date: string;
  avgAcpFlow: number;
  avgPhosphateFlow: number;
  avgReactionTemp: number;
  avgPassageTemp: number;
  avgSlurryFlow: number;
  avgP2O5Tot: number;
  avgP2O5SE: number;
  avgFreeAcid: number;
  avgDensity: number;
  avgP2O5Granu: number;
  avgH2OGranu: number;
  avgP2O5PF: number;
  avgH2OPF: number;
}

export function aggregateByDate(lab: LabEntry[], pi: PIEntry[]): DailyAggregate[] {
  const dates = getUniqueDates(lab, pi);
  
  return dates.map((date) => {
    const dayLab = lab.filter((e) => e.date === date);
    const dayPi = pi.filter((e) => e.date === date);
    // Filter to operational periods only for PI data
    const dayPiOperational = filterOperationalPi(dayPi);
    
    return {
      date,
      avgAcpFlow: calcAvg(dayPiOperational.map((p) => p.ACP_FLOW)) ?? 0,
      avgPhosphateFlow: calcAvg(dayPiOperational.map((p) => p.PHOSPHATE_FLOW)) ?? 0,
      avgReactionTemp: calcAvg(dayPiOperational.map((p) => p.REACTION_TANK_TEMPERATURE)) ?? 0,
      avgPassageTemp: calcAvg(dayPiOperational.map((p) => p.PASSAGE_TANK_TEMPERATURE)) ?? 0,
      avgSlurryFlow: calcAvg(dayPiOperational.map((p) => p.SLURRY_MFLOW)) ?? 0,
      avgP2O5Tot: calcAvg(dayLab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5 TOT bouillie"])) ?? 0,
      avgP2O5SE: calcAvg(dayLab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5  SE bouillie"])) ?? 0,
      avgFreeAcid: calcAvg(dayLab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%Acide libre bouillie"])) ?? 0,
      avgDensity: calcAvg(dayLab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["Densité bouillie"])) ?? 0,
      avgP2O5Granu: calcAvg(dayLab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 total granu"])) ?? 0,
      avgH2OGranu: calcAvg(dayLab.map((l) => l.TSP["Sortie granulateur"]["%H2O tq granu"])) ?? 0,
      avgP2O5PF: calcAvg(dayLab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  TOT PF"])) ?? 0,
      avgH2OPF: calcAvg(dayLab.map((l) => l["PRODUIT FINI TSP"].Determination["%H2O Tq PF"])) ?? 0,
    };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Get latest granulometry data
// ─────────────────────────────────────────────────────────────────────────────
export interface GranulometryData {
  category: string;
  value: number;
  target: TargetRange;
  status: TargetStatus;
}

export function getLatestGranulometry(lab: LabEntry[]): GranulometryData[] {
  if (!lab.length) return [];
  const latest = lab[lab.length - 1];
  const g = latest["PRODUIT FINI TSP"].Granulométrie;
  
  const gt4mm = g["˃4mm"];
  const gt2_5mm = g["˃2,5mm"];
  const gt2mm = g["˃2mm"];
  const gt1mm = g["˃1mm"];
  
  return [
    { 
      category: ">4mm", 
      value: gt4mm,
      target: GRANULOMETRY_TARGETS.gt4mm,
      status: checkTargetStatus(gt4mm, GRANULOMETRY_TARGETS.gt4mm),
    },
    { 
      category: ">2.5mm", 
      value: gt2_5mm,
      target: GRANULOMETRY_TARGETS.gt2_5mm,
      status: checkTargetStatus(gt2_5mm, GRANULOMETRY_TARGETS.gt2_5mm),
    },
    { 
      category: ">2mm", 
      value: gt2mm,
      target: GRANULOMETRY_TARGETS.gt2mm,
      status: checkTargetStatus(gt2mm, GRANULOMETRY_TARGETS.gt2mm),
    },
    { 
      category: ">1mm", 
      value: gt1mm,
      target: GRANULOMETRY_TARGETS.gt1mm,
      status: checkTargetStatus(gt1mm, GRANULOMETRY_TARGETS.gt1mm),
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Get average granulometry data for a period
// ─────────────────────────────────────────────────────────────────────────────
export function getAverageGranulometry(lab: LabEntry[]): GranulometryData[] {
  if (!lab.length) return [];
  
  const avgGt4mm = calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Granulométrie["˃4mm"]));
  const avgGt2_5mm = calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Granulométrie["˃2,5mm"]));
  const avgGt2mm = calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Granulométrie["˃2mm"]));
  const avgGt1mm = calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Granulométrie["˃1mm"]));
  
  return [
    { 
      category: ">4mm", 
      value: avgGt4mm ?? 0,
      target: GRANULOMETRY_TARGETS.gt4mm,
      status: checkTargetStatus(avgGt4mm, GRANULOMETRY_TARGETS.gt4mm),
    },
    { 
      category: ">2.5mm", 
      value: avgGt2_5mm ?? 0,
      target: GRANULOMETRY_TARGETS.gt2_5mm,
      status: checkTargetStatus(avgGt2_5mm, GRANULOMETRY_TARGETS.gt2_5mm),
    },
    { 
      category: ">2mm", 
      value: avgGt2mm ?? 0,
      target: GRANULOMETRY_TARGETS.gt2mm,
      status: checkTargetStatus(avgGt2mm, GRANULOMETRY_TARGETS.gt2mm),
    },
    { 
      category: ">1mm", 
      value: avgGt1mm ?? 0,
      target: GRANULOMETRY_TARGETS.gt1mm,
      status: checkTargetStatus(avgGt1mm, GRANULOMETRY_TARGETS.gt1mm),
    },
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// Get summary statistics for KPI cards
// ─────────────────────────────────────────────────────────────────────────────
export interface LineSummary {
  totalAcpFlow: number;
  totalPhosphateFlow: number;
  avgReactionTemp: number | null;
  avgPassageTemp: number | null;
  avgP2O5Bouillie: number | null;
  avgP2O5SEBouillie: number | null;
  avgFreeAcid: number | null;
  avgDensity: number | null;
  avgP2O5Granu: number | null;
  avgP2O5SEGranu: number | null;
  avgP2O5SESCGranu: number | null;
  avgFreeAcidGranu: number | null;
  avgH2OGranu: number | null;
  avgP2O5PF: number | null;
  avgP2O5SEPF: number | null;
  avgP2O5SESCPF: number | null;
  avgH2OPF: number | null;
  avgALAcetone: number | null;
  avgALEau: number | null;
  latestGranulometry: GranulometryData[];
  avgGranulometry: GranulometryData[];
  recordCount: number;
}

export function getLineSummary(lab: LabEntry[], pi: PIEntry[]): LineSummary {
  // Filter to operational periods only for PI data (temp >= 80°C)
  const piOperational = filterOperationalPi(pi);
  
  return {
    totalAcpFlow: calcSum(piOperational.map((p) => p.ACP_FLOW)),
    totalPhosphateFlow: calcSum(piOperational.map((p) => p.PHOSPHATE_FLOW)),
    avgReactionTemp: calcAvg(piOperational.map((p) => p.REACTION_TANK_TEMPERATURE)),
    avgPassageTemp: calcAvg(piOperational.map((p) => p.PASSAGE_TANK_TEMPERATURE)),
    avgP2O5Bouillie: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5 TOT bouillie"])),
    avgP2O5SEBouillie: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5  SE bouillie"])),
    avgFreeAcid: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%Acide libre bouillie"])),
    avgDensity: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["Densité bouillie"])),
    avgP2O5Granu: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 total granu"])),
    avgP2O5SEGranu: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 SE granu"])),
    avgP2O5SESCGranu: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5  SE+SC gran"])),
    avgFreeAcidGranu: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%Acide libre granul"])),
    avgH2OGranu: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%H2O tq granu"])),
    avgP2O5PF: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  TOT PF"])),
    avgP2O5SEPF: calcAvg(lab.map((l) => getP2O5SEPF(l["PRODUIT FINI TSP"].Determination))),
    avgP2O5SESCPF: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  SE+SC PF"])),
    avgH2OPF: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%H2O Tq PF"])),
    avgALAcetone: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["% AL à l'acetone PF"])),
    avgALEau: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["% AL  à l'eau PF"])),
    latestGranulometry: getLatestGranulometry(lab),
    avgGranulometry: getAverageGranulometry(lab),
    recordCount: Math.max(lab.length, piOperational.length),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper function to format target range as string
// ─────────────────────────────────────────────────────────────────────────────
export function formatTargetRange(target: TargetRange): string {
  const { min, max, target: targetValue, unit } = target;
  const u = unit || "";
  
  if (targetValue !== undefined) return `${targetValue}${u}`;
  if (min !== undefined && max !== undefined) return `${min}-${max}${u}`;
  if (max !== undefined) return `<${max}${u}`;
  if (min !== undefined) return `>${min}${u}`;
  return "N/A";
}

// ─────────────────────────────────────────────────────────────────────────────
// Get filtered data for a line
// ─────────────────────────────────────────────────────────────────────────────
export function getFilteredLineData(
  line: LineName,
  filter: TimeFilter
): { lab: LabEntry[]; pi: PIEntry[] } {
  const lab = filterByTimeFilter(getLineLab(line), filter);
  const pi = filterByTimeFilter(getLinePi(line), filter);
  return { lab, pi };
}
