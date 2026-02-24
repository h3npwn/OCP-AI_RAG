"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const LinePage = dynamic(
  () => import("@/components/dashboard/line-page"),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    ),
  }
);

export default function PageF() {
  return <LinePage line="F" />;
}
