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
  AreaChart,
  Area,
  Legend,
  ReferenceLine,
} from "recharts";
import { FlaskConical, Beaker, Activity, Gauge } from "lucide-react";
import { formatTargetRange, CUVE_ATTAQUE_TARGETS, PI_TARGETS } from "@/lib/kpi/tsp-data";
import { qualityChartConfig, tempChartConfig } from "../chart-configs";
import { SectionHeader } from "../shared-components";
import { StatCard } from "../stat-card";

interface CuveKpis {
  avgP2O5Tot: number | null;
  avgP2O5SE: number | null;
  avgFreeAcid: number | null;
  avgDensity: number | null;
  minP2O5Tot: number | null;
  maxP2O5Tot: number | null;
  minFreeAcid: number | null;
  maxFreeAcid: number | null;
}

interface ReactionTabProps {
  cuveKpis: CuveKpis;
  cuveTrendData: Array<{ date: string; p2o5Tot: number | null; p2o5SE: number | null; freeAcid: number | null }>;
  hourlyTempData: Array<{ time: string; reactionTemp: number | null; passageTemp: number | null }>;
  timeFilter: string;
}

export function ReactionTab({ cuveKpis, cuveTrendData, hourlyTempData, timeFilter }: ReactionTabProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Cuve d'attaque (Bouillie)"
        description="Reaction tank slurry analysis - P₂O₅, free acid, and density monitoring"
        icon={<FlaskConical className="h-5 w-5" />}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="%P₂O₅ Total Bouillie" value={cuveKpis.avgP2O5Tot} unit="%" icon={<Beaker className="h-4 w-4" />} min={cuveKpis.minP2O5Tot} max={cuveKpis.maxP2O5Tot} showMinMax target={CUVE_ATTAQUE_TARGETS.p2o5Tot} />
        <StatCard title="%P₂O₅ SE Bouillie" value={cuveKpis.avgP2O5SE} unit="%" icon={<Beaker className="h-4 w-4" />} target={CUVE_ATTAQUE_TARGETS.p2o5SE} />
        <StatCard title="%Acide Libre Bouillie" value={cuveKpis.avgFreeAcid} unit="%" icon={<Activity className="h-4 w-4" />} min={cuveKpis.minFreeAcid} max={cuveKpis.maxFreeAcid} showMinMax target={CUVE_ATTAQUE_TARGETS.freeAcid} />
        <StatCard title="Densité Bouillie" value={cuveKpis.avgDensity} unit="kg/m³" icon={<Gauge className="h-4 w-4" />} target={CUVE_ATTAQUE_TARGETS.density} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>P₂O₅ & Free Acid Trend {timeFilter === "day" ? "(Hourly)" : ""}</CardTitle>
            <CardDescription>
              {timeFilter === "day" ? "Hourly" : "Daily"} values • Target P₂O₅: {formatTargetRange(CUVE_ATTAQUE_TARGETS.p2o5Tot)} | Acid: {formatTargetRange(CUVE_ATTAQUE_TARGETS.freeAcid)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer key={`cuve-${timeFilter}`} config={qualityChartConfig} className="h-[300px] w-full">
              <LineChart data={cuveTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <ReferenceLine y={CUVE_ATTAQUE_TARGETS.p2o5Tot.min} stroke="var(--chart-4)" strokeDasharray="5 5" />
                <ReferenceLine y={CUVE_ATTAQUE_TARGETS.p2o5Tot.max} stroke="var(--chart-4)" strokeDasharray="5 5" />
                <Line type="monotone" dataKey="p2o5Tot" name="%P2O5 Total" stroke="var(--color-p2o5Tot)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="p2o5SE" name="%P2O5 SE" stroke="var(--color-p2o5SE)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="freeAcid" name="Free Acid" stroke="var(--color-freeAcid)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tank Temperatures</CardTitle>
            <CardDescription>Target: {formatTargetRange(PI_TARGETS.reactionTemp)}</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={tempChartConfig} className="h-[300px] w-full">
              <AreaChart data={hourlyTempData.slice(-24)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" fontSize={10} angle={-45} textAnchor="end" height={60} />
                <YAxis domain={[100, 115]} fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <ReferenceLine y={PI_TARGETS.reactionTemp.min} stroke="var(--chart-4)" strokeDasharray="5 5" />
                <ReferenceLine y={PI_TARGETS.reactionTemp.max} stroke="var(--chart-4)" strokeDasharray="5 5" />
                <Area type="monotone" dataKey="reactionTemp" name="Reaction Tank" stroke="var(--color-reactionTemp)" fill="var(--color-reactionTemp)" fillOpacity={0.3} />
                <Area type="monotone" dataKey="passageTemp" name="Passage Tank" stroke="var(--color-passageTemp)" fill="var(--color-passageTemp)" fillOpacity={0.3} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
