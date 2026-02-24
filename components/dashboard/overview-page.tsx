"use client";

import React, { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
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
  Area,
  AreaChart,
  ReferenceLine,
} from "recharts";
import {
  Beaker,
  Thermometer,
  Droplets,
  Factory,
  Activity,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import {
  getLineLab,
  getLinePi,
  getLineSummary,
  aggregateByDate,
  filterByTimeFilter,
  checkTargetStatus,
  formatTargetRange,
  getTimeFilterLabel,
  PRODUIT_FINI_TARGETS,
  CUVE_ATTAQUE_TARGETS,
  SORTIE_GRANU_TARGETS,
  PI_TARGETS,
  type TimeFilter,
  type TargetStatus,
  type TargetRange,
} from "@/lib/kpi/tsp-data";

// ─────────────────────────────────────────────────────────────────────────────
// Chart configurations
// ─────────────────────────────────────────────────────────────────────────────
const flowChartConfig: ChartConfig = {
  lineD: { label: "Line D", color: "var(--chart-1)" },
  lineE: { label: "Line E", color: "var(--chart-2)" },
  lineF: { label: "Line F", color: "var(--chart-3)" },
};

const tempChartConfig: ChartConfig = {
  lineD: { label: "Line D", color: "var(--chart-1)" },
  lineE: { label: "Line E", color: "var(--chart-2)" },
  lineF: { label: "Line F", color: "var(--chart-3)" },
};

const qualityChartConfig: ChartConfig = {
  lineD: { label: "Line D", color: "var(--chart-1)" },
  lineE: { label: "Line E", color: "var(--chart-2)" },
  lineF: { label: "Line F", color: "var(--chart-3)" },
};

// ─────────────────────────────────────────────────────────────────────────────
// Status Icon Component
// ─────────────────────────────────────────────────────────────────────────────
function StatusIcon({ status }: { status: TargetStatus }) {
  switch (status) {
    case "good":
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case "warning":
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    case "critical":
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Line Comparison Card with Targets
// ─────────────────────────────────────────────────────────────────────────────
interface LineComparisonCardProps {
  title: string;
  unit?: string;
  icon?: React.ReactNode;
  valueD: number | null;
  valueE: number | null;
  valueF: number | null;
  target?: TargetRange;
}

function LineComparisonCard({
  title,
  unit,
  icon,
  valueD,
  valueE,
  valueF,
  target,
}: LineComparisonCardProps) {
  const format = (v: number | null) => (v !== null ? v.toFixed(2) : "N/A");
  const statusD = target ? checkTargetStatus(valueD, target) : "unknown";
  const statusE = target ? checkTargetStatus(valueE, target) : "unknown";
  const statusF = target ? checkTargetStatus(valueF, target) : "unknown";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {target && (
            <CardDescription className="text-xs">
              Target: {formatTargetRange(target)}
            </CardDescription>
          )}
        </div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline">Line D</Badge>
              {target && <StatusIcon status={statusD} />}
            </div>
            <div className="text-lg font-semibold">{format(valueD)}</div>
            {unit && <div className="text-xs text-muted-foreground">{unit}</div>}
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline">Line E</Badge>
              {target && <StatusIcon status={statusE} />}
            </div>
            <div className="text-lg font-semibold">{format(valueE)}</div>
            {unit && <div className="text-xs text-muted-foreground">{unit}</div>}
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Badge variant="outline">Line F</Badge>
              {target && <StatusIcon status={statusF} />}
            </div>
            <div className="text-lg font-semibold">{format(valueF)}</div>
            {unit && <div className="text-xs text-muted-foreground">{unit}</div>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Quality Summary Card
// ─────────────────────────────────────────────────────────────────────────────
interface QualitySummaryProps {
  line: string;
  p2o5Tot: number | null;
  p2o5SE: number | null;
  h2o: number | null;
  alEau: number | null;
}

function QualitySummaryCard({ line, p2o5Tot, p2o5SE, h2o, alEau }: QualitySummaryProps) {
  const p2o5TotStatus = checkTargetStatus(p2o5Tot, PRODUIT_FINI_TARGETS.p2o5Tot);
  const p2o5SEStatus = checkTargetStatus(p2o5SE, PRODUIT_FINI_TARGETS.p2o5SE);
  const h2oStatus = checkTargetStatus(h2o, PRODUIT_FINI_TARGETS.h2o);
  const alEauStatus = checkTargetStatus(alEau, PRODUIT_FINI_TARGETS.alEau);

  const overallGood = [p2o5TotStatus, p2o5SEStatus, h2oStatus, alEauStatus].filter(s => s === "good").length;
  const overallCritical = [p2o5TotStatus, p2o5SEStatus, h2oStatus, alEauStatus].filter(s => s === "critical").length;

  return (
    <Card className={overallCritical > 0 ? "border-red-500/30" : overallGood === 4 ? "border-green-500/30" : ""}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Line {line} Quality</CardTitle>
          <Badge variant={overallCritical > 0 ? "destructive" : overallGood === 4 ? "default" : "secondary"}>
            {overallGood}/4 OK
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">P₂O₅ TOT</span>
          <div className="flex items-center gap-2">
            <span className="font-medium">{p2o5Tot?.toFixed(2) ?? "N/A"}%</span>
            <StatusIcon status={p2o5TotStatus} />
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">P₂O₅ SE</span>
          <div className="flex items-center gap-2">
            <span className="font-medium">{p2o5SE?.toFixed(2) ?? "N/A"}%</span>
            <StatusIcon status={p2o5SEStatus} />
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">H₂O</span>
          <div className="flex items-center gap-2">
            <span className="font-medium">{h2o?.toFixed(2) ?? "N/A"}%</span>
            <StatusIcon status={h2oStatus} />
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">AL Eau</span>
          <div className="flex items-center gap-2">
            <span className="font-medium">{alEau?.toFixed(2) ?? "N/A"}%</span>
            <StatusIcon status={alEauStatus} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Overview Component
// ─────────────────────────────────────────────────────────────────────────────
export function OverviewPage() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");

  // Get raw data for all lines
  const rawLabD = getLineLab("D");
  const rawLabE = getLineLab("E");
  const rawLabF = getLineLab("F");
  const rawPiD = getLinePi("D");
  const rawPiE = getLinePi("E");
  const rawPiF = getLinePi("F");

  // Apply time filter to data
  const labD = useMemo(() => filterByTimeFilter(rawLabD, timeFilter), [rawLabD, timeFilter]);
  const labE = useMemo(() => filterByTimeFilter(rawLabE, timeFilter), [rawLabE, timeFilter]);
  const labF = useMemo(() => filterByTimeFilter(rawLabF, timeFilter), [rawLabF, timeFilter]);
  const piD = useMemo(() => filterByTimeFilter(rawPiD, timeFilter), [rawPiD, timeFilter]);
  const piE = useMemo(() => filterByTimeFilter(rawPiE, timeFilter), [rawPiE, timeFilter]);
  const piF = useMemo(() => filterByTimeFilter(rawPiF, timeFilter), [rawPiF, timeFilter]);

  // Calculate summaries with filtered data
  const summaryD = useMemo(() => getLineSummary(labD, piD), [labD, piD]);
  const summaryE = useMemo(() => getLineSummary(labE, piE), [labE, piE]);
  const summaryF = useMemo(() => getLineSummary(labF, piF), [labF, piF]);

  // Aggregate daily data for charts
  const dailyD = useMemo(() => aggregateByDate(labD, piD), [labD, piD]);
  const dailyE = useMemo(() => aggregateByDate(labE, piE), [labE, piE]);
  const dailyF = useMemo(() => aggregateByDate(labF, piF), [labF, piF]);

  // Combine data for multi-line charts
  const combinedFlowData = useMemo(() => {
    if (timeFilter === "day") {
      // Hourly data for "Today" - use PI data directly
      const allHours = new Set([
        ...piD.map((p) => p.hour),
        ...piE.map((p) => p.hour),
        ...piF.map((p) => p.hour),
      ]);

      return Array.from(allHours)
        .sort()
        .map((hour) => {
          const dData = piD.find((p) => p.hour === hour);
          const eData = piE.find((p) => p.hour === hour);
          const fData = piF.find((p) => p.hour === hour);
          return {
            date: hour,
            lineD: dData?.ACP_FLOW ?? 0,
            lineE: eData?.ACP_FLOW ?? 0,
            lineF: fData?.ACP_FLOW ?? 0,
          };
        });
    }

    // Daily data for other filters
    const allDates = new Set([
      ...dailyD.map((d) => d.date),
      ...dailyE.map((d) => d.date),
      ...dailyF.map((d) => d.date),
    ]);

    return Array.from(allDates)
      .sort()
      .map((date) => {
        const dData = dailyD.find((d) => d.date === date);
        const eData = dailyE.find((d) => d.date === date);
        const fData = dailyF.find((d) => d.date === date);
        return {
          date,
          lineD: dData?.avgAcpFlow ?? 0,
          lineE: eData?.avgAcpFlow ?? 0,
          lineF: fData?.avgAcpFlow ?? 0,
        };
      });
  }, [dailyD, dailyE, dailyF, piD, piE, piF, timeFilter]);

  const combinedTempData = useMemo(() => {
    if (timeFilter === "day") {
      // Hourly data for "Today" - use PI data directly
      const allHours = new Set([
        ...piD.map((p) => p.hour),
        ...piE.map((p) => p.hour),
        ...piF.map((p) => p.hour),
      ]);

      return Array.from(allHours)
        .sort()
        .map((hour) => {
          const dData = piD.find((p) => p.hour === hour);
          const eData = piE.find((p) => p.hour === hour);
          const fData = piF.find((p) => p.hour === hour);
          return {
            date: hour,
            lineD: dData?.REACTION_TANK_TEMPERATURE ?? 0,
            lineE: eData?.REACTION_TANK_TEMPERATURE ?? 0,
            lineF: fData?.REACTION_TANK_TEMPERATURE ?? 0,
          };
        });
    }

    // Daily data for other filters
    const allDates = new Set([
      ...dailyD.map((d) => d.date),
      ...dailyE.map((d) => d.date),
      ...dailyF.map((d) => d.date),
    ]);

    return Array.from(allDates)
      .sort()
      .map((date) => {
        const dData = dailyD.find((d) => d.date === date);
        const eData = dailyE.find((d) => d.date === date);
        const fData = dailyF.find((d) => d.date === date);
        return {
          date,
          lineD: dData?.avgReactionTemp ?? 0,
          lineE: eData?.avgReactionTemp ?? 0,
          lineF: fData?.avgReactionTemp ?? 0,
        };
      });
  }, [dailyD, dailyE, dailyF, piD, piE, piF, timeFilter]);

  const combinedP2O5Data = useMemo(() => {
    if (timeFilter === "day") {
      // Hourly data for "Today" - use lab data directly
      const allHours = new Set([
        ...labD.map((l) => l.heure),
        ...labE.map((l) => l.heure),
        ...labF.map((l) => l.heure),
      ]);

      return Array.from(allHours)
        .sort()
        .map((hour) => {
          const dData = labD.find((l) => l.heure === hour);
          const eData = labE.find((l) => l.heure === hour);
          const fData = labF.find((l) => l.heure === hour);
          return {
            date: hour,
            lineD: dData?.["PRODUIT FINI TSP"]?.Determination?.["%P2O5  TOT PF"] ?? 0,
            lineE: eData?.["PRODUIT FINI TSP"]?.Determination?.["%P2O5  TOT PF"] ?? 0,
            lineF: fData?.["PRODUIT FINI TSP"]?.Determination?.["%P2O5  TOT PF"] ?? 0,
          };
        });
    }

    // Daily data for other filters
    const allDates = new Set([
      ...dailyD.map((d) => d.date),
      ...dailyE.map((d) => d.date),
      ...dailyF.map((d) => d.date),
    ]);

    return Array.from(allDates)
      .sort()
      .map((date) => {
        const dData = dailyD.find((d) => d.date === date);
        const eData = dailyE.find((d) => d.date === date);
        const fData = dailyF.find((d) => d.date === date);
        return {
          date,
          lineD: dData?.avgP2O5PF ?? 0,
          lineE: eData?.avgP2O5PF ?? 0,
          lineF: fData?.avgP2O5PF ?? 0,
        };
      });
  }, [dailyD, dailyE, dailyF, labD, labE, labF, timeFilter]);

  // Total production comparison
  const productionData = useMemo(() => [
    { line: "Line D", acpFlow: summaryD.totalAcpFlow, phosphateFlow: summaryD.totalPhosphateFlow },
    { line: "Line E", acpFlow: summaryE.totalAcpFlow, phosphateFlow: summaryE.totalPhosphateFlow },
    { line: "Line F", acpFlow: summaryF.totalAcpFlow, phosphateFlow: summaryF.totalPhosphateFlow },
  ], [summaryD, summaryE, summaryF]);

  // Record counts
  const totalRecords = summaryD.recordCount + summaryE.recordCount + summaryF.recordCount;

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">TSP Production Overview</h1>
          <p className="text-muted-foreground">
            Compare KPIs across production lines D, E, and F • {totalRecords.toLocaleString()} records
          </p>
        </div>
        <Select value={timeFilter} onValueChange={(v) => setTimeFilter(v as TimeFilter)}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">{getTimeFilterLabel("day")}</SelectItem>
            <SelectItem value="7d">{getTimeFilterLabel("7d")}</SelectItem>
            <SelectItem value="month">{getTimeFilterLabel("month")}</SelectItem>
            <SelectItem value="ytd">{getTimeFilterLabel("ytd")}</SelectItem>
            <SelectItem value="all">{getTimeFilterLabel("all")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Quality Summary Cards - Primary Focus */}
      <div className="grid gap-4 md:grid-cols-3">
        <QualitySummaryCard
          line="D"
          p2o5Tot={summaryD.avgP2O5PF}
          p2o5SE={summaryD.avgP2O5SEPF}
          h2o={summaryD.avgH2OPF}
          alEau={summaryD.avgALEau}
        />
        <QualitySummaryCard
          line="E"
          p2o5Tot={summaryE.avgP2O5PF}
          p2o5SE={summaryE.avgP2O5SEPF}
          h2o={summaryE.avgH2OPF}
          alEau={summaryE.avgALEau}
        />
        <QualitySummaryCard
          line="F"
          p2o5Tot={summaryF.avgP2O5PF}
          p2o5SE={summaryF.avgP2O5SEPF}
          h2o={summaryF.avgH2OPF}
          alEau={summaryF.avgALEau}
        />
      </div>

      {/* Summary KPI Cards with Targets */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <LineComparisonCard
          title="Avg P₂O₅ Total (PF)"
          unit="%"
          icon={<Beaker className="h-4 w-4" />}
          valueD={summaryD.avgP2O5PF}
          valueE={summaryE.avgP2O5PF}
          valueF={summaryF.avgP2O5PF}
          target={PRODUIT_FINI_TARGETS.p2o5Tot}
        />
        <LineComparisonCard
          title="Avg H₂O (PF)"
          unit="%"
          icon={<Droplets className="h-4 w-4" />}
          valueD={summaryD.avgH2OPF}
          valueE={summaryE.avgH2OPF}
          valueF={summaryF.avgH2OPF}
          target={PRODUIT_FINI_TARGETS.h2o}
        />
        <LineComparisonCard
          title="Avg Reaction Temp"
          unit="°C"
          icon={<Thermometer className="h-4 w-4" />}
          valueD={summaryD.avgReactionTemp}
          valueE={summaryE.avgReactionTemp}
          valueF={summaryF.avgReactionTemp}
          target={PI_TARGETS.reactionTemp}
        />
        <LineComparisonCard
          title="Avg Free Acid (Cuve)"
          unit="%"
          icon={<Activity className="h-4 w-4" />}
          valueD={summaryD.avgFreeAcid}
          valueE={summaryE.avgFreeAcid}
          valueF={summaryF.avgFreeAcid}
          target={CUVE_ATTAQUE_TARGETS.freeAcid}
        />
      </div>

      {/* Tabbed Charts Section */}
      <Tabs defaultValue="quality" className="space-y-4">
        <TabsList>
          <TabsTrigger value="quality">
            <Beaker className="h-4 w-4 mr-2" />
            Quality (P₂O₅)
          </TabsTrigger>
          <TabsTrigger value="temperature">
            <Thermometer className="h-4 w-4 mr-2" />
            Temperature
          </TabsTrigger>
          <TabsTrigger value="flows">
            <Droplets className="h-4 w-4 mr-2" />
            Flows
          </TabsTrigger>
          <TabsTrigger value="production">
            <Factory className="h-4 w-4 mr-2" />
            Production
          </TabsTrigger>
        </TabsList>

        {/* Quality Tab - Primary */}
        <TabsContent value="quality" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>P₂O₅ Total (Produit Fini) {timeFilter === "day" ? "(Hourly)" : ""}</CardTitle>
                  <CardDescription>
                    {timeFilter === "day" ? "Hourly" : "Daily average"} P₂O₅ percentage • Target: {formatTargetRange(PRODUIT_FINI_TARGETS.p2o5Tot)}
                  </CardDescription>
                </div>
                <Badge variant="outline">Primary KPI</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer key={`p2o5-${timeFilter}`} config={qualityChartConfig} className="h-[350px] w-full">
                <LineChart data={combinedP2O5Data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(v) => timeFilter === "day" ? v : v.slice(5)} fontSize={12} />
                  <YAxis domain={[44, 50]} fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  {/* Target range band */}
                  <ReferenceLine y={PRODUIT_FINI_TARGETS.p2o5Tot.min} stroke="var(--chart-4)" strokeDasharray="5 5" label={{ value: "Min", position: "right", fontSize: 10 }} />
                  <ReferenceLine y={PRODUIT_FINI_TARGETS.p2o5Tot.max} stroke="var(--chart-4)" strokeDasharray="5 5" label={{ value: "Max", position: "right", fontSize: 10 }} />
                  <Line
                    type="monotone"
                    dataKey="lineD"
                    name="Line D"
                    stroke="var(--color-lineD)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lineE"
                    name="Line E"
                    stroke="var(--color-lineE)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lineF"
                    name="Line F"
                    stroke="var(--color-lineF)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <LineComparisonCard
              title="Avg P₂O₅ SE (PF)"
              unit="%"
              icon={<Beaker className="h-4 w-4" />}
              valueD={summaryD.avgP2O5SEPF}
              valueE={summaryE.avgP2O5SEPF}
              valueF={summaryF.avgP2O5SEPF}
              target={PRODUIT_FINI_TARGETS.p2o5SE}
            />
            <LineComparisonCard
              title="Avg AL Acetone (PF)"
              unit="%"
              icon={<Activity className="h-4 w-4" />}
              valueD={summaryD.avgALAcetone}
              valueE={summaryE.avgALAcetone}
              valueF={summaryF.avgALAcetone}
              target={PRODUIT_FINI_TARGETS.alAcetone}
            />
            <LineComparisonCard
              title="Avg AL Eau (PF)"
              unit="%"
              icon={<Droplets className="h-4 w-4" />}
              valueD={summaryD.avgALEau}
              valueE={summaryE.avgALEau}
              valueF={summaryF.avgALEau}
              target={PRODUIT_FINI_TARGETS.alEau}
            />
            <LineComparisonCard
              title="Avg P₂O₅ Granulateur"
              unit="%"
              icon={<Gauge className="h-4 w-4" />}
              valueD={summaryD.avgP2O5Granu}
              valueE={summaryE.avgP2O5Granu}
              valueF={summaryF.avgP2O5Granu}
              target={SORTIE_GRANU_TARGETS.p2o5Tot}
            />
          </div>
        </TabsContent>

        {/* Temperature Tab */}
        <TabsContent value="temperature" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Reaction Tank Temperature {timeFilter === "day" ? "(Hourly)" : ""}</CardTitle>
                  <CardDescription>
                    {timeFilter === "day" ? "Hourly" : "Daily average"} temperature (°C) • Target: {formatTargetRange(PI_TARGETS.reactionTemp)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer key={`temp-${timeFilter}`} config={tempChartConfig} className="h-[350px] w-full">
                <LineChart data={combinedTempData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(v) => timeFilter === "day" ? v : v.slice(5)} fontSize={12} />
                  <YAxis domain={[100, 115]} fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  {/* Target range band */}
                  <ReferenceLine y={PI_TARGETS.reactionTemp.min} stroke="var(--chart-4)" strokeDasharray="5 5" label={{ value: "Min 105°C", position: "right", fontSize: 10 }} />
                  <ReferenceLine y={PI_TARGETS.reactionTemp.max} stroke="var(--chart-4)" strokeDasharray="5 5" label={{ value: "Max 108°C", position: "right", fontSize: 10 }} />
                  <Line
                    type="monotone"
                    dataKey="lineD"
                    name="Line D"
                    stroke="var(--color-lineD)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lineE"
                    name="Line E"
                    stroke="var(--color-lineE)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lineF"
                    name="Line F"
                    stroke="var(--color-lineF)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <LineComparisonCard
              title="Avg Reaction Temp"
              unit="°C"
              icon={<Thermometer className="h-4 w-4" />}
              valueD={summaryD.avgReactionTemp}
              valueE={summaryE.avgReactionTemp}
              valueF={summaryF.avgReactionTemp}
              target={PI_TARGETS.reactionTemp}
            />
            <LineComparisonCard
              title="Avg Passage Temp"
              unit="°C"
              icon={<Thermometer className="h-4 w-4" />}
              valueD={summaryD.avgPassageTemp}
              valueE={summaryE.avgPassageTemp}
              valueF={summaryF.avgPassageTemp}
              target={PI_TARGETS.passageTemp}
            />
          </div>
        </TabsContent>

        {/* Flows Tab */}
        <TabsContent value="flows" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>ACP Flow Comparison {timeFilter === "day" ? "(Hourly)" : ""}</CardTitle>
                <CardDescription>{timeFilter === "day" ? "Hourly" : "Daily average"} ACP flow (t/h) across all lines</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer key={`flow-${timeFilter}`} config={flowChartConfig} className="h-[300px] w-full">
                  <AreaChart data={combinedFlowData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tickFormatter={(v) => timeFilter === "day" ? v : v.slice(5)} fontSize={12} />
                    <YAxis fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="lineD"
                      name="Line D"
                      stroke="var(--color-lineD)"
                      fill="var(--color-lineD)"
                      fillOpacity={0.3}
                    />
                    <Area
                      type="monotone"
                      dataKey="lineE"
                      name="Line E"
                      stroke="var(--color-lineE)"
                      fill="var(--color-lineE)"
                      fillOpacity={0.3}
                    />
                    <Area
                      type="monotone"
                      dataKey="lineF"
                      name="Line F"
                      stroke="var(--color-lineF)"
                      fill="var(--color-lineF)"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Flow by Line</CardTitle>
                <CardDescription>Cumulative ACP and Phosphate flow</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={flowChartConfig} className="h-[300px] w-full">
                  <BarChart data={productionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="line" fontSize={12} />
                    <YAxis fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Bar dataKey="acpFlow" name="ACP Flow" fill="var(--chart-1)" radius={4} />
                    <Bar dataKey="phosphateFlow" name="Phosphate Flow" fill="var(--chart-2)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <LineComparisonCard
              title="Total ACP Flow"
              unit="t/h"
              icon={<Droplets className="h-4 w-4" />}
              valueD={summaryD.totalAcpFlow}
              valueE={summaryE.totalAcpFlow}
              valueF={summaryF.totalAcpFlow}
            />
            <LineComparisonCard
              title="Total Phosphate Flow"
              unit="t/h"
              icon={<Droplets className="h-4 w-4" />}
              valueD={summaryD.totalPhosphateFlow}
              valueE={summaryE.totalPhosphateFlow}
              valueF={summaryF.totalPhosphateFlow}
            />
          </div>
        </TabsContent>

        {/* Production Tab */}
        <TabsContent value="production" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge>Line D</Badge>
                  Production Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total ACP Flow</span>
                  <span className="font-semibold">{summaryD.totalAcpFlow.toLocaleString()} t/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Phosphate Flow</span>
                  <span className="font-semibold">{summaryD.totalPhosphateFlow.toLocaleString()} t/h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Avg Reaction Temp</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{summaryD.avgReactionTemp?.toFixed(1)} °C</span>
                    <StatusIcon status={checkTargetStatus(summaryD.avgReactionTemp, PI_TARGETS.reactionTemp)} />
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Records</span>
                  <span className="font-semibold">{summaryD.recordCount.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge variant="secondary">Line E</Badge>
                  Production Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total ACP Flow</span>
                  <span className="font-semibold">{summaryE.totalAcpFlow.toLocaleString()} t/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Phosphate Flow</span>
                  <span className="font-semibold">{summaryE.totalPhosphateFlow.toLocaleString()} t/h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Avg Reaction Temp</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{summaryE.avgReactionTemp?.toFixed(1)} °C</span>
                    <StatusIcon status={checkTargetStatus(summaryE.avgReactionTemp, PI_TARGETS.reactionTemp)} />
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Records</span>
                  <span className="font-semibold">{summaryE.recordCount.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Badge variant="outline">Line F</Badge>
                  Production Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total ACP Flow</span>
                  <span className="font-semibold">{summaryF.totalAcpFlow.toLocaleString()} t/h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Phosphate Flow</span>
                  <span className="font-semibold">{summaryF.totalPhosphateFlow.toLocaleString()} t/h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Avg Reaction Temp</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{summaryF.avgReactionTemp?.toFixed(1)} °C</span>
                    <StatusIcon status={checkTargetStatus(summaryF.avgReactionTemp, PI_TARGETS.reactionTemp)} />
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Records</span>
                  <span className="font-semibold">{summaryF.recordCount.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Production Comparison</CardTitle>
              <CardDescription>Total flow metrics by production line</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={flowChartConfig} className="h-[300px] w-full">
                <BarChart data={productionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" fontSize={12} />
                  <YAxis type="category" dataKey="line" fontSize={12} width={60} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="acpFlow" name="ACP Flow (t/h)" fill="var(--chart-1)" radius={4} />
                  <Bar dataKey="phosphateFlow" name="Phosphate Flow (t/h)" fill="var(--chart-2)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default OverviewPage;
