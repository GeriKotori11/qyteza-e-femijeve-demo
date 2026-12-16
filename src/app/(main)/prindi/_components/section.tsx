import { type ReactNode, useId } from "react";

import type { LucideIcon } from "lucide-react";

import { StatusSquare, type StatusTone } from "@/components/qyteza/status-mark";
import { Card } from "@/components/ui/card";

export function Section({
  title,
  mark,
  children,
}: {
  title: string;
  /** Only for the section that asks the family for something. */
  mark?: { tone: StatusTone; icon: LucideIcon };
  children: ReactNode;
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        {mark ? <StatusSquare {...mark} /> : null}
        <h2 id={headingId} className="text-lg leading-6 font-semibold">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

/** Nothing here yet: a line, not a box, so an empty section stays quieter than a full one. */
export function SectionEmpty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-base">
      <span className="text-foreground font-medium">{title}</span> {children}
    </p>
  );
}

/** A list on one white sheet. */
export function SheetList({ children }: { children: ReactNode }) {
  return (
    <Card className="ring-border rounded-2xl py-0 text-base shadow-(--shadow-sheet)">
      <ul className="divide-y">{children}</ul>
    </Card>
  );
}
