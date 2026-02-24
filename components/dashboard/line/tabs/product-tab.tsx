"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  BarChart,
  Bar,
  Legend,
  Cell,
  ReferenceLine,
} from "recharts";
import { Factory, Beaker, Droplets, Activity } from "lucide-react";
import { formatTargetRange, PRODUIT_FINI_TARGETS } from "@/lib/kpi/tsp-data";
import { qualityChartConfig, granulometryChartConfig } from "../chart-configs";
import { SectionHeader } from "../shared-components";
import { StatCard } from "../stat-card";
import { GranulometryProgress } from "../granulometry-progress";

interface PfKpis {
  avgP2O5Tot: number | null;
  avgP2O5SE: number | null;
  avgP2O5SESC: number | null;
  avgH2O: number | null;
  avgALAcetone: number | null;
  avgALEau: number | null;
  minP2O5Tot: number | null;
  maxP2O5Tot: number | null;
  minH2O: number | null;
  maxH2O: number | null;
}

interface GranulometryItem {
  category: string;
  value: number;
  target: { min?: number; max?: number };
  status: "good" | "warning" | "critical" | "unknown";
}

interface ProductTabProps {
  pfKpis: PfKpis;
  pfTrendData: Array<{ date: string; p2o5: number; h2o: number }>;
  latestGranulometry: GranulometryItem[];
  granulometryData: GranulometryItem[];
  timeFilter: string;
}

export function ProductTab({
  pfKpis,
  pfTrendData,
  latestGranulometry,
  granulometryData,
  timeFilter,
}: ProductTabProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Produit Fini TSP"
        description="Final product quality - Chemical analysis and granulometry"
        icon={<Factory className="h-5 w-5" />}
      />

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard title="%P₂O₅ TOT PF" value={pfKpis.avgP2O5Tot} unit="%" icon={<Beaker className="h-4 w-4" />} min={pfKpis.minP2O5Tot} max={pfKpis.maxP2O5Tot} showMinMax target={PRODUIT_FINI_TARGETS.p2o5Tot} />
        <StatCard title="%P₂O₅ SE PF" value={pfKpis.avgP2O5SE} unit="%" icon={<Beaker className="h-4 w-4" />} target={PRODUIT_FINI_TARGETS.p2o5SE} />
        <StatCard title="%P₂O₅ SE+SC PF" value={pfKpis.avgP2O5SESC} unit="%" icon={<Beaker className="h-4 w-4" />} target={PRODUIT_FINI_TARGETS.p2o5SESC} />
        <StatCard title="%H₂O Tq PF" value={pfKpis.avgH2O} unit="%" icon={<Droplets className="h-4 w-4" />} min={pfKpis.minH2O} max={pfKpis.maxH2O} showMinMax target={PRODUIT_FINI_TARGETS.h2o} />
        <StatCard title="%AL Acétone PF" value={pfKpis.avgALAcetone} unit="%" icon={<Activity className="h-4 w-4" />} target={PRODUIT_FINI_TARGETS.alAcetone} />
        <StatCard title="%AL Eau PF" value={pfKpis.avgALEau} unit="%" icon={<Activity className="h-4 w-4" />} target={PRODUIT_FINI_TARGETS.alEau} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Product Quality Trends {timeFilter === "day" ? "(Hourly)" : ""}</CardTitle>
                <CardDescription>P₂O₅ and moisture • Target: {formatTargetRange(PRODUIT_FINI_TARGETS.p2o5Tot)}</CardDescription>
              </div>
              <Badge variant="outline">Primary KPI</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer key={`pf-${timeFilter}`} config={qualityChartConfig} className="h-[300px] w-full">
              <LineChart data={pfTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis yAxisId="left" domain={[44, 50]} fontSize={12} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 5]} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <ReferenceLine yAxisId="left" y={PRODUIT_FINI_TARGETS.p2o5Tot.min} stroke="var(--chart-4)" strokeDasharray="5 5" />
                <ReferenceLine yAxisId="left" y={PRODUIT_FINI_TARGETS.p2o5Tot.max} stroke="var(--chart-4)" strokeDasharray="5 5" />
                <Line yAxisId="left" type="monotone" dataKey="p2o5" name="%P2O5 TOT" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="h2o" name="%H2O" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Granulometry Distribution</CardTitle>
            <CardDescription>Particle size distribution with targets</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={granulometryChartConfig} className="h-[300px] w-full">
              <BarChart data={latestGranulometry} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 100]} fontSize={12} />
                <YAxis type="category" dataKey="category" width={60} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" name="%" radius={4}>
                  {latestGranulometry.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.status === "good" ? "var(--chart-4)" : entry.status === "warning" ? "var(--chart-8)" : "var(--chart-7)"} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Granulometry Quality Check</CardTitle>
          <CardDescription>Average particle size vs. targets</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {granulometryData.map((item) => (
            <GranulometryProgress key={item.category} category={item.category} value={item.value} target={item.target} status={item.status} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
