"use client";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getTimeFilterLabel, type TimeFilter } from "@/lib/kpi/tsp-data";

interface QualityStatusCounts {
  good: number;
  warning: number;
  critical: number;
  total: number;
}

interface LineHeaderProps {
  line: string;
  recordCount: number;
  qualityStatusCounts: QualityStatusCounts;
  timeFilter: TimeFilter;
  onTimeFilterChange: (value: TimeFilter) => void;
}

export function LineHeader({
  line,
  recordCount,
  qualityStatusCounts,
  timeFilter,
  onTimeFilterChange,
}: LineHeaderProps) {
  const qualityBadgeVariant = qualityStatusCounts.critical > 0
    ? "destructive"
    : qualityStatusCounts.good === qualityStatusCounts.total
    ? "default"
    : "secondary";

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Badge variant="outline" className="text-lg px-4 py-2">
          Line {line}
        </Badge>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">TSP Production Line {line}</h1>
          <p className="text-muted-foreground">
            Detailed KPIs and process monitoring • {recordCount.toLocaleString()} records
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Badge variant={qualityBadgeVariant}>
          Quality: {qualityStatusCounts.good}/{qualityStatusCounts.total} OK
        </Badge>
        <Select value={timeFilter} onValueChange={(v) => onTimeFilterChange(v as TimeFilter)}>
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
    </div>
  );
}
