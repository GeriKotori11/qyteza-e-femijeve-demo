import type { ReactNode } from "react";

import { cn } from "cn";

import { CourseFigure, CourseTile, courseProps } from "@/components/qyteza/course-symbol";
import { formatTimeRange } from "@/data/qyteza/format";
import { type CalendarEntry, ENTRY_KIND_LABELS } from "@/data/qyteza/types";

import { entryElementId, entryNote, formatDayInText, heightOf, offsetOf } from "./calendar-utils";
import { BookingGround, BookingSign, KIND_GROUNDS, PUBLIC_GROUND } from "./entry-look";
import { KIND_ICONS } from "./entry-marks";

/** Four lines fit in an hour, which is what the longest status needs beside a name and a time. */
const LINE_HEIGHT = 16;
/** Space above and below the text inside the block, and the gap between two blocks that touch. */
const PADDING_Y = 5;
const GAP = 2;
/** The stamp stands at the start of the third line. */
const STAMP_PLACE = "1rem 2.9rem";

type CalendarBlockProps = {
  entry: CalendarEntry;
  placeName: string;
  isPublic: boolean;
  /** It does not match the filter. It stays, because its hour is taken, and comes forward when it is reached. */
  isPale: boolean;
  onOpen: (entryId: string) => void;
};

/** Who, when, what. The third line is always a sign and its word, and the ground repeats it for the eye. */
export function CalendarBlock({ entry, placeName, isPublic, isPale, onOpen }: CalendarBlockProps) {
  const { courseId } = entry;
  const height = heightOf(entry.start, entry.end) - GAP;
  const position = { top: offsetOf(entry.start) + 1, height };
  const time = formatTimeRange(entry.start, entry.end);
  // Whole lines only, so a short block shows the title and never half a line of text.
  const lines = Math.max(1, Math.floor((height - PADDING_Y * 2) / LINE_HEIGHT));
  const text = {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: lines,
    overflow: "hidden",
    lineHeight: `${LINE_HEIGHT}px`,
  } as const;

  if (isPublic) {
    return (
      <li className={slot} style={position}>
        <div
          className={cn(
            PUBLIC_GROUND,
            "text-foreground size-full rounded-lg px-1.5 text-[0.8125rem] @[6.25rem]/column:px-2 @[13rem]/column:px-2.5",
          )}
          style={{ paddingBlock: PADDING_Y }}
        >
          <div style={text}>
            <span className="text-sm leading-[inherit] font-semibold">I zënë</span>
            <br />
            {time}
          </div>
        </div>
      </li>
    );
  }

  const isBooking = entry.kind === "booking";
  const details = [
    entry.title,
    isBooking ? ENTRY_KIND_LABELS.booking : null,
    entryNote(entry),
    placeName,
    formatDayInText(entry.date),
    `ora ${time}`,
  ];
  // No room for the third line: the sign goes up beside the title.
  const isShort = lines < 3;
  const sign = <EntrySign entry={entry} isShort={isShort} />;

  return (
    <li
      {...(courseId ? { "data-course": courseId } : undefined)}
      // White under a pale block, or the lines of the hours would run through its text.
      className={cn(slot, isPale && "bg-card rounded-lg")}
      style={{ ...(courseId ? courseProps(courseId).style : undefined), ...position }}
    >
      <button
        aria-haspopup="dialog"
        aria-label={details.filter(Boolean).join(", ")}
        data-play=""
        className={cn(
          "focus-visible:ring-ring focus-visible:ring-offset-card relative flex size-full cursor-pointer scroll-mt-16 items-start overflow-hidden rounded-lg px-1.5 text-left text-[0.8125rem] outline-none focus-visible:ring-2 focus-visible:ring-offset-2 @[6.25rem]/column:px-2 @[13rem]/column:px-2.5",
          "after:ring-foreground/30 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:opacity-0 after:ring-1 after:transition-opacity after:duration-150 after:ring-inset active:after:opacity-100 pointer-fine:hover:after:opacity-100",
          isBooking ? null : KIND_GROUNDS[entry.kind],
          isPale && "opacity-40 focus-visible:opacity-100 pointer-fine:hover:opacity-100",
        )}
        id={entryElementId(entry.id)}
        onClick={() => onOpen(entry.id)}
        style={{ paddingBlock: PADDING_Y }}
        type="button"
      >
        {isBooking ? <BookingGround status={entry.booking.status} origin={STAMP_PLACE} /> : null}
        {courseId && !isShort ? (
          <CourseFigure
            courseId={courseId}
            className="absolute right-2 bottom-0 hidden h-[3.4rem] w-10 @[8.5rem]/column:block"
          />
        ) : null}
        <span className="relative min-w-0 flex-1 wrap-break-word" style={text}>
          {isShort ? sign : null}
          <span className="text-sm leading-[inherit] font-semibold">{entry.title}</span>
          <br />
          <span className="whitespace-nowrap">{time}</span>
          <br />
          {isShort ? null : sign}
          <span className="font-medium">{entryNote(entry)}</span>
        </span>
      </button>
    </li>
  );
}

const slot = "absolute inset-x-1";

/** A state for a booking, a symbol for a course, an icon for the rest. In a wide column the symbol stands on the ground. */
function EntrySign({ entry, isShort }: { entry: CalendarEntry; isShort: boolean }): ReactNode {
  const place = isShort ? "float-right ml-1 size-4" : "mr-1 size-3.5 align-[-2px]";
  if (entry.kind === "booking") {
    // As large for the check as for the stamp, so that the word stays where it is when Reception confirms.
    const isStampSize = entry.booking.status === "awaiting_reception" || entry.booking.status === "confirmed";
    return (
      <BookingSign
        status={entry.booking.status}
        className={cn(place, !isShort && isStampSize && "size-4 align-[-3px]")}
      />
    );
  }
  if (entry.kind === "course") {
    return (
      <CourseTile
        courseId={entry.courseId}
        className={cn("inline-block", place, !isShort && "size-4.5 align-[-4px] @[8.5rem]/column:hidden")}
      />
    );
  }
  const KindIcon = KIND_ICONS[entry.kind];
  return <KindIcon aria-hidden="true" className={cn("icon-nudge inline", place)} strokeWidth={2} />;
}
