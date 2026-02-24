"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import { CircleDot, Beaker, Activity, Droplets } from "lucide-react";
import { formatTargetRange, SORTIE_GRANU_TARGETS } from "@/lib/kpi/tsp-data";
import { qualityChartConfig } from "../chart-configs";
import { SectionHeader } from "../shared-components";
import { StatCard } from "../stat-card";

interface GranuKpis {
  avgP2O5SE: number | null;
  avgP2O5SESC: number | null;
  avgP2O5Tot: number | null;
  avgFreeAcid: number | null;
  avgH2O: number | null;
  minP2O5Tot: number | null;
  maxP2O5Tot: number | null;
}

interface GranulatorTabProps {
  granuKpis: GranuKpis;
  granuTrendData: Array<{ date: string; p2o5: number | null; h2o: number | null }>;
  timeFilter: string;
}

export function GranulatorTab({ granuKpis, granuTrendData, timeFilter }: GranulatorTabProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Sortie Granulateur"
        description="Granulator output quality - P₂O₅, moisture, and acid content"
        icon={<CircleDot className="h-5 w-5" />}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard title="%P₂O₅ SE Granu" value={granuKpis.avgP2O5SE} unit="%" icon={<Beaker className="h-4 w-4" />} target={SORTIE_GRANU_TARGETS.p2o5SE} />
        <StatCard title="%P₂O₅ SE+SC Granu" value={granuKpis.avgP2O5SESC} unit="%" icon={<Beaker className="h-4 w-4" />} target={SORTIE_GRANU_TARGETS.p2o5SESC} />
        <StatCard title="%P₂O₅ Total Granu" value={granuKpis.avgP2O5Tot} unit="%" icon={<Beaker className="h-4 w-4" />} min={granuKpis.minP2O5Tot} max={granuKpis.maxP2O5Tot} showMinMax target={SORTIE_GRANU_TARGETS.p2o5Tot} />
        <StatCard title="%Acide Libre Granu" value={granuKpis.avgFreeAcid} unit="%" icon={<Activity className="h-4 w-4" />} target={SORTIE_GRANU_TARGETS.freeAcid} />
        <StatCard title="%H₂O tq Granu" value={granuKpis.avgH2O} unit="%" icon={<Droplets className="h-4 w-4" />} target={SORTIE_GRANU_TARGETS.h2o} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Granulator Quality Trends {timeFilter === "day" ? "(Hourly)" : ""}</CardTitle>
          <CardDescription>
            P₂O₅ and moisture content • Target P₂O₅: {formatTargetRange(SORTIE_GRANU_TARGETS.p2o5Tot)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer key={`granu-${timeFilter}`} config={qualityChartConfig} className="h-[350px] w-full">
            <LineChart data={granuTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis yAxisId="left" domain={[44, 48]} fontSize={12} />
              <YAxis yAxisId="right" orientation="right" domain={[4, 8]} fontSize={12} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <ReferenceLine yAxisId="left" y={46.46} stroke="var(--chart-4)" strokeDasharray="5 5" label={{ value: "Target", position: "right", fontSize: 10 }} />
              <Line yAxisId="left" type="monotone" dataKey="p2o5" name="%P2O5 Total" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="h2o" name="%H2O" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
