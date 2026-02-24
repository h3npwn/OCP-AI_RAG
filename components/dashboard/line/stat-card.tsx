import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  checkTargetStatus,
  formatTargetRange,
  type TargetRange,
} from "@/lib/kpi/tsp-data";
import { StatusIcon } from "./shared-components";

interface StatCardProps {
  title: string;
  value: number | string | null;
  unit?: string;
  description?: string;
  icon?: React.ReactNode;
  min?: number | null;
  max?: number | null;
  showMinMax?: boolean;
  target?: TargetRange;
}

export function StatCard({
  title,
  value,
  unit,
  description,
  icon,
  min,
  max,
  showMinMax = false,
  target,
}: StatCardProps) {
  const displayValue = value === null || value === undefined ? "N/A" : 
    typeof value === "number" ? value.toFixed(2) : value;
  const numValue = typeof value === "number" ? value : null;
  const status = target ? checkTargetStatus(numValue, target) : "unknown";

  const cardClass = status === "critical" ? "border-red-500/50 bg-red-500/5" : 
                    status === "warning" ? "border-yellow-500/50 bg-yellow-500/5" : 
                    status === "good" ? "border-green-500/50 bg-green-500/5" : "";

  const badgeVariant = status === "good" ? "default" : 
                       status === "warning" ? "secondary" : 
                       status === "critical" ? "destructive" : "outline";

  return (
    <Card className={cardClass}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="flex items-center gap-2">
          {target && <StatusIcon status={status} />}
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {displayValue}
          {unit && <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>}
        </div>
        {target && (
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={badgeVariant} className="text-xs">
              Target: {formatTargetRange(target)}
            </Badge>
          </div>
        )}
        {showMinMax && min !== null && max !== null && (
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <ArrowDownRight className="h-3 w-3 text-blue-500" />
              Min: {min?.toFixed(2)}
            </span>
            <span className="flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3 text-red-500" />
              Max: {max?.toFixed(2)}
            </span>
          </div>
        )}
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}
