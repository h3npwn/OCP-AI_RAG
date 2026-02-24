import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatTargetRange, type TargetRange, type TargetStatus } from "@/lib/kpi/tsp-data";
import { StatusIcon } from "./shared-components";

interface GranulometryProgressProps {
  category: string;
  value: number;
  target: TargetRange;
  status: TargetStatus;
}

export function GranulometryProgress({ category, value, target, status }: GranulometryProgressProps) {
  const progressClass = status === "critical" ? "[&>*]:bg-red-500" : 
                        status === "warning" ? "[&>*]:bg-yellow-500" : 
                        "[&>*]:bg-green-500";

  const badgeVariant = status === "good" ? "default" : 
                       status === "warning" ? "secondary" : "destructive";

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="font-medium">{category}</span>
          <StatusIcon status={status} />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">{value.toFixed(2)}%</span>
          <Badge variant={badgeVariant} className="text-xs">
            {formatTargetRange(target)}
          </Badge>
        </div>
      </div>
      <Progress value={value} className={`h-2 ${progressClass}`} />
    </div>
  );
}
