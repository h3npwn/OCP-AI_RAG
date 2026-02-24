import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { TargetStatus } from "@/lib/kpi/tsp-data";

export function StatusIcon({ status }: { status: TargetStatus }) {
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

interface SectionHeaderProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export function SectionHeader({ title, description, icon }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
