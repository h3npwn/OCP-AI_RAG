import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from "@/components/AppSideBar";
import LayoutWrapper from "@/components/providers/LayoutWrapper";
import { cookies } from "next/headers";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <LayoutWrapper>{children}</LayoutWrapper>
    </SidebarProvider>
  );
}
