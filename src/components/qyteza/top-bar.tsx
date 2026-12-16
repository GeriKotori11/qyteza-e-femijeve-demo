import type { ReactNode } from "react";

import { cn } from "cn";

import { DemoTag } from "./demo-tag";
import { NotificationCentre } from "./notification-centre";
import { PersonBadge } from "./person-badge";
import { ThemeSwitcher } from "./theme-switcher";

/**
 * The bar over every inside page, in the tint of the menu. It stays while the page scrolls. `children` is what leads
 * somewhere else: the menu and the search, or the way back. On a phone the theme is in the menu.
 */
export function TopBar({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <header
      data-top-bar=""
      className={cn(
        "bg-sidebar sticky top-0 z-40 h-(--top-bar-height) shrink-0 pr-3 pl-1.5 md:px-6 xl:px-8",
        className,
      )}
    >
      <div className="@container/bar flex h-full items-center gap-0.5 md:gap-2">
        {children}
        <div className="max-md:mr-auto md:mr-2 md:ml-auto">
          <DemoTag />
        </div>
        {/* After the search on a phone, where the search is one more icon. */}
        <div className="flex items-center gap-0.5 max-md:order-2 md:gap-2">
          <NotificationCentre />
          <ThemeSwitcher className="max-md:hidden" />
          <PersonBadge />
        </div>
      </div>
    </header>
  );
}
