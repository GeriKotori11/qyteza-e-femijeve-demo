import { addDays, DEMO_TODAY, formatDate, formatDayMonth, formatTime } from "@/data/qyteza/format";

/** A moment in a list: "Sot, 15:10", "Dje, 20:02", "11 dhjetor, 16:44". Use `formatDateTime` where it is a record. */
export function formatMoment(value: string): string {
  return `${formatNearDate(value)}, ${formatTime(value)}`;
}

/** Shorter, where many stand under each other: the hour only for today and yesterday. "Sot, 15:10", "11 dhjetor". */
export function formatShortMoment(value: string): string {
  return value.slice(0, 10) >= addDays(DEMO_TODAY, -1) ? formatMoment(value) : formatNearDate(value);
}

function formatNearDate(value: string): string {
  const date = value.slice(0, 10);
  if (date === DEMO_TODAY) return "Sot";
  if (date === addDays(DEMO_TODAY, -1)) return "Dje";
  if (date === addDays(DEMO_TODAY, 1)) return "Nesër";
  return date.slice(0, 4) === DEMO_TODAY.slice(0, 4) ? formatDayMonth(value) : formatDate(value);
}
