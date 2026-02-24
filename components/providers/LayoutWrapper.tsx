"use client";

import Navbar from "@/components/NavBar";
import { usePathname } from "next/navigation";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const fullHeightPages = ["/dashboard/models"];
  const isFullHeight = fullHeightPages.some((page) => pathname.startsWith(page));

  if (isFullHeight) {
    return (
      <div className="flex h-dvh w-full flex-col overflow-hidden">
        <Navbar />
        <div className="flex-1 overflow-hidden">
            {children}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
        <Navbar />
        <div className="px-4">
            {children}
        </div>
      </div>
  );
}
