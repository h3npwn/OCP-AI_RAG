import type { ChartConfig } from "@/components/ui/chart";
import type { TargetRange, TargetStatus } from "@/lib/kpi/tsp-data";

export const flowChartConfig: ChartConfig = {
  acpFlow: { label: "ACP Flow", color: "var(--chart-1)" },
  phosphateFlow: { label: "Phosphate Flow", color: "var(--chart-2)" },
  slurryFlow: { label: "Slurry Flow", color: "var(--chart-3)" },
};

export const tempChartConfig: ChartConfig = {
  reactionTemp: { label: "Reaction Tank", color: "var(--chart-1)" },
  passageTemp: { label: "Passage Tank", color: "var(--chart-2)" },
};

export const qualityChartConfig: ChartConfig = {
  p2o5Tot: { label: "%P2O5 Total", color: "var(--chart-1)" },
  p2o5SE: { label: "%P2O5 SE", color: "var(--chart-2)" },
  freeAcid: { label: "Free Acid", color: "var(--chart-3)" },
};

export const granulometryChartConfig: ChartConfig = {
  value: { label: "Percentage", color: "var(--chart-1)" },
};

// Common types for tabs
export interface GranulometryItem {
  category: string;
  value: number;
  target: TargetRange;
  status: TargetStatus;
}
