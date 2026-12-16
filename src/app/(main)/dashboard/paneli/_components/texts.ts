import { formatDayMonth, formatWeekday } from "@/data/qyteza/format";
import type { Week } from "@/data/qyteza/overview";

/** Never at the end of a line without its word. */
export const counted = (count: number, text: string): string => `${count}\u00a0${text}`;

export const plural = (count: number, one: string, other: string): string => counted(count, count === 1 ? one : other);

/** 88.75 → "88,75" */
export const formatHours = (hours: number): string => String(Math.round(hours * 100) / 100).replace(".", ",");

/** "14–20 dhjetor", or "30 nëntor – 6 dhjetor" */
export function formatRange({ from, to }: Week): string {
  if (from === to) return formatDayMonth(to);
  if (from.slice(0, 7) === to.slice(0, 7)) return `${Number(from.slice(8))}–${formatDayMonth(to)}`;
  return `${formatDayMonth(from)} – ${formatDayMonth(to)}`;
}

/** "që nga 11 dhjetori": after "nga" the month has its ending. */
export function formatSince(date: string): string {
  const day = formatDayMonth(date);
  return `që nga ${day}${day.endsWith("k") ? "u" : "i"}`;
}

/** "E hënë, 7 dhjetor" */
export const formatDay = (date: string): string => `${formatWeekday(date)}, ${formatDayMonth(date)}`;

const ON_WEEKDAY: Record<string, string> = {
  "E hënë": "të hënën",
  "E martë": "të martën",
  "E mërkurë": "të mërkurën",
  "E enjte": "të enjten",
  "E premte": "të premten",
  "E shtunë": "të shtunën",
  "E diel": "të dielën",
};

/** "të mërkurën në orën 9" */
export const formatOnHour = ({ date, hour }: { date: string; hour: number }): string =>
  `${ON_WEEKDAY[formatWeekday(date)]} në orën ${hour}`;

/** "i lirë", "të lira": the places of a group. */
export const freeText = (count: number): string => plural(count, "i lirë", "të lira");
