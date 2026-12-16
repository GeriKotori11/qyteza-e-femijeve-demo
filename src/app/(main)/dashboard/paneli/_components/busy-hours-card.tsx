import { cn } from "cn";

import { formatWeekdayShort } from "@/data/qyteza/format";
import { busiestHours, takenByHour, type Week } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";

import motion from "./motion.module.css";
import { NothingHere, PanelCard } from "./panel-card";
import { formatDay, formatOnHour, formatRange, plural } from "./texts";
import { markProps, TipArea, TipRow, TipTitle } from "./tip-area";
import { turn } from "./use-enter";

/** One hue, light for one place and deep for five or more. An empty hour is the colour of the paper. */
const STEPS = [
  "bg-background",
  "bg-(--heat-1) text-(--on-heat)",
  "bg-(--heat-2) text-(--on-heat)",
  "bg-(--heat-3) text-(--on-heat)",
  "bg-(--heat-4) text-(--on-heat-strong)",
  "bg-(--heat-5) text-(--on-heat-strong)",
];
const stepOf = (taken: number): string => STEPS[Math.min(taken, STEPS.length - 1)];

const hourText = (hour: number): string => `ora ${hour}:00–${hour + 1}:00`;

/** At which hours the places are taken at the same time. Counted, not in percent: the opening hours are not known. */
export function BusyHoursCard({ week, className }: { week: Week; className?: string }) {
  const state = useQyteza();
  const days = takenByHour(state, week);
  const busiest = busiestHours(days);
  const all = state.places.length;
  const [{ hours }] = days;

  return (
    <PanelCard
      title="Kur janë zënë ambientet"
      note={formatRange(week)}
      link={{ href: "/dashboard/ambientet", text: "Kalendari" }}
      filter={week.from}
      className={className}
    >
      {busiest ? (
        <>
          <TipArea
            label="Sa ambiente janë zënë në çdo orë të javës"
            columns={hours.length}
            className="mt-2.5"
            renderTip={(id) => {
              const [date, hour] = id.split(" ");
              const taken = days
                .find((day) => day.date === date)
                ?.hours.find((item) => item.hour === Number(hour))?.taken;
              return (
                <>
                  <TipTitle>{formatDay(date)}</TipTitle>
                  <TipRow label={hourText(Number(hour))} value={`${taken} nga ${all}`} />
                </>
              );
            }}
          >
            {/* A real table, so it can also be read cell by cell. */}
            <table className="w-full table-fixed border-separate border-spacing-x-0.5 border-spacing-y-0.75 text-center text-[0.9375rem] @[34rem]/card:border-spacing-x-0.75">
              <thead>
                <tr className="text-muted-foreground text-[0.8125rem] @[25rem]/card:text-sm">
                  <td className="w-8.5 @[25rem]/card:w-10" />
                  {hours.map(({ hour }) => (
                    <th key={hour} scope="col" className="h-5 p-0 font-normal">
                      {hour}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((day, row) => (
                  <tr key={day.date}>
                    <th scope="row" className="p-0 text-left font-medium">
                      {formatWeekdayShort(day.date)}
                    </th>
                    {day.hours.map(({ hour, taken }, column) => (
                      <td key={hour} className="h-9.5 p-0">
                        <span
                          {...markProps(
                            `${day.date} ${hour}`,
                            `${formatDay(day.date)}, ${hourText(hour)}: ${taken} nga ${plural(all, "ambient", "ambiente")}`,
                            row === 0 && column === 0,
                          )}
                          // A wave from the top left. The empty hours are the ground and stand there.
                          style={turn(row + column)}
                          className={cn(
                            taken > 0 && motion.cell,
                            "hover:ring-foreground focus-visible:ring-foreground grid size-full place-items-center rounded-md font-medium outline-none hover:ring-2 focus-visible:ring-2 @[34rem]/card:rounded-lg",
                            stepOf(taken),
                          )}
                        >
                          {taken > 0 ? taken : null}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </TipArea>
          <div className="text-muted-foreground mt-auto grid gap-1.5 pt-3.5 text-sm leading-5">
            <div aria-hidden="true" className="flex items-center gap-0.75 whitespace-nowrap">
              <span className="mr-1.5">1 ambient</span>
              {STEPS.slice(1).map((step) => (
                <span key={step} className={cn("h-4 w-3.5 rounded-[0.3125rem] @[18rem]/card:w-6.5", step)} />
              ))}
              <span className="ml-1.5">5 e më shumë</span>
            </div>
            <p>{busiestText(busiest, all)}</p>
          </div>
        </>
      ) : (
        <NothingHere>Në këtë javë nuk ka orë të zëna.</NothingHere>
      )}
    </PanelCard>
  );
}

/** At most two hours by name. */
function busiestText({ taken, at }: NonNullable<ReturnType<typeof busiestHours>>, all: number): string {
  const when = at.length <= 2 ? at.map(formatOnHour).join(" dhe ") : "në disa orë të javës";
  return `Më së shumti ${taken} nga ${plural(all, "ambient", "ambiente")} brenda së njëjtës orë, ${when}.`;
}
