import type { ReactNode } from "react";

import { cn } from "cn";
import type { LucideIcon } from "lucide-react";

/**
 * Colour belongs to the courses, so a state is an icon in the main colour and a word in ink. The tone stays in the code
 * because it says who acts next, and only what is closed steps back.
 */
const tones = {
  institution: "text-main-ink",
  family: "text-main-ink",
  queue: "text-main-ink",
  done: "text-main-ink",
  refused: "text-main-ink",
  closed: "text-muted-foreground",
} as const;

export type StatusTone = keyof typeof tones;

/** The icon on its own, for places where the word stands nearby. Without an icon it is an empty place: a dashed ring. */
export function StatusSquare({
  tone,
  icon: Icon,
  className,
}: {
  tone?: StatusTone;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center",
        tone ? tones[tone] : "border-foreground/60 rounded-full border-[1.5px] border-dashed",
        className,
      )}
    >
      {Icon ? <Icon className={"size-4"} strokeWidth={2.25} /> : null}
    </span>
  );
}

/** The word carries the state, the icon makes it quick to find. */
export function StatusMark({
  tone,
  icon,
  className,
  children,
}: {
  tone: StatusTone;
  icon: LucideIcon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-start gap-1 text-left text-[0.9375rem] leading-5 font-medium",
        className,
      )}
    >
      <StatusSquare tone={tone} icon={icon} />
      <span className="min-w-0">{children}</span>
    </span>
  );
}
