// Dates are local ISO strings and names are written by hand. Nothing here reads the clock, the time zone or Intl,
// so the server and the browser always print the same text.

/** The demo stands still at this moment. Use it instead of `new Date()`. */
export const DEMO_NOW = "2026-12-14T16:40";
export const DEMO_TODAY = "2026-12-14";

/** 0 = Monday … 6 = Sunday, as `weekdayIndex` counts. */
export const WEEKDAYS = ["e hënë", "e martë", "e mërkurë", "e enjte", "e premte", "e shtunë", "e diel"] as const;
export const WEEKDAYS_SHORT = ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"] as const;
/** 0 = January. */
export const MONTHS = [
  "janar",
  "shkurt",
  "mars",
  "prill",
  "maj",
  "qershor",
  "korrik",
  "gusht",
  "shtator",
  "tetor",
  "nëntor",
  "dhjetor",
] as const;

const DAY_MS = 86_400_000;
const NO_BREAK_SPACE = " ";

const pad = (value: number) => String(value).padStart(2, "0");
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Accepts a date or a date with time. UTC is only a neutral calendar for the arithmetic. */
function toUtc(value: string): number {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return fromUtc(toUtc(date) + days * DAY_MS);
}

/** Whole days from `from` to `to`: "2026-12-14", "2026-12-16" → 2. Negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

export function addHours(dateTime: string, hours: number): string {
  const ms = toUtc(dateTime) + minutesOf(dateTime.slice(11)) * 60_000 + hours * 3_600_000;
  return new Date(ms).toISOString().slice(0, 16);
}

/** 0 = Monday … 6 = Sunday. */
export function weekdayIndex(date: string): number {
  return (new Date(toUtc(date)).getUTCDay() + 6) % 7;
}

/** The seven dates, Monday first, of the week that holds `date`. */
export function weekOf(date: string): string[] {
  const monday = addDays(date, -weekdayIndex(date));
  return WEEKDAYS.map((_, index) => addDays(monday, index));
}

/** "16:40" → 1000 */
export function minutesOf(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** "17:00" + 90 → "18:30". Does not wrap at midnight: "23:30" + 60 → "24:30". */
export function addMinutes(time: string, minutes: number): string {
  const total = minutesOf(time) + minutes;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** Full years on `onDate`, by default on the demo day. */
export function ageOn(birthDate: string, onDate: string = DEMO_TODAY): number {
  const years = Number(onDate.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return onDate.slice(5, 10) >= birthDate.slice(5) ? years : years - 1;
}

/** "14 dhjetor 2026" */
export function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** "14 dhjetor" */
export function formatDayMonth(value: string): string {
  const [, month, day] = value.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[month - 1]}`;
}

/** "E hënë" */
export function formatWeekday(value: string): string {
  return capitalize(WEEKDAYS[weekdayIndex(value)]);
}

/** "Hën" */
export function formatWeekdayShort(value: string): string {
  return WEEKDAYS_SHORT[weekdayIndex(value)];
}

/** "E hënë, 14 dhjetor 2026" */
export function formatLongDate(value: string): string {
  return `${formatWeekday(value)}, ${formatDate(value)}`;
}

/** "14 dhjetor 2026, ora 16:40" */
export function formatDateTime(value: string): string {
  return `${formatDate(value)}, ora ${formatTime(value)}`;
}

/** "2026-12-14T16:40" or "16:40" → "16:40" */
export function formatTime(value: string): string {
  return value.slice(-5);
}

/** "16:00–17:30" */
export function formatTimeRange(start: string, end: string): string {
  return `${start}–${end}`;
}

/** [0, 3], "16:00", "17:30" → "E hënë dhe e enjte, 16:00–17:30" */
export function formatSchedule(weekdays: readonly number[], start: string, end: string): string {
  return `${capitalize(weekdays.map((day) => WEEKDAYS[day]).join(" dhe "))}, ${formatTimeRange(start, end)}`;
}

/** [2, 6] → "mër e die". Lower case, for a short line under a name. */
export function formatWeekdaysShort(weekdays: readonly number[]): string {
  return weekdays.map((day) => WEEKDAYS_SHORT[day].toLowerCase()).join(" e ");
}

/** [2, 6], "10:00", "11:30" → "Çdo të mërkurë dhe të diel, 10:00–11:30" */
export function formatWeeklyPattern(weekdays: readonly number[], start: string, end: string): string {
  const days = weekdays.map((day) => WEEKDAYS[day].slice(2)).join(" dhe të ");
  return `Çdo të ${days}, ${formatTimeRange(start, end)}`;
}

/** "1 shtator – 31 dhjetor 2026", or with both years when they differ: "16 dhjetor 2026 – 30 qershor 2027". */
export function formatPeriod(from: string, to: string): string {
  const start = from.slice(0, 4) === to.slice(0, 4) ? formatDayMonth(from) : formatDate(from);
  return `${start} – ${formatDate(to)}`;
}

/** "2026-12" or "2026-12-14" → "dhjetor 2026" */
export function formatMonthYear(value: string): string {
  const [year, month] = value.split("-").map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

/** 0 → "sot", 1 → "pas 1 dite", 17 → "pas 17 ditësh", -2 → "para 2 ditësh". No-break space after the number. */
export function formatInDays(days: number): string {
  if (days === 0) return "sot";
  const count = Math.abs(days);
  const word = count === 1 ? "dite" : "ditësh";
  return `${days > 0 ? "pas" : "para"} ${count}${NO_BREAK_SPACE}${word}`;
}

/** 2500 → "2 500 lekë", with no-break spaces. */
export function formatMoney(amount: number): string {
  const digits = String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, NO_BREAK_SPACE);
  return `${digits}${NO_BREAK_SPACE}lekë`;
}

/** 8 → "8 vjeç" */
export function formatAge(age: number): string {
  return `${age} vjeç`;
}
