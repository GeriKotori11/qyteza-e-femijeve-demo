"use client";

import { cn } from "cn";

import { ATTENDANCE_ICONS, AttendanceDisc } from "@/components/qyteza/attendance-mark";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type AttendanceMark, type Gender, markLabel } from "@/data/qyteza/types";

import { MARKS } from "./marks";

type MarkToggleProps = {
  value: AttendanceMark | null;
  onChange: (mark: AttendanceMark | null) => void;
  gender: Gender;
  /** Leave it out when `aria-labelledby` is given. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  options?: readonly AttendanceMark[];
  className?: string;
};

/**
 * Three large answers with the sign and the word always in them. The chosen one gets the disc and a thick frame and the
 * others lose theirs, so the children still to mark are the rows with three thin frames. Tapping the chosen mark clears
 * it.
 */
export function MarkToggle({ value, onChange, gender, options = MARKS, className, ...labels }: MarkToggleProps) {
  return (
    <ToggleGroup
      type="single"
      spacing={2}
      value={value ?? ""}
      onValueChange={(next) => onChange(MARKS.find((mark) => mark === next) ?? null)}
      className={cn("grid w-full gap-2", options.length === MARKS.length ? "grid-cols-3" : "grid-cols-2", className)}
      {...labels}
    >
      {options.map((mark) => {
        const Icon = ATTENDANCE_ICONS[mark];
        const isChosen = value === mark;
        return (
          <ToggleGroupItem
            key={mark}
            value={mark}
            aria-label={markLabel(mark, gender)}
            className={cn(
              "h-15 min-w-0 flex-col gap-1 rounded-xl bg-transparent px-1! text-[0.9375rem] leading-none font-semibold inset-ring-1 transition-[scale,background-color,box-shadow,color] duration-150 ease-out active:scale-[0.96] motion-reduce:active:scale-100",
              "focus-visible:ring-ring focus-visible:ring-offset-card focus-visible:ring-2 focus-visible:ring-offset-2",
              "@2xl:h-14 @2xl:flex-row @2xl:gap-2 @2xl:text-base",
              value ? "text-muted-foreground inset-ring-transparent" : "text-foreground inset-ring-input",
              isChosen && "text-foreground inset-ring-2",
              isChosen && (mark === "absent" ? "bg-card! inset-ring-foreground" : "bg-tint! inset-ring-main-ink"),
            )}
          >
            <span className="grid size-6 place-items-center">
              {isChosen ? (
                <AttendanceDisc mark={mark} className="size-6" />
              ) : (
                <Icon aria-hidden="true" className="size-5" strokeWidth={2.25} />
              )}
            </span>
            {mark === "excused" ? "E justifikuar" : markLabel(mark, gender)}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}
