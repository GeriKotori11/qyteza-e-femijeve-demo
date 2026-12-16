import type { CSSProperties } from "react";

import { cn } from "cn";

import { courseProps } from "@/components/qyteza/course-symbol";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { DEMO_NOW, DEMO_TODAY, formatTime } from "@/data/qyteza/format";
import { entriesFor } from "@/data/qyteza/selectors";
import type { CalendarEntry, QytezaData } from "@/data/qyteza/types";

import { type CalendarColumn, GRID_HEIGHT, HOURS, heightOf, offsetOf } from "./calendar-utils";

const NOW_TIME = formatTime(DEMO_NOW);
const TICKS = HOURS.filter((_, index) => index % 4 === 0);

/** The day lies on its side here, so the heights of the calendar become widths. */
const across = (height: number): string => `${(height / GRID_HEIGHT) * 100}%`;

type DayStripsProps = {
  id: string;
  state: QytezaData;
  columns: CalendarColumn[];
  label: string;
  isPublic: boolean;
  isChosen: (column: CalendarColumn) => boolean;
  isPale: (entry: CalendarEntry) => boolean;
  onChoose: (column: CalendarColumn) => void;
};

const keyOf = ({ placeId, date }: CalendarColumn): string => `${placeId} ${date}`;

/**
 * Where the columns do not fit side by side, each one is a strip: white is free, filled is taken, a ring is held. The
 * chosen strip stands below hour by hour, with its words.
 */
export function DayStrips({ id, state, columns, label, isPublic, isChosen, isPale, onChoose }: DayStripsProps) {
  const chosen = columns.find(isChosen);
  return (
    <div id={id} className="col-span-full flex flex-col gap-1 @[44rem]/calendar:hidden">
      <div aria-hidden="true" className="grid grid-cols-[9.25rem_minmax(0,1fr)] gap-x-3 px-3">
        <div className="text-muted-foreground relative col-start-2 h-5 text-[0.8125rem] leading-5">
          {TICKS.map((hour) => (
            <span className="absolute -translate-x-1/2" key={hour} style={{ left: across(offsetOf(hour)) }}>
              {hour}
            </span>
          ))}
        </div>
      </div>
      <ToggleGroup
        aria-label={label}
        className="w-full gap-0.5"
        onValueChange={(next) => {
          const column = columns.find((item) => keyOf(item) === next);
          if (column) onChoose(column);
        }}
        orientation="vertical"
        type="single"
        value={chosen ? keyOf(chosen) : ""}
      >
        {columns.map((column) => (
          <ToggleGroupItem
            className="hover:bg-tint/50 data-[state=on]:bg-tint! data-[state=on]:text-main-ink focus-visible:ring-ring grid h-11 w-full grid-cols-[9.25rem_minmax(0,1fr)] gap-x-3 rounded-xl px-3 text-left text-[0.9375rem] font-normal transition-colors duration-150 ease-out focus-visible:border-transparent focus-visible:ring-2 data-[state=on]:font-semibold"
            key={keyOf(column)}
            value={keyOf(column)}
          >
            <span className="truncate">
              <span className="font-semibold">{column.title}</span>
              {column.subtitle ? (
                <span className="ml-1.5 font-normal">
                  {column.today ? `${column.today}, ` : null}
                  {column.subtitle}
                </span>
              ) : null}
            </span>
            <Strip entries={entriesFor(state, column.placeId, column.date)} {...{ column, isPublic, isPale }} />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

type StripProps = Pick<DayStripsProps, "isPublic" | "isPale"> & { entries: CalendarEntry[]; column: CalendarColumn };

function Strip({ entries, column, isPublic, isPale }: StripProps) {
  const isToday = column.date === DEMO_TODAY;
  return (
    <span aria-hidden="true" className="relative h-4.5">
      <span className="bg-card ring-input/70 absolute inset-0 overflow-hidden rounded-[6px] ring-1">
        {entries.map((entry) => {
          const isHeld = !isPublic && entry.kind === "booking" && entry.booking.status !== "confirmed";
          const courseId = isPublic ? undefined : entry.courseId;
          const place: CSSProperties = {
            left: across(offsetOf(entry.start)),
            width: across(heightOf(entry.start, entry.end)),
          };
          return (
            <span
              className={cn(
                "absolute inset-y-0.5 rounded-[4px]",
                isHeld && "ring-main-ink ring-[1.5px] ring-inset",
                !isHeld && (courseId ? "bg-course" : "bg-main-ink/55"),
                isPale(entry) && "opacity-40",
              )}
              key={entry.id}
              style={{ ...(courseId ? courseProps(courseId).style : undefined), ...place }}
            />
          );
        })}
      </span>
      {isToday ? (
        <span
          className="bg-main-ink ring-card absolute -inset-y-1 w-0.5 rounded-full ring-1"
          style={{ left: across(offsetOf(NOW_TIME)) }}
        />
      ) : null}
    </span>
  );
}
