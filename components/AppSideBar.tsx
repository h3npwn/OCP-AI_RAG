"use client";

import Link from "next/link";
import * as React from "react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import {
    ChevronUp,
    LayoutDashboard,
    Factory,
    User2,
    BrainCog,
    LogOut,
    Gauge,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation, TranslationKey } from "@/lib/i18n";

interface NavItem {
    titleKey: TranslationKey;
    icon: React.ElementType;
    href: string;
    badge?: number;
}

const navigationItems: NavItem[] = [
    {
        titleKey: "overview",
        icon: LayoutDashboard,
        href: "/dashboard/overview",
    },
    {
        titleKey: "line107D",
        icon: Factory,
        href: "/dashboard/line-d",
    },
    {
        titleKey: "line107E",
        icon: Factory,
        href: "/dashboard/line-e",
    },
    {
        titleKey: "line107F",
        icon: Factory,
        href: "/dashboard/line-f",
    },
    {
        titleKey: "models",
        icon: BrainCog,
        href: "/dashboard/models",
    },
];

const AppSidebar = () => {
    const { t } = useTranslation();
    const pathname = usePathname();
    const { data: session } = useSession();

    const user = session?.user;
    const userName = user?.name || user?.email?.split("@")[0] || t("user");
    const userEmail = user?.email || "";
    const userInitials = userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    const isActive = (href: string) => pathname === href;

    const handleSignOut = () => {
        signOut({ callbackUrl: "/login" });
    };

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="border-b">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild size="lg">
                            <Link href="/dashboard/overview" className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shrink-0">
                                    <Gauge className="h-4 w-4" />
                                </div>
                                <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                                    <span className="text-sm font-semibold">OCP Dashboard</span>
                                    <span className="text-xs text-muted-foreground">TSP/ACP Monitoring</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>{t("navigation")}</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <SidebarMenuItem key={item.titleKey}>
                                        <SidebarMenuButton
                                            asChild
                                            tooltip={t(item.titleKey)}
                                            isActive={isActive(item.href)}
                                        >
                                            <Link href={item.href}>
                                                <Icon className="h-4 w-4" />
                                                <span>{t(item.titleKey)}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                        {item.badge && (
                                            <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                                        )}
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                >
                                    <Avatar className="h-8 w-8 rounded-full">
                                        <AvatarImage src={user?.image || ""} alt={userName} />
                                        <AvatarFallback className="rounded-full bg-primary text-primary-foreground text-xs">
                                            {userInitials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                        <span className="truncate font-semibold">{userName}</span>
                                        <span className="truncate text-xs text-muted-foreground">{userEmail}</span>
                                    </div>
                                    <ChevronUp className="ml-auto h-4 w-4 group-data-[collapsible=icon]:hidden" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                                side="top"
                                align="end"
                                sideOffset={4}
                            >
                                <DropdownMenuItem className="gap-2 p-2">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full border bg-background">
                                        <User2 className="h-4 w-4" />
                                    </div>
                                    <div className="font-medium text-muted-foreground">{userEmail}</div>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleSignOut} className="gap-2 p-2 text-destructive focus:text-destructive">
                                    <LogOut className="h-4 w-4" />
                                    <span>{t("signOut") || "Sign out"}</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
};

export default AppSidebar;