import { useEffect, useId, useRef } from "react";

import { cn } from "cn";
import { Plus } from "lucide-react";

import { DEMO_NOW, DEMO_TODAY, formatTime, formatTimeRange } from "@/data/qyteza/format";
import { entriesFor, getPlace } from "@/data/qyteza/selectors";
import type { CalendarEntry, QytezaData } from "@/data/qyteza/types";

import { CalendarBlock } from "./calendar-block";
import {
  type CalendarColumn,
  type FreeCell,
  formatDayInText,
  freeCells,
  freeStretches,
  GRID_HEIGHT,
  HOUR_HEIGHT,
  HOURS,
  heightOf,
  offsetOf,
} from "./calendar-utils";

const NOW_TIME = formatTime(DEMO_NOW);
const HOURS_SHOWN_BEFORE_NOW = 2;
const HOUR_LINES = `repeating-linear-gradient(to bottom, var(--border) 0 1px, transparent 1px ${HOUR_HEIGHT}px)`;
/** Every column where there is room, otherwise only the chosen one under the strips. */
const COLUMNS =
  "grid-cols-[3.25rem_minmax(0,1fr)] @[44rem]/calendar:grid-cols-[3.25rem_repeat(var(--columns),minmax(0,1fr))]";
const ONLY_WIDE = "hidden @[44rem]/calendar:block";

type GridItem = { type: "entry"; start: string; entry: CalendarEntry } | ({ type: "free" } & FreeCell);

/** Blocks and free time in order, so the Tab key walks down the day. The public reads whole stretches, not hours. */
function columnItems(state: QytezaData, { placeId, date }: CalendarColumn, isPublic: boolean): GridItem[] {
  const entries = entriesFor(state, placeId, date);
  const free = isPublic ? freeStretches(entries, date) : freeCells(entries, date);
  return [
    ...entries.map((entry): GridItem => ({ type: "entry", start: entry.start, entry })),
    ...free.map((cell): GridItem => ({ type: "free", ...cell })),
  ].sort((a, b) => (a.start < b.start ? -1 : 1));
}

/** How much of the day is over, from its top. What is left white can still be booked. */
function pastHeight(date: string): number {
  if (date < DEMO_TODAY) return GRID_HEIGHT;
  return date === DEMO_TODAY ? offsetOf(NOW_TIME) : 0;
}

type CalendarGridProps = {
  state: QytezaData;
  columns: CalendarColumn[];
  isChosen: (column: CalendarColumn) => boolean;
  isPale: (entry: CalendarEntry) => boolean;
  label: string;
  isPublic: boolean;
  regionId: string;
  onOpenEntry: (entryId: string) => void;
  onPickFree: (placeId: string, date: string, start: string) => void;
};

export function CalendarGrid({
  state,
  columns,
  isChosen,
  isPale,
  label,
  isPublic,
  regionId,
  onOpenEntry,
  onPickFree,
}: CalendarGridProps) {
  const headerId = useId();
  const scrollRef = useRef<HTMLElement>(null);

  // The day starts at 08:00, but Reception opens this screen to see what happens now.
  useEffect(() => {
    const area = scrollRef.current;
    if (!area) return;
    const wanted = offsetOf(NOW_TIME) - HOURS_SHOWN_BEFORE_NOW * HOUR_HEIGHT;
    // Stops on a full hour, so the first label under the names says from when the day is shown.
    const top = Math.min(wanted, area.scrollHeight - area.clientHeight);
    area.scrollTo({ top: Math.floor(top / HOUR_HEIGHT) * HOUR_HEIGHT });
  }, []);

  return (
    <div
      className={cn(
        "bg-card ring-border min-w-0 overflow-hidden rounded-2xl shadow-(--shadow-sheet) ring-1",
        isPublic && "col-span-full",
      )}
    >
      <section
        aria-label={label}
        className="focus-visible:ring-ring max-h-[max(28rem,min(41rem,calc(100dvh-17.5rem)))] overflow-x-hidden overflow-y-auto rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset @[44rem]/calendar:max-h-[max(28rem,calc(100dvh-17.5rem))]"
        id={regionId}
        ref={scrollRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area must be reachable to scroll it with the keyboard
        tabIndex={0}
      >
        <div className={cn("grid", COLUMNS)} style={{ "--columns": columns.length } as React.CSSProperties}>
          <div className="bg-card sticky top-0 left-0 z-30 -mb-px border-b" />
          {columns.map((column) => (
            <div
              className={cn(
                "bg-card sticky top-0 z-20 -mb-px min-h-13 min-w-0 content-center border-b px-3 py-1.5",
                !isChosen(column) && ONLY_WIDE,
              )}
              id={`${headerId}-${column.placeId}-${column.date}`}
              key={`${column.placeId}-${column.date}`}
            >
              <span className="block text-[0.9375rem] leading-5 font-semibold">
                {column.title} {column.today ? <span className="text-main-ink ml-0.5">{column.today}</span> : null}
              </span>
              {column.subtitle ? (
                <span className="text-muted-foreground block text-sm leading-4.5 whitespace-nowrap">
                  {column.subtitle}
                </span>
              ) : null}
            </div>
          ))}

          <HourColumn showsNow={columns.some((column) => column.date === DEMO_TODAY)} />

          {columns.map((column) => {
            const placeName = getPlace(state, column.placeId).name;
            return (
              <section
                aria-labelledby={`${headerId}-${column.placeId}-${column.date}`}
                className={cn("@container/column relative border-l", !isChosen(column) && ONLY_WIDE)}
                key={`${column.placeId}-${column.date}`}
                style={{ height: GRID_HEIGHT }}
              >
                <div
                  aria-hidden="true"
                  className="dark:bg-background absolute inset-x-0 top-0 bg-[color-mix(in_oklab,var(--no-course-ground)_38%,var(--card))]"
                  style={{ height: pastHeight(column.date) }}
                />
                <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: HOUR_LINES }} />
                {/* Blocks lie over it, so it shows in the gaps beside them and never crosses a text. */}
                {column.date === DEMO_TODAY ? (
                  <div
                    aria-hidden="true"
                    className="bg-main-ink pointer-events-none absolute right-0 -left-px h-0.5"
                    style={{ top: offsetOf(NOW_TIME) - 1 }}
                  />
                ) : null}
                <ol>
                  {columnItems(state, column, isPublic).map((item) =>
                    item.type === "entry" ? (
                      <CalendarBlock
                        entry={item.entry}
                        isPale={isPale(item.entry)}
                        isPublic={isPublic}
                        key={item.entry.id}
                        onOpen={onOpenEntry}
                        placeName={placeName}
                      />
                    ) : (
                      <li
                        className="absolute inset-x-1"
                        key={item.start}
                        style={{ top: offsetOf(item.start) + 1, height: heightOf(item.start, item.end) - 1 }}
                      >
                        {isPublic ? (
                          <p className="text-main-ink px-1.5 py-1 text-[0.8125rem] leading-4 @[6.25rem]/column:px-2 @[13rem]/column:px-2.5">
                            <span className="block text-sm leading-[inherit] font-semibold">I lirë</span>
                            {formatTimeRange(item.start, item.end)}
                          </p>
                        ) : (
                          <FreeCellButton
                            label={`Rezervim i ri: ${placeName}, ${formatDayInText(column.date)}, ora ${item.start}`}
                            onPick={() => onPickFree(column.placeId, column.date, item.start)}
                            start={item.start}
                          />
                        )}
                      </li>
                    ),
                  )}
                </ol>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function HourColumn({ showsNow }: { showsNow: boolean }) {
  return (
    <div className="relative" style={{ height: GRID_HEIGHT }}>
      {HOURS.map((hour) => (
        <span
          className="text-muted-foreground absolute right-2 text-[0.8125rem] leading-4"
          key={hour}
          style={{ top: offsetOf(hour) + 5 }}
        >
          {hour}
        </span>
      ))}
      {showsNow ? (
        <span
          className="bg-main absolute right-0 -translate-y-1/2 rounded-md rounded-r-none px-1.5 text-[0.8125rem] leading-6 font-semibold text-(--main-foreground)"
          style={{ top: offsetOf(NOW_TIME) }}
        >
          <span className="sr-only">Ora tani </span>
          {NOW_TIME}
        </span>
      ) : null}
    </div>
  );
}

/** A free place is a dashed ring, as in the groups. It appears under the pointer, with fingers the plus is always there. */
function FreeCellButton({ label, start, onPick }: { label: string; start: string; onPick: () => void }) {
  return (
    <button
      aria-haspopup="dialog"
      aria-label={label}
      className="text-main-ink focus-visible:ring-ring focus-visible:ring-offset-card group/free active:border-main-ink active:bg-tint pointer-fine:hover:border-main-ink pointer-fine:hover:bg-tint flex size-full cursor-pointer scroll-mt-16 items-center justify-center gap-1 rounded-lg border-[1.5px] border-dashed border-transparent text-sm font-semibold transition-colors duration-100 ease-out outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
      data-play=""
      onClick={onPick}
      type="button"
    >
      <span className="flex items-center gap-1 opacity-0 transition-opacity duration-100 ease-out group-focus-visible/free:opacity-100 group-active/free:opacity-100 pointer-coarse:opacity-100 pointer-fine:group-hover/free:opacity-100">
        <Plus aria-hidden="true" className="icon-nudge size-4" />
        <span className="pointer-coarse:hidden">{start}</span>
      </span>
    </button>
  );
}
