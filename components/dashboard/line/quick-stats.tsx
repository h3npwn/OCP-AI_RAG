"use client";

import { Beaker, Droplets, Thermometer, Activity, Gauge } from "lucide-react";
import { PRODUIT_FINI_TARGETS, CUVE_ATTAQUE_TARGETS, PI_TARGETS } from "@/lib/kpi/tsp-data";
import { StatCard } from "./stat-card";

interface SummaryStats {
  avgP2O5PF: number | null;
  avgH2OPF: number | null;
  avgReactionTemp: number | null;
  avgFreeAcid: number | null;
  avgDensity: number | null;
}

interface QuickStatsProps {
  summary: SummaryStats;
}

export function QuickStats({ summary }: QuickStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <StatCard
        title="Avg P₂O₅ (PF)"
        value={summary.avgP2O5PF}
        unit="%"
        icon={<Beaker className="h-4 w-4" />}
        target={PRODUIT_FINI_TARGETS.p2o5Tot}
      />
      <StatCard
        title="Avg H₂O (PF)"
        value={summary.avgH2OPF}
        unit="%"
        icon={<Droplets className="h-4 w-4" />}
        target={PRODUIT_FINI_TARGETS.h2o}
      />
      <StatCard
        title="Avg Reaction Temp"
        value={summary.avgReactionTemp}
        unit="°C"
        icon={<Thermometer className="h-4 w-4" />}
        target={PI_TARGETS.reactionTemp}
      />
      <StatCard
        title="Avg Free Acid (Cuve)"
        value={summary.avgFreeAcid}
        unit="%"
        icon={<Activity className="h-4 w-4" />}
        target={CUVE_ATTAQUE_TARGETS.freeAcid}
      />
      <StatCard
        title="Avg Density"
        value={summary.avgDensity}
        unit="kg/m³"
        icon={<Gauge className="h-4 w-4" />}
        target={CUVE_ATTAQUE_TARGETS.density}
      />
    </div>
  );
}
