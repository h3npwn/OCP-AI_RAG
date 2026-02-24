"use client";

import React, { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Factory, FlaskConical, CircleDot, Waves } from "lucide-react";
import {
  getLineLab,
  getLinePi,
  getLineSummary,
  aggregateByDate,
  getLatestGranulometry,
  getAverageGranulometry,
  calcAvg,
  calcMin,
  calcMax,
  filterByTimeFilter,
  filterOperationalPi,
  checkTargetStatus,
  getP2O5SEPF,
  PRODUIT_FINI_TARGETS,
  type LineName,
  type TimeFilter,
} from "@/lib/kpi/tsp-data";
import { LineHeader } from "./line/line-header";
import { QuickStats } from "./line/quick-stats";
import { ProductTab, ReactionTab, GranulatorTab, SensorsTab } from "./line/tabs";

interface LinePageProps {
  line: LineName;
}

export function LinePage({ line }: LinePageProps) {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");

  const rawLab = useMemo(() => getLineLab(line), [line]);
  const rawPi = useMemo(() => getLinePi(line), [line]);

  const lab = useMemo(() => filterByTimeFilter(rawLab, timeFilter), [rawLab, timeFilter]);
  const pi = useMemo(() => filterByTimeFilter(rawPi, timeFilter), [rawPi, timeFilter]);

  const summary = useMemo(() => getLineSummary(lab, pi), [lab, pi]);
  const dailyData = useMemo(() => aggregateByDate(lab, pi), [lab, pi]);

  const granulometryData = useMemo(() => getAverageGranulometry(lab), [lab]);
  const latestGranulometry = useMemo(() => getLatestGranulometry(lab), [lab]);

  const piOperational = useMemo(() => filterOperationalPi(pi), [pi]);

  // Hourly flow data
  const hourlyFlowData = useMemo(() => {
    const dataToUse = timeFilter === "day" ? pi : piOperational.slice(-48);
    return dataToUse.map((entry) => ({
      time: timeFilter === "day" ? entry.hour : `${entry.date.slice(5)} ${entry.hour}`,
      acpFlow: entry.ACP_FLOW,
      phosphateFlow: entry.PHOSPHATE_FLOW,
      slurryFlow: entry.SLURRY_MFLOW,
    }));
  }, [pi, piOperational, timeFilter]);

  // Hourly temperature data
  const hourlyTempData = useMemo(() => {
    const dataToUse = timeFilter === "day" ? pi : piOperational.slice(-48);
    return dataToUse.map((entry) => ({
      time: timeFilter === "day" ? entry.hour : `${entry.date.slice(5)} ${entry.hour}`,
      reactionTemp: entry.REACTION_TANK_TEMPERATURE,
      passageTemp: entry.PASSAGE_TANK_TEMPERATURE,
    }));
  }, [pi, piOperational, timeFilter]);

  // Cuve d'attaque KPIs
  const cuveKpis = useMemo(() => ({
    avgP2O5Tot: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5 TOT bouillie"])),
    avgP2O5SE: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5  SE bouillie"])),
    avgFreeAcid: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%Acide libre bouillie"])),
    avgDensity: calcAvg(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["Densité bouillie"])),
    minP2O5Tot: calcMin(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5 TOT bouillie"])),
    maxP2O5Tot: calcMax(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%P2O5 TOT bouillie"])),
    minFreeAcid: calcMin(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%Acide libre bouillie"])),
    maxFreeAcid: calcMax(lab.map((l) => l.TSP["Cuve D'attaque (bouillie)"]["%Acide libre bouillie"])),
  }), [lab]);

  // Sortie granulateur KPIs
  const granuKpis = useMemo(() => ({
    avgP2O5SE: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 SE granu"])),
    avgP2O5SESC: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5  SE+SC gran"])),
    avgP2O5Tot: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 total granu"])),
    avgFreeAcid: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%Acide libre granul"])),
    avgH2O: calcAvg(lab.map((l) => l.TSP["Sortie granulateur"]["%H2O tq granu"])),
    minP2O5Tot: calcMin(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 total granu"])),
    maxP2O5Tot: calcMax(lab.map((l) => l.TSP["Sortie granulateur"]["%P2O5 total granu"])),
  }), [lab]);

  // Produit fini KPIs
  const pfKpis = useMemo(() => ({
    avgP2O5Tot: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  TOT PF"])),
    avgP2O5SE: calcAvg(lab.map((l) => getP2O5SEPF(l["PRODUIT FINI TSP"].Determination))),
    avgP2O5SESC: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  SE+SC PF"])),
    avgH2O: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%H2O Tq PF"])),
    avgALAcetone: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["% AL à l'acetone PF"])),
    avgALEau: calcAvg(lab.map((l) => l["PRODUIT FINI TSP"].Determination["% AL  à l'eau PF"])),
    minP2O5Tot: calcMin(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  TOT PF"])),
    maxP2O5Tot: calcMax(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%P2O5  TOT PF"])),
    minH2O: calcMin(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%H2O Tq PF"])),
    maxH2O: calcMax(lab.map((l) => l["PRODUIT FINI TSP"].Determination["%H2O Tq PF"])),
  }), [lab]);

  // PI sensor KPIs
  const piKpis = useMemo(() => ({
    avgAcpFlow: calcAvg(piOperational.map((p) => p.ACP_FLOW)),
    avgPhosphateFlow: calcAvg(piOperational.map((p) => p.PHOSPHATE_FLOW)),
    avgReactionTemp: calcAvg(piOperational.map((p) => p.REACTION_TANK_TEMPERATURE)),
    avgPassageTemp: calcAvg(piOperational.map((p) => p.PASSAGE_TANK_TEMPERATURE)),
    avgSlurryFlow: calcAvg(piOperational.map((p) => p.SLURRY_MFLOW)),
    minReactionTemp: calcMin(piOperational.map((p) => p.REACTION_TANK_TEMPERATURE)),
    maxReactionTemp: calcMax(piOperational.map((p) => p.REACTION_TANK_TEMPERATURE)),
  }), [piOperational]);

  // Chart trend data
  const cuveTrendData = useMemo(() => {
    if (timeFilter === "day") {
      return lab.map((l) => ({
        date: l.heure,
        p2o5Tot: l.TSP["Cuve D'attaque (bouillie)"]["%P2O5 TOT bouillie"],
        p2o5SE: l.TSP["Cuve D'attaque (bouillie)"]["%P2O5  SE bouillie"],
        freeAcid: l.TSP["Cuve D'attaque (bouillie)"]["%Acide libre bouillie"],
      }));
    }
    return dailyData.map((d) => ({
      date: d.date.slice(5),
      p2o5Tot: d.avgP2O5Tot,
      p2o5SE: d.avgP2O5SE,
      freeAcid: d.avgFreeAcid,
    }));
  }, [dailyData, lab, timeFilter]);

  const granuTrendData = useMemo(() => {
    if (timeFilter === "day") {
      return lab.map((l) => ({
        date: l.heure,
        p2o5: l.TSP["Sortie granulateur"]["%P2O5 total granu"],
        h2o: l.TSP["Sortie granulateur"]["%H2O tq granu"],
      }));
    }
    return dailyData.map((d) => ({
      date: d.date.slice(5),
      p2o5: d.avgP2O5Granu,
      h2o: d.avgH2OGranu,
    }));
  }, [dailyData, lab, timeFilter]);

  const pfTrendData = useMemo(() => {
    if (timeFilter === "day") {
      return lab.map((l) => ({
        date: l.heure,
        p2o5: l["PRODUIT FINI TSP"]?.Determination?.["%P2O5  TOT PF"] ?? 0,
        h2o: l["PRODUIT FINI TSP"]?.Determination?.["%H2O Tq PF"] ?? 0,
      }));
    }
    return dailyData.map((d) => ({
      date: d.date.slice(5),
      p2o5: d.avgP2O5PF,
      h2o: d.avgH2OPF,
    }));
  }, [dailyData, lab, timeFilter]);

  // Quality status counts
  const qualityStatusCounts = useMemo(() => {
    const statuses = [
      checkTargetStatus(pfKpis.avgP2O5Tot, PRODUIT_FINI_TARGETS.p2o5Tot),
      checkTargetStatus(pfKpis.avgP2O5SE, PRODUIT_FINI_TARGETS.p2o5SE),
      checkTargetStatus(pfKpis.avgH2O, PRODUIT_FINI_TARGETS.h2o),
      checkTargetStatus(pfKpis.avgALAcetone, PRODUIT_FINI_TARGETS.alAcetone),
      checkTargetStatus(pfKpis.avgALEau, PRODUIT_FINI_TARGETS.alEau),
    ];
    return {
      good: statuses.filter((s) => s === "good").length,
      warning: statuses.filter((s) => s === "warning").length,
      critical: statuses.filter((s) => s === "critical").length,
      total: statuses.length,
    };
  }, [pfKpis]);

  return (
    <div className="flex-1 space-y-6 p-6">
      <LineHeader
        line={line}
        recordCount={summary.recordCount}
        qualityStatusCounts={qualityStatusCounts}
        timeFilter={timeFilter}
        onTimeFilterChange={setTimeFilter}
      />

      <QuickStats summary={summary} />

      <Tabs defaultValue="product" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="product" className="gap-2">
            <Factory className="h-4 w-4" /> Produit Fini TSP
          </TabsTrigger>
          <TabsTrigger value="reaction" className="gap-2">
            <FlaskConical className="h-4 w-4" /> Cuve d&apos;attaque
          </TabsTrigger>
          <TabsTrigger value="granulator" className="gap-2">
            <CircleDot className="h-4 w-4" /> Sortie Granulateur
          </TabsTrigger>
          <TabsTrigger value="sensors" className="gap-2">
            <Waves className="h-4 w-4" /> PI Sensors
          </TabsTrigger>
        </TabsList>

        <TabsContent value="product">
          <ProductTab pfKpis={pfKpis} pfTrendData={pfTrendData} latestGranulometry={latestGranulometry} granulometryData={granulometryData} timeFilter={timeFilter} />
        </TabsContent>

        <TabsContent value="reaction">
          <ReactionTab cuveKpis={cuveKpis} cuveTrendData={cuveTrendData} hourlyTempData={hourlyTempData} timeFilter={timeFilter} />
        </TabsContent>

        <TabsContent value="granulator">
          <GranulatorTab granuKpis={granuKpis} granuTrendData={granuTrendData} timeFilter={timeFilter} />
        </TabsContent>

        <TabsContent value="sensors">
          <SensorsTab piKpis={piKpis} hourlyFlowData={hourlyFlowData} hourlyTempData={hourlyTempData} dailyData={dailyData} timeFilter={timeFilter} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default LinePage;
