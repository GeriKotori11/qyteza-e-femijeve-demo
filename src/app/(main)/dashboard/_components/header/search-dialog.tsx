"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import type { NavMainItem } from "@/navigation/sidebar/sidebar-items";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";

type SearchItem = {
  id: string;
  group: string;
  label: string;
  url: string;
  icon?: NavMainItem["icon"];
  disabled?: boolean;
  newTab?: boolean;
};

const searchItems: SearchItem[] = sidebarItems.flatMap((group) =>
  group.items.map((item) => ({
    id: item.id,
    group: group.label ?? "Të tjera",
    label: item.title,
    url: item.url,
    icon: item.icon,
    disabled: item.disabled,
    newTab: item.newTab,
  })),
);

function getAvailableItems(items: SearchItem[]) {
  return items.filter((item) => !item.disabled);
}

const recommendations = getAvailableItems(searchItems);

function groupBy(items: SearchItem[]) {
  const groups = [...new Set(items.map((item) => item.group))];
  return groups.map((group) => ({
    group,
    items: items.filter((item) => item.group === group),
  }));
}

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const router = useRouter();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "j" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) setQuery("");
  };

  const handleSelect = (item: SearchItem) => {
    if (item.disabled) return;
    handleOpenChange(false);
    if (item.newTab) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.url);
    }
  };

  const renderGroups = (items: SearchItem[]) =>
    groupBy(items).map(({ group, items: groupItems }, index) => (
      <React.Fragment key={group}>
        {index > 0 && <CommandSeparator />}
        <CommandGroup heading={group}>
          {groupItems.map((item) => (
            <CommandItem
              disabled={item.disabled}
              key={`${group}-${item.id}`}
              value={`${item.group} ${item.label}`}
              onSelect={() => handleSelect(item)}
            >
              <span className="flex min-w-0 items-center gap-2">
                {item.icon && <item.icon />}
                <span className="truncate">{item.label}</span>
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </React.Fragment>
    ));

  return (
    <>
      <Button
        onClick={() => handleOpenChange(true)}
        variant="ghost"
        data-play=""
        // A field to look at, an icon in the bar of a phone.
        className="max-md:text-main-ink max-md:hover:bg-tint-strong md:bg-card md:text-muted-foreground md:hover:bg-card md:hover:text-foreground dark:md:bg-card dark:md:hover:bg-tint max-md:order-1 max-md:size-11 md:h-10 md:w-75 md:min-w-0 md:shrink md:justify-start md:gap-2.5 md:border-0 md:pr-2.5 md:pl-3.5 md:text-[0.9375rem] md:font-normal pointer-coarse:h-11"
      >
        <Search className="icon-nudge text-main-ink size-5" />
        <span className="truncate max-md:sr-only">Kërkoni një faqe…</span>
        <kbd className="text-main-ink border-main-ink/30 ml-auto hidden h-5 shrink-0 items-center rounded-[5px] border px-1.5 font-sans text-[0.6875rem] font-semibold select-none @xl/bar:inline-flex">
          ⌘ J
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Kërkimi"
        description="Kërkoni dhe hapni një faqe."
      >
        <Command label="Kërkimi">
          <CommandInput placeholder="Kërkoni një faqe…" value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>Nuk u gjet asnjë faqe.</CommandEmpty>
            {query ? renderGroups(searchItems) : renderGroups(recommendations)}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
