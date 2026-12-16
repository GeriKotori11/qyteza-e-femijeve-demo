import { cn } from "cn";
import { Check, FileText, type LucideIcon, X } from "lucide-react";

import { type AttendanceMark, type Gender, markLabel } from "@/data/qyteza/types";

export const ATTENDANCE_ICONS: Record<AttendanceMark, LucideIcon> = { present: Check, absent: X, excused: FileText };

/**
 * Three marks that differ in shape before they differ in colour, as the places of a group do: present is full, absent is
 * an empty ring with a cross, excused is a sunny disc with the paper of the family.
 */
const discs: Record<AttendanceMark, string> = {
  present: "bg-(--mark) text-card",
  absent: "border-2 border-foreground bg-card text-foreground",
  excused: "bg-marigold text-(--on-marigold)",
};

type AttendanceDiscProps = {
  /** Null is a child who was not marked: a dashed ring. */
  mark: AttendanceMark | null;
  /** On the ground of a course the marks take its colour. */
  isOnCourse?: boolean;
  className?: string;
};

/** One child, one mark. When the mark arrives it lands in the ring with a small pop. */
export function AttendanceDisc({ mark, isOnCourse, className }: AttendanceDiscProps) {
  const Icon = mark ? ATTENDANCE_ICONS[mark] : null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative size-5.5 shrink-0",
        isOnCourse ? "[--mark:var(--course)]" : "[--mark:var(--main-ink)]",
        className,
      )}
    >
      {mark && Icon ? (
        <span
          key={mark}
          className={cn(
            "ease-settle absolute inset-0 grid place-items-center rounded-full transition-[scale] duration-300 motion-safe:starting:scale-50",
            discs[mark],
          )}
        >
          <Icon className="size-[62%]" strokeWidth={3} />
        </span>
      ) : (
        <span className="border-muted-foreground absolute inset-0 rounded-full border-[1.5px] border-dashed" />
      )}
    </span>
  );
}

/** A mark that can no longer be tapped: after the attendance was submitted, and in the family's list. */
export function AttendanceMarkLabel({
  mark,
  gender,
  className,
}: {
  mark: AttendanceMark | null;
  gender: Gender;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex max-w-full items-center gap-2 text-base leading-5 font-medium", className)}>
      <AttendanceDisc mark={mark} />
      <span className="min-w-0">{markLabel(mark, gender)}</span>
    </span>
  );
}
