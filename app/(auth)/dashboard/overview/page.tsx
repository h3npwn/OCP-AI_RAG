"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const OverviewPage = dynamic(
  () => import("@/components/dashboard/overview-page"),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    ),
  }
);

export default function Overview() {
  return <OverviewPage />;
}
