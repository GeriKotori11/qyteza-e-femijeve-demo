import type { CSSProperties } from "react";

import { cn } from "cn";
import { Plus } from "lucide-react";

import { CourseTile, courseProps } from "@/components/qyteza/course-symbol";
import { minutesOf } from "@/data/qyteza/format";
import type { BookingStatus, ClockTime, EntryKind } from "@/data/qyteza/types";

import { BookingGround, BookingSign, KIND_GROUNDS } from "../../ambientet/_components/entry-look";
import { KIND_ICONS } from "../../ambientet/_components/entry-marks";

// The pieces of the week view (spec §4.2): what is already in the calendar, in the calendar's language, the dates of
// this contract framed, and the suggested free time as a dashed slot.

/** Height of one hour in the week view: shorter than in the calendar, the week here answers one question. */
export const HOUR_HEIGHT = 54;

/** Full width, or one of two halves when a date of this contract stands beside what it meets. */
export type Lane = "full" | "left" | "right";

/** Where a block stands in its day column, cut to the hours shown. Null when it is outside them. */
export function placeOf(
  { start, end }: { start: ClockTime; end: ClockTime },
  hours: { from: number; to: number },
  lane: Lane,
): CSSProperties | null {
  const top = Math.max(minutesOf(start), hours.from * 60);
  const bottom = Math.min(minutesOf(end), hours.to * 60);
  if (bottom <= top) return null;
  const inset = { full: ["4px", "4px"], left: ["4px", "calc(50% + 1px)"], right: ["calc(50% + 1px)", "4px"] }[lane];
  return {
    top: ((top - hours.from * 60) / 60) * HOUR_HEIGHT + 1,
    height: ((bottom - top) / 60) * HOUR_HEIGHT - 2,
    left: inset[0],
    right: inset[1],
  };
}

/** Something that already holds the place: a calendar entry, or a date of another approved contract. */
export type OtherItem = {
  id: string;
  kind: EntryKind;
  title: string;
  start: ClockTime;
  end: ClockTime;
  courseId?: string;
  bookingStatus?: BookingStatus;
};

/** The ground and the sign of the calendar of places, the title when there is room. The words are in `label`. */
export function OtherBlock({
  item,
  style,
  lane,
  label,
}: {
  item: OtherItem;
  style: CSSProperties;
  lane: Lane;
  label: string;
}) {
  const KindIcon = KIND_ICONS[item.kind];
  // In a half lane only the sign fits; the title needs a whole line under it.
  const hasTitle = lane === "full" && Number(style.height) >= 28;

  return (
    <li
      className="absolute"
      style={{ ...style, ...(item.courseId ? courseProps(item.courseId).style : undefined) }}
      {...(item.courseId ? { "data-course": item.courseId } : undefined)}
    >
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className={cn(
          "relative size-full overflow-hidden rounded-lg px-1.5 py-1 text-xs leading-4",
          item.kind === "booking" ? null : KIND_GROUNDS[item.kind],
        )}
      >
        {item.bookingStatus ? <BookingGround status={item.bookingStatus} origin="0.75rem 0.75rem" /> : null}
        <span className="relative block">
          {item.courseId ? (
            <CourseTile courseId={item.courseId} className="size-3.5" />
          ) : item.bookingStatus ? (
            <BookingSign status={item.bookingStatus} className="size-3.5" />
          ) : (
            <KindIcon className="size-3.5" strokeWidth={2} />
          )}
          {hasTitle ? (
            <span className="mt-0.5 line-clamp-3 font-medium wrap-break-word">
              {item.kind === "contract" ? `${item.title}, kontratë` : item.title}
            </span>
          ) : null}
        </span>
      </div>
    </li>
  );
}

/** The soft ground of a date in check or approved, as on its band and its square. */
const OWN_GROUND =
  "bg-[color-mix(in_oklab,var(--main)_9%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))]";

/** A date of this contract: framed, in ink with ≠ when it clashes. */
export function OwnBlock({ style, isClash, label }: { style: CSSProperties; isClash: boolean; label: string }) {
  return (
    <li className="absolute z-10" style={style}>
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className={cn(
          "size-full rounded-lg p-1",
          OWN_GROUND,
          isClash ? "shadow-[inset_0_0_0_2px_var(--foreground)]" : "shadow-[inset_0_0_0_1.5px_var(--main-ink)]",
        )}
      >
        {isClash ? (
          <span className="bg-foreground text-background grid h-4 w-5 place-items-center rounded-lg text-[0.6875rem] leading-none font-bold">
            ≠
          </span>
        ) : null}
      </div>
    </li>
  );
}

/** The suggested free time of a conflict: one press moves the date there, as "Zhvendos datën" on its card. */
export function FreeSlot({ style, label, onPick }: { style: CSSProperties; label: string; onPick: () => void }) {
  return (
    <li className="absolute z-10" style={style}>
      <button
        type="button"
        aria-label={label}
        data-play=""
        data-free-slot=""
        onClick={onPick}
        className={cn(
          "text-main-ink border-main-ink bg-card flex size-full cursor-pointer flex-col items-start gap-0.5 overflow-hidden rounded-lg border-[1.5px] border-dashed px-1.5 py-1 text-left text-xs leading-4 font-semibold outline-none",
          "focus-visible:ring-ring focus-visible:ring-offset-background transition-[background-color,scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] motion-reduce:active:scale-100",
          "active:bg-tint pointer-fine:hover:bg-tint",
        )}
      >
        <Plus aria-hidden="true" className="icon-nudge size-3.5" strokeWidth={2.5} />
        <span>I lirë</span>
      </button>
    </li>
  );
}
