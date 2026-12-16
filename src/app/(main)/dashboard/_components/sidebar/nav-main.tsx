"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "cn";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { NavGroup, NavMainItem } from "@/navigation/sidebar/sidebar-items";

interface NavMainProps {
  readonly items: readonly NavGroup[];
}
interface NavItemProps {
  readonly item: NavMainItem;
  readonly isActive: boolean;
  /** Who uses the page, as a second line. */
  readonly caption?: string;
}

interface NavIconProps {
  readonly item: NavMainItem;
  readonly showFallback: boolean;
}

function CollapsedIconFallback({ title }: { title: string }) {
  return (
    <span className="flex size-4 shrink-0 items-center justify-center rounded-xs text-[10px] font-medium outline">
      {title.slice(0, 1)}
    </span>
  );
}

/** A heading over a single link says nothing on its own, so it becomes the second line of the link. */
const captionOf = ({ label, items }: NavGroup): string | undefined => (items.length === 1 ? label : undefined);

export function NavMain({ items }: NavMainProps) {
  const path = usePathname();

  const isActive = (item: NavMainItem) => path === item.url;
  const captions = items.map(captionOf);
  // While every group is one captioned link, all rows have one height and a single marker can travel between them.
  const activeIndex = captions.every(Boolean) ? items.findIndex(({ items: [item] }) => isActive(item)) : -1;

  return (
    <div className="relative">
      {activeIndex >= 0 ? (
        <span
          aria-hidden="true"
          style={{ translate: `0 ${activeIndex * 100}%` }}
          className="absolute inset-x-0 -top-0.5 h-15 py-0.5 transition-[translate] duration-250 ease-in-out motion-reduce:transition-none"
        >
          <span className="bg-sidebar-primary block h-full rounded-xl" />
        </span>
      ) : null}
      {items.map((group, index) => {
        const caption = captions[index];
        return (
          <SidebarGroup key={group.id} className={caption ? "p-0 pb-1" : undefined}>
            {group.label && !caption && (
              <SidebarGroupLabel className="group-data-[collapsible=icon]:pointer-events-none">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <NavItem key={item.id} item={item} caption={caption} isActive={isActive(item)} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        );
      })}
    </div>
  );
}

function NavItem({ item, caption, isActive }: NavItemProps) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsedDesktop = state === "collapsed" && !isMobile;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        size={caption ? "lg" : "default"}
        data-play=""
        className={
          caption
            ? // Full width and flat: the marker behind it is the active state. The height stays when the menu folds.
              "hover:not-data-active:bg-sidebar-accent data-active:text-sidebar-primary-foreground hover:data-active:text-sidebar-primary-foreground data-active:focus-visible:ring-offset-sidebar h-14 gap-3 rounded-xl px-3 transition-colors duration-200 ease-out group-data-[collapsible=icon]:h-14! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:px-3! hover:bg-transparent active:bg-transparent data-active:bg-transparent data-active:focus-visible:ring-offset-2 [&_svg]:size-5"
            : undefined
        }
        aria-disabled={item.disabled}
        tooltip={item.title}
        isActive={isActive}
      >
        <Link
          prefetch={false}
          aria-current={isActive ? "page" : undefined}
          href={item.url}
          // On phones the menu covers the page, so it must close when a page is chosen.
          onClick={() => setOpenMobile(false)}
          target={item.newTab ? "_blank" : undefined}
          rel={item.newTab ? "noreferrer" : undefined}
        >
          {caption ? (
            <>
              <span className={cn("icon-nudge shrink-0", !isActive && "text-main-ink")}>
                <NavIcon item={item} showFallback={isCollapsedDesktop} />
              </span>
              <span className="flex min-w-0 flex-col group-data-[collapsible=icon]:sr-only">
                <span className="truncate text-base leading-5.5 font-semibold">{item.title}</span>
                <span
                  className={cn(
                    "truncate text-sm leading-4.5 font-normal transition-colors duration-200 ease-out",
                    isActive ? "text-main-muted" : "text-muted-foreground",
                  )}
                >
                  {caption}
                </span>
              </span>
            </>
          ) : (
            <>
              <NavIcon item={item} showFallback={isCollapsedDesktop} />
              <span>{item.title}</span>
            </>
          )}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function NavIcon({ item, showFallback }: NavIconProps) {
  const Icon = item.icon;

  if (Icon) {
    return <Icon />;
  }

  if (showFallback) {
    return <CollapsedIconFallback title={item.title} />;
  }

  return null;
}
