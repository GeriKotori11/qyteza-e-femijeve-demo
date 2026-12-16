import type { ReactNode } from "react";

import { cookies } from "next/headers";

import { AppSidebar } from "@/app/(main)/dashboard/_components/sidebar/app-sidebar";
import { TopBar } from "@/components/qyteza/top-bar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import { SearchDialog } from "./_components/header/search-dialog";

export default async function Layout({ children }: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 62)",
          "--sidebar-width-icon": "calc(var(--spacing) * 17)",
        } as React.CSSProperties
      }
    >
      <AppSidebar />
      <SidebarInset className="min-w-0 overflow-x-clip">
        {/* The paper starts with a round corner under the bar, where the bar and the menu meet. The search starts at the
            edge of the paper. */}
        <TopBar className="md:pl-0 md:after:absolute md:after:top-full md:after:left-0 md:after:size-5 md:after:bg-[radial-gradient(circle_at_100%_100%,transparent_19.5px,var(--sidebar)_20px)] xl:pl-0">
          <SidebarTrigger
            className="text-main-ink hover:bg-tint-strong size-11 md:hidden [&_svg]:size-5!"
            aria-label="Hap ose mbyll menunë"
          />
          <SearchDialog />
        </TopBar>
        <div className="w-full min-w-0 flex-1 overflow-x-clip p-4 md:p-6 xl:px-8 xl:pt-7">
          {/* On a very wide screen it stays at the left, so that it always starts at the same place under the bar. */}
          <div className="max-w-[124rem]">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
