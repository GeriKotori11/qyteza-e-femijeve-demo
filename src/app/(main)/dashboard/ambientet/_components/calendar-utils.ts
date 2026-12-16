import {
  addMinutes,
  DEMO_NOW,
  DEMO_TODAY,
  formatDate,
  formatDayMonth,
  formatTimeRange,
  formatWeekday,
  minutesOf,
} from "@/data/qyteza/format";
import { DAY_END, DAY_START, entriesFor, findConflict, isValidSlot, type TimeSlot } from "@/data/qyteza/selectors";
import { BOOKING_STATUS_LABELS, type CalendarEntry, ENTRY_KIND_LABELS, type QytezaData } from "@/data/qyteza/types";

export type CalendarView = "day" | "week";

/** One column of the grid: a place on a day. */
export type CalendarColumn = { placeId: string; date: string; title: string; today?: string; subtitle?: string };

/** Four lines of a block fit in an hour, and 14:00–22:00 fits in the window of a desk screen. */
export const HOUR_HEIGHT = 76;
export const DAY_MINUTES = minutesOf(DAY_END) - minutesOf(DAY_START);
export const GRID_HEIGHT = (DAY_MINUTES / 60) * HOUR_HEIGHT;
export const HOURS = Array.from({ length: DAY_MINUTES / 60 }, (_, index) => addMinutes(DAY_START, index * 60));

const STEP = 30;
export const START_TIMES = Array.from({ length: DAY_MINUTES / STEP }, (_, index) =>
  addMinutes(DAY_START, index * STEP),
);

export const offsetOf = (time: string): number => ((minutesOf(time) - minutesOf(DAY_START)) / 60) * HOUR_HEIGHT;
export const heightOf = (start: string, end: string): number => offsetOf(end) - offsetOf(start);

export const isPast = (date: string, time: string): boolean => `${date}T${time}` < DEMO_NOW;

/** "e martë, 15 dhjetor": for the middle of a sentence. */
export const formatDayInText = (date: string): string =>
  `${formatWeekday(date).toLowerCase()}, ${formatDayMonth(date)}`;

/** "E martë, 15 dhjetor, ora 17:00–18:00" */
export const formatSlot = ({ date, start, end }: Pick<TimeSlot, "date" | "start" | "end">): string =>
  `${formatWeekday(date)}, ${formatDayMonth(date)}, ora ${formatTimeRange(start, end)}`;

/** "14–20 dhjetor 2026", or longer when the week crosses a month or a year. */
export function formatWeekRange(from: string, to: string): string {
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8))}–${formatDate(to)}`;
  if (from.slice(0, 4) === to.slice(0, 4)) return `${formatDayMonth(from)} – ${formatDate(to)}`;
  return `${formatDate(from)} – ${formatDate(to)}`;
}

/** The third line of a block: the booking status, or the kind for everything else. */
export const entryNote = (entry: CalendarEntry): string =>
  entry.kind === "booking" ? BOOKING_STATUS_LABELS[entry.booking.status] : ENTRY_KIND_LABELS[entry.kind];

export const entryElementId = (entryId: string): string => `hyrje-${entryId}`;

export type FreeCell = { start: string; end: string };

/**
 * At most one free cell per hour. It starts on the hour, or on the half when only the second half is free, and stops
 * where the next entry begins. Hours that already started are left out.
 */
export function freeCells(entries: CalendarEntry[], date: string): FreeCell[] {
  return HOURS.flatMap((hour) => {
    const hourEnd = addMinutes(hour, 60);
    const start = [hour, addMinutes(hour, STEP)].find((time) => {
      const stepEnd = addMinutes(time, STEP);
      return !isPast(date, time) && !entries.some((entry) => entry.start < stepEnd && time < entry.end);
    });
    if (!start) return [];
    const next = entries.find((entry) => entry.start >= start);
    return [{ start, end: next && next.start < hourEnd ? next.start : hourEnd }];
  });
}

/** The free cells that touch, joined: "17:00–22:00" instead of five hours. */
export function freeStretches(entries: CalendarEntry[], date: string): FreeCell[] {
  const stretches: FreeCell[] = [];
  for (const cell of freeCells(entries, date)) {
    const last = stretches.at(-1);
    if (last?.end === cell.start) last.end = cell.end;
    else stretches.push({ ...cell });
  }
  return stretches;
}

export type BookingPrefill = { placeId: string; date: string; start: string; minutes: number };

/** One hour when it fits, half an hour when the next entry or the end of the day is closer. */
export function prefillAt(state: QytezaData, placeId: string, date: string, start: string): BookingPrefill {
  const slot = { placeId, date, start, end: addMinutes(start, 60) };
  const fits = isValidSlot(slot) && !findConflict(state, slot);
  return { placeId, date, start, minutes: fits ? 60 : STEP };
}

/** For the toolbar button: the first free cell of the day shown, never a day in the past. */
export function firstFreePrefill(state: QytezaData, placeId: string, shownDate: string): BookingPrefill {
  const date = shownDate < DEMO_TODAY ? DEMO_TODAY : shownDate;
  const [cell] = freeCells(entriesFor(state, placeId, date), date);
  return prefillAt(state, placeId, date, cell?.start ?? DAY_START);
}
