"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { welcomeOfPage } from "@/app/_components/people";
import { AppLogo } from "@/components/app-logo";
import { ClientLogo } from "@/components/qyteza/client-logo";
import { SidebarTown } from "@/components/qyteza/small-town";
import { ThemeMenuItem } from "@/components/qyteza/theme-switcher";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarTrigger } from "@/components/ui/sidebar";
import { APP_CONFIG } from "@/config/app-config";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";

import { NavMain } from "./nav-main";

/** At its foot stands the town of the opening screen. Folded, the menu keeps the icons and the guitar. */
export function AppSidebar() {
  const welcome = welcomeOfPage(usePathname());

  return (
    <Sidebar collapsible="icon" className="group-data-[side=left]:border-r-0">
      <SidebarHeader className="relative gap-0 p-3 pb-4 group-data-[collapsible=icon]:h-30">
        <Link
          prefetch={false}
          href={welcome}
          className="focus-visible:ring-ring focus-visible:ring-offset-sidebar mx-auto w-fit rounded-xl outline-none group-data-[collapsible=icon]:w-auto focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          <ClientLogo alt={`${APP_CONFIG.name}, Korçë`} className="w-28 group-data-[collapsible=icon]:hidden" />
          {/* Too small for the logo. */}
          <span className="hidden h-11 place-items-center group-data-[collapsible=icon]:grid">
            <AppLogo className="size-8" />
          </span>
        </Link>
        <SidebarTrigger
          className="text-main-ink hover:bg-tint-strong absolute top-3 right-3 size-9 group-data-[collapsible=icon]:top-17 group-data-[collapsible=icon]:right-4 max-md:hidden pointer-coarse:size-11"
          aria-label="Hap ose mbyll menunë"
        />
      </SidebarHeader>
      <SidebarContent className="flex-none overflow-visible px-3">
        <NavMain items={sidebarItems} />
        <div className="md:hidden">
          <ThemeMenuItem />
        </div>
      </SidebarContent>
      <SidebarFooter className="mt-auto gap-0 p-0">
        <SidebarTown />
        {/* The floor of the town. */}
        <div className="border-main-ink h-5 border-t-2" />
      </SidebarFooter>
    </Sidebar>
  );
}
