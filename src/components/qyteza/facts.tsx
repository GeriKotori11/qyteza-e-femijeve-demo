import type { ReactNode } from "react";

import { cn } from "cn";

/** Facts of one record: label over value, in two columns where there is room. */
export function Facts({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("@container", className)}>
      <dl className="grid gap-x-6 gap-y-3.5 @2xs:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">{children}</dl>
    </div>
  );
}

export function Fact({ label, isWide, children }: { label: string; isWide?: boolean; children: ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col", isWide && "col-span-full")}>
      <dt className="text-muted-foreground text-sm leading-5">{label}</dt>
      <dd className="text-base leading-5.5 font-medium break-words">{children}</dd>
    </div>
  );
}
