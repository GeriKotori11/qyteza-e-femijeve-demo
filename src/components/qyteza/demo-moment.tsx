import { DEMO_NOW, formatDateTime, formatWeekday } from "@/data/qyteza/format";

/** Under the title of every inside page: each "today" and "yesterday" on it counts from this moment. */
export function DemoMoment() {
  return (
    <p>
      <time dateTime={DEMO_NOW}>
        {formatWeekday(DEMO_NOW)}, {formatDateTime(DEMO_NOW)}
      </time>
    </p>
  );
}
