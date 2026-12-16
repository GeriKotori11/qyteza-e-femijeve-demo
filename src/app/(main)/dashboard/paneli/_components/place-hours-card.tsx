import type { CSSProperties } from "react";

import { cn } from "cn";

import { COLUMN_ORDER, hoursByPlace, type PlaceHours, type Week } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";
import { ENTRY_KIND_LABELS } from "@/data/qyteza/types";

import { KIND_FILLS } from "./kind-look";
import { KindSign } from "./kind-sign";
import motion from "./motion.module.css";
import { Legend, LegendItem, NothingHere, PanelCard } from "./panel-card";
import { formatHours, formatRange } from "./texts";
import { markProps, TipArea, TipRow, TipTitle } from "./tip-area";
import { turn } from "./use-enter";

/** The highest column in px. The lying ones of a narrow card are at least this long. */
const COLUMN_HEIGHT = 254;
const BAR_LENGTH = 230;
/** A number needs this much of its part: its line in a column, its width and some air in a lying one. */
const NUMBER_HEIGHT = 18;
const numberWidth = (text: string): number => text.length * 8 + 6;

/** Hours and what took them. Never how full a place is: its opening hours are not known. */
export function PlaceHoursCard({ week, className }: { week: Week; className?: string }) {
  const places = hoursByPlace(useQyteza(), week);
  const most = Math.max(...places.map(({ total }) => total));

  return (
    <PanelCard
      title="Orët në çdo ambient"
      note={formatRange(week)}
      link={{ href: "/dashboard/ambientet", text: "Kalendari" }}
      filter={week.from}
      className={className}
    >
      {most > 0 ? (
        <>
          <TipArea
            label="Orët në çdo ambient sipas llojit"
            className="mt-3"
            renderTip={(id) => <PlaceTip place={places.find((place) => place.id === id)} />}
          >
            {/* Columns from one floor. In a narrow card the same parts lie under the name of their place. */}
            <ul className="grid gap-3 @[25rem]/card:grid-cols-8 @[25rem]/card:grid-rows-[auto_auto] @[25rem]/card:gap-0">
              {places.map((place, index) => (
                <li
                  key={place.id}
                  className="text-sm @[25rem]/card:row-span-2 @[25rem]/card:grid @[25rem]/card:grid-rows-subgrid"
                  style={{ "--share": place.total / most } as CSSProperties}
                >
                  <p className="mb-1 leading-5 font-semibold @[25rem]/card:order-2 @[25rem]/card:mt-2 @[25rem]/card:mb-0 @[25rem]/card:pr-1">
                    {place.name}
                  </p>
                  <div className="@[25rem]/card:border-main-ink flex items-center gap-2 @[25rem]/card:flex-col-reverse @[25rem]/card:items-start @[25rem]/card:justify-start @[25rem]/card:gap-1 @[25rem]/card:border-b-2">
                    <PlaceBar place={place} most={most} order={index} />
                    <span
                      aria-hidden="true"
                      style={turn(index)}
                      className={cn(
                        motion.total,
                        "text-[0.9375rem] leading-4.5 font-semibold @[25rem]/card:w-11.5 @[25rem]/card:text-center",
                      )}
                    >
                      {formatHours(place.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </TipArea>
          <Legend className="mt-auto @sm/card:grid @sm/card:grid-cols-[repeat(3,auto)] @sm/card:justify-between">
            {COLUMN_ORDER.map((kind) => (
              <LegendItem key={kind} sign={<KindSign kind={kind} />}>
                {ENTRY_KIND_LABELS[kind]}
              </LegendItem>
            ))}
          </Legend>
        </>
      ) : (
        <NothingHere>Në këtë javë nuk ka orë të zëna.</NothingHere>
      )}
    </PanelCard>
  );
}

const partsText = ({ kinds }: PlaceHours): string =>
  kinds.map(({ kind, hours }) => `${ENTRY_KIND_LABELS[kind]} – ${formatHours(hours)}`).join(", ");

function PlaceBar({ place, most, order }: { place: PlaceHours; most: number; order: number }) {
  const { id, name, total, kinds } = place;
  const text = total > 0 ? `${name}, ${formatHours(total)} orë: ${partsText(place)}` : `${name}: asnjë orë`;

  return (
    <span
      {...markProps(id, text, order === 0)}
      className="focus-visible:ring-ring focus-visible:ring-offset-card block h-7 w-[calc(var(--share)*(100%-3.5rem))] min-w-1 rounded-r-[0.6875rem] outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-offset-2 @[25rem]/card:h-[calc(var(--share)*254px)] @[25rem]/card:w-11.5 @[25rem]/card:rounded-t-[0.6875rem] @[25rem]/card:rounded-br-none"
    >
      {/* What grows is inside, so that the focus ring around it is never cut. */}
      <span
        style={turn(order)}
        className={cn(
          motion.bar,
          "flex size-full gap-0.5 overflow-hidden rounded-[inherit] @[25rem]/card:flex-col-reverse",
        )}
      >
        {kinds.map(({ kind, hours }) => {
          const number = formatHours(hours);
          // The only part says the same as the total beside it.
          const isOwn = kinds.length > 1;
          const fitsColumn = isOwn && (hours / most) * COLUMN_HEIGHT - 2 >= NUMBER_HEIGHT;
          const fitsBar = isOwn && (hours / most) * BAR_LENGTH - 2 >= numberWidth(number);
          return (
            <span
              key={kind}
              style={{ flex: `${hours} 1 0` }}
              className={cn(
                "grid min-h-0 min-w-0 place-items-center text-sm leading-none font-medium",
                KIND_FILLS[kind],
              )}
            >
              <span className={cn(!fitsBar && "@max-[25rem]/card:hidden", !fitsColumn && "@[25rem]/card:hidden")}>
                {number}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

function PlaceTip({ place }: { place: PlaceHours | undefined }) {
  if (!place) return null;
  return (
    <>
      <TipTitle>
        {place.name}, {formatHours(place.total)} orë
      </TipTitle>
      {place.kinds.map(({ kind, hours }) => (
        <TipRow
          key={kind}
          sign={<KindSign kind={kind} className="size-5 rounded-[0.375rem]" />}
          label={ENTRY_KIND_LABELS[kind]}
          value={formatHours(hours)}
        />
      ))}
    </>
  );
}
