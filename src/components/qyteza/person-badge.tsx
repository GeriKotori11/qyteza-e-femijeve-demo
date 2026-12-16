"use client";

import { usePathname } from "next/navigation";

import { personOfPage } from "@/app/_components/people";
import { getInitials } from "@/lib/utils";

/** The person whose work the open page is: the same one the welcome greets. In a narrow bar only the initials are seen. */
export function PersonBadge() {
  const { name, role, initials } = personOfPage(usePathname());

  return (
    <div className="ml-2 flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="bg-card dark:bg-tint text-main-ink grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold"
      >
        {initials ?? getInitials(name ?? role)}
      </span>
      <span className="sr-only leading-tight whitespace-nowrap @2xl/bar:not-sr-only @2xl/bar:grid">
        <span className="text-[0.9375rem] font-semibold">{name ?? role}</span>{" "}
        {name ? <span className="text-muted-foreground text-sm">{role}</span> : null}
      </span>
    </div>
  );
}
