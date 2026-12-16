import { type ReactNode, useId } from "react";

import Link from "next/link";

import { cn } from "cn";
import { ChevronRight } from "lucide-react";

import { useEnter } from "./use-enter";

type PanelCardProps = {
  title: string;
  /** What is counted, and always the dates it is about. */
  note: string;
  /** The page where the work behind these numbers is. */
  link?: { href: string; text: string };
  /** The choice of the page that rules this card. */
  filter?: string;
  className?: string;
  children: ReactNode;
};

/** One question, one white sheet. */
export function PanelCard({ title, note, link, filter, className, children }: PanelCardProps) {
  const titleId = useId();
  const enter = useEnter<HTMLElement>(filter);
  return (
    <section
      {...enter}
      aria-labelledby={titleId}
      className={cn(
        "bg-card @container/card flex min-w-0 flex-col rounded-xl border p-4 shadow-(--shadow-sheet) sm:px-5.75 sm:pt-4.5 sm:pb-5",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
          <h2 id={titleId} className="text-main-ink text-xl leading-6 font-bold">
            {title}
          </h2>
          <p className="text-muted-foreground text-[0.9375rem] leading-6">{note}</p>
        </div>
        {link ? (
          <Link
            href={link.href}
            prefetch={false}
            data-play=""
            className="text-main-ink focus-visible:ring-ring -my-2.5 -mr-1.5 flex h-11 shrink-0 items-center gap-0.5 rounded-lg px-1.5 text-[0.9375rem] font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
          >
            {link.text}
            <LinkChevron className="size-4" />
          </Link>
        ) : null}
      </header>
      {children}
    </section>
  );
}

/** Steps on in the direction of the link. Needs `data-play` on it. */
export function LinkChevron({ className }: { className?: string }) {
  return (
    <ChevronRight
      aria-hidden="true"
      className={cn(
        "play:translate-x-0.5 play:duration-280 play:ease-settle opacity-70 transition-[translate] duration-200 ease-out",
        className,
      )}
    />
  );
}

/** The words of a chart under it. */
export function Legend({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <ul className={cn("text-muted-foreground flex flex-wrap gap-x-4.5 gap-y-1.5 pt-3.5 text-sm leading-5", className)}>
      {children}
    </ul>
  );
}

export function LegendItem({ sign, children }: { sign: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.75">
      {sign}
      {children}
    </li>
  );
}

/** Instead of a chart that would have nothing to show. */
export function NothingHere({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground grid min-h-40 flex-1 place-items-center text-center">{children}</p>;
}
