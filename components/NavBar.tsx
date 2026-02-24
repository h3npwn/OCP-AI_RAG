"use client";

import { Moon, Sun, Languages, Monitor } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "./ui/button";
import { useTheme } from "next-themes";
import { SidebarTrigger } from "./ui/sidebar";
import { useTranslation, TranslationKey } from "@/lib/i18n";
import { usePathname } from "next/navigation";

const Navbar = () => {
    const { setTheme } = useTheme();
    const { t, setLanguage } = useTranslation();
    const pathname = usePathname();

    const getPageTitle = (): TranslationKey => {
      const path = pathname.split("/").pop() || "dashboard";
      const validKeys: TranslationKey[] = ["dashboard", "incidents", "alerts", "reports", "analytics", "models"];
      return validKeys.includes(path as TranslationKey) ? (path as TranslationKey) : "dashboard";
    };
    return (
      <nav className="p-4 flex items-center justify-between">

        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <p className="font-semibold text-lg">{t(getPageTitle())}</p>
        </div>

        <div className="flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Languages className="h-[1.2rem] w-[1.2rem]" />
                    <span className="sr-only">{t("selectLanguage")}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage("en")}>
                    <span className="mr-2 text-lg">🇬🇧</span> {t("english")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("fr")}>
                    <span className="mr-2 text-lg">🇫🇷</span> {t("french")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                    <span className="sr-only">{t("toggleTheme")}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="h-[1.2rem] w-[1.2rem] mr-2" /> {t("light")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="h-[1.2rem] w-[1.2rem] mr-2" /> {t("dark")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Monitor className="h-[1.2rem] w-[1.2rem] mr-2" /> {t("system")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </nav>
    )
}

export default Navbar;