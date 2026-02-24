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
  BarChart,
  Bar,
  Legend,
  ReferenceLine,
} from "recharts";
import { Waves, Droplets, Thermometer } from "lucide-react";
import { formatTargetRange, PI_TARGETS } from "@/lib/kpi/tsp-data";
import { flowChartConfig, tempChartConfig } from "../chart-configs";
import { SectionHeader } from "../shared-components";
import { StatCard } from "../stat-card";

interface PiKpis {
  avgAcpFlow: number | null;
  avgPhosphateFlow: number | null;
  avgReactionTemp: number | null;
  avgPassageTemp: number | null;
  avgSlurryFlow: number | null;
  minReactionTemp: number | null;
  maxReactionTemp: number | null;
}

interface FlowDataItem {
  time: string;
  acpFlow: number | null;
  phosphateFlow: number | null;
  slurryFlow: number | null;
}

interface TempDataItem {
  time: string;
  reactionTemp: number | null;
  passageTemp: number | null;
}

interface DailyDataItem {
  date: string;
  avgAcpFlow: number | null;
  avgPhosphateFlow: number | null;
  avgSlurryFlow: number | null;
}

interface SensorsTabProps {
  piKpis: PiKpis;
  hourlyFlowData: FlowDataItem[];
  hourlyTempData: TempDataItem[];
  dailyData: DailyDataItem[];
  timeFilter: string;
}

export function SensorsTab({
  piKpis,
  hourlyFlowData,
  hourlyTempData,
  dailyData,
  timeFilter,
}: SensorsTabProps) {
  const barChartData = timeFilter === "day"
    ? hourlyFlowData.map((d) => ({
        date: d.time,
        acpFlow: d.acpFlow,
        phosphateFlow: d.phosphateFlow,
        slurryFlow: d.slurryFlow,
      }))
    : dailyData.map((d) => ({
        date: d.date.slice(5),
        acpFlow: d.avgAcpFlow,
        phosphateFlow: d.avgPhosphateFlow,
        slurryFlow: d.avgSlurryFlow,
      }));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="PI Sensors Data"
        description="Hourly flow and temperature readings from process instruments"
        icon={<Waves className="h-5 w-5" />}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Avg ACP Flow" value={piKpis.avgAcpFlow} unit="t/h" icon={<Droplets className="h-4 w-4" />} />
        <StatCard title="Avg Phosphate Flow" value={piKpis.avgPhosphateFlow} unit="t/h" icon={<Droplets className="h-4 w-4" />} />
        <StatCard title="Avg Slurry Flow" value={piKpis.avgSlurryFlow} unit="t/h" icon={<Waves className="h-4 w-4" />} />
        <StatCard title="Avg Reaction Temp" value={piKpis.avgReactionTemp} unit="°C" icon={<Thermometer className="h-4 w-4" />} min={piKpis.minReactionTemp} max={piKpis.maxReactionTemp} showMinMax target={PI_TARGETS.reactionTemp} />
        <StatCard title="Avg Passage Temp" value={piKpis.avgPassageTemp} unit="°C" icon={<Thermometer className="h-4 w-4" />} target={PI_TARGETS.passageTemp} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Flow Rates {timeFilter === "day" ? "(24h Hourly)" : "(Last 48 Operational Hours)"}</CardTitle>
            <CardDescription>ACP, Phosphate, and Slurry flow trends</CardDescription>
          </CardHeader>
          <CardContent>
            {hourlyFlowData.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">No data available for this period</div>
            ) : (
              <ChartContainer key={`flow-${timeFilter}`} config={flowChartConfig} className="h-[300px] w-full">
                <LineChart data={hourlyFlowData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" fontSize={10} angle={-45} textAnchor="end" height={60} />
                  <YAxis fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="acpFlow" name="ACP Flow" stroke="var(--color-acpFlow)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="phosphateFlow" name="Phosphate Flow" stroke="var(--color-phosphateFlow)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="slurryFlow" name="Slurry Flow" stroke="var(--color-slurryFlow)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Temperature Monitoring {timeFilter === "day" ? "(24h Hourly)" : "(Last 48 Operational Hours)"}</CardTitle>
            <CardDescription>Target: {formatTargetRange(PI_TARGETS.reactionTemp)}</CardDescription>
          </CardHeader>
          <CardContent>
            {hourlyTempData.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">No data available for this period</div>
            ) : (
              <ChartContainer key={`temp-${timeFilter}`} config={tempChartConfig} className="h-[300px] w-full">
                <AreaChart data={hourlyTempData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" fontSize={10} angle={-45} textAnchor="end" height={60} />
                  <YAxis domain={[100, 115]} fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <ReferenceLine y={PI_TARGETS.reactionTemp.min} stroke="var(--chart-4)" strokeDasharray="5 5" />
                  <ReferenceLine y={PI_TARGETS.reactionTemp.max} stroke="var(--chart-4)" strokeDasharray="5 5" />
                  <Area type="monotone" dataKey="reactionTemp" name="Reaction Tank" stroke="var(--color-reactionTemp)" fill="var(--color-reactionTemp)" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="passageTemp" name="Passage Tank" stroke="var(--color-passageTemp)" fill="var(--color-passageTemp)" fillOpacity={0.4} />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{timeFilter === "day" ? "Hourly" : "Daily"} Flow Summary</CardTitle>
          <CardDescription>{timeFilter === "day" ? "Hourly" : "Daily average"} flow rates</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer key={`flow-summary-${timeFilter}`} config={flowChartConfig} className="h-[300px] w-full">
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis fontSize={12} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar dataKey="acpFlow" name="ACP Flow" fill="var(--color-acpFlow)" radius={2} />
              <Bar dataKey="phosphateFlow" name="Phosphate Flow" fill="var(--color-phosphateFlow)" radius={2} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
