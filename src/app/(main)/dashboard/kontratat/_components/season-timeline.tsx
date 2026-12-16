"use client";

import type { CSSProperties, MouseEvent } from "react";

import { cn } from "cn";
import { Plus } from "lucide-react";

import { RENEWAL_GHOST_TEXT, SEASON_FROM, SEASON_TO, type SeasonBand, type SeasonPlace } from "@/data/qyteza/contracts";
import { addDays, DEMO_TODAY, daysBetween, formatDayMonth, MONTHS } from "@/data/qyteza/format";
import type { QytezaData } from "@/data/qyteza/types";
import { moveFocus } from "@/lib/move-focus";

import {
  BAND_BASE,
  BAND_MATERIALS,
  ConflictBadge,
  contractName,
  GHOST_MATERIAL,
  PALE,
  renewalName,
  SELECTED_FRAME,
  shortPattern,
} from "./season-status";

const SPAN = daysBetween(SEASON_FROM, SEASON_TO) + 1;

/** Where a day starts on the axis, in % of the season. */
const at = (date: string): number => (daysBetween(SEASON_FROM, date) / SPAN) * 100;

type Month = { key: string; label: string; year: number; days: number; start: number };

/** The months of the season, each as wide as its days, so a band starts exactly under its date. */
function seasonMonths(): Month[] {
  const months: Month[] = [];
  let first = SEASON_FROM;
  while (first <= SEASON_TO) {
    const [year, month] = first.split("-").map(Number);
    const next = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const last = next > SEASON_TO ? addDays(SEASON_TO, 1) : next;
    months.push({
      key: first.slice(0, 7),
      label: MONTHS[month - 1],
      year,
      days: daysBetween(first, last),
      start: at(first),
    });
    first = next;
  }
  return months;
}

const MONTH_COLUMNS = seasonMonths();
const YEARS = [...new Set(MONTH_COLUMNS.map(({ year }) => year))].map((year) => ({
  year,
  days: MONTH_COLUMNS.filter((month) => month.year === year).reduce((total, { days }) => total + days, 0),
}));
const columns = (spans: readonly { days: number }[]): CSSProperties => ({
  gridTemplateColumns: spans.map(({ days }) => `${days}fr`).join(" "),
});

const TODAY = at(DEMO_TODAY);
const isTodayInSeason = DEMO_TODAY >= SEASON_FROM && DEMO_TODAY <= SEASON_TO;

export type SeasonViewProps = {
  state: QytezaData;
  places: SeasonPlace[];
  /** The bands that match the search and the filters; the others are pale. Undefined: nothing is narrowed. */
  isMatch: (band: SeasonBand) => boolean;
  selectedId?: string;
  /** `isRenewal`: the ghost was pressed, which opens the contract that ends. */
  onSelect: (contractId: string, options: { isFromKeyboard: boolean; isRenewal: boolean }) => void;
};

const plural = (count: number) => (count === 1 ? "1 kontratë" : `${count} kontrata`);

/** One row per sports place over the season, the contracts as bands in lanes, today as a line. Drawing C. */
export function SeasonTimeline({ state, places, isMatch, selectedId, onSelect }: SeasonViewProps) {
  return (
    <div>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys only add to the buttons inside */}
      <div
        className="relative mt-2.5 grid grid-cols-[6.5rem_minmax(0,1fr)]"
        onKeyDown={(event) => moveFocus(event, "[data-contract]")}
      >
        <div
          aria-hidden="true"
          className="col-start-2 grid text-[0.8125rem] leading-5 font-semibold"
          style={columns(YEARS)}
        >
          {YEARS.map(({ year }, index) => (
            <span key={year} className={cn("pl-1", index > 0 && "border-border border-l-[1.5px] pl-1.5")}>
              {year}
            </span>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="text-muted-foreground col-start-2 grid text-[0.8125rem] leading-5"
          style={columns(MONTH_COLUMNS)}
        >
          {MONTH_COLUMNS.map(({ key, label }) => (
            <span key={key} className="border-border truncate border-l pt-0.5 pb-1.5 pl-1">
              {label}
            </span>
          ))}
        </div>

        {places.map((row) => (
          <PlaceRow
            key={row.place.id}
            row={row}
            state={state}
            isMatch={isMatch}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        ))}

        {isTodayInSeason ? (
          <div aria-hidden="true" className="relative col-start-2 h-6">
            <span
              className="text-main-ink absolute top-1.5 -translate-x-1/2 text-xs leading-4 font-bold whitespace-nowrap"
              style={{ left: `${TODAY}%` }}
            >
              Sot, {formatDayMonth(DEMO_TODAY)}
            </span>
          </div>
        ) : null}
      </div>
      <Legend />
    </div>
  );
}

function PlaceRow({
  row,
  state,
  isMatch,
  selectedId,
  onSelect,
}: {
  row: SeasonPlace;
  state: QytezaData;
  isMatch: SeasonViewProps["isMatch"];
  selectedId?: string;
  onSelect: SeasonViewProps["onSelect"];
}) {
  const { place, contracts, lanes, bands } = row;
  const nameId = `sezoni-${place.id}`;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for the fields of a form, this is one place of the season
    <div role="group" aria-labelledby={nameId} className="col-span-2 grid grid-cols-subgrid">
      <div className="border-border border-t pt-2.5 pr-2 pl-1 text-[0.9375rem] leading-5">
        <span id={nameId} className="font-semibold">
          {place.name}
        </span>
        <span aria-hidden="true" className="text-muted-foreground block text-[0.8125rem]">
          {contracts > 0 ? plural(contracts) : " "}
        </span>
      </div>
      <div className="border-border relative border-t py-1.5">
        <MonthLines />
        {lanes === 0 ? (
          <p className="text-muted-foreground relative flex h-12 items-center pl-2.5">Pa kontrata</p>
        ) : (
          Array.from({ length: lanes }, (_, lane) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a lane is only its place in the row
            <div key={lane} className="relative my-0.5 h-12">
              {bands
                .filter((band) => band.lane === lane)
                .map((band) => (
                  <Band
                    key={`${band.kind}-${band.contract.id}`}
                    band={band}
                    state={state}
                    isPale={!isMatch(band)}
                    isSelected={band.kind === "contract" && band.contract.id === selectedId}
                    onSelect={onSelect}
                  />
                ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** The lines between the months and the line of today, under the bands. */
function MonthLines() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {MONTH_COLUMNS.slice(1).map(({ key, start }) => (
        <span key={key} className="bg-border absolute inset-y-0 w-px" style={{ left: `${start}%` }} />
      ))}
      {isTodayInSeason ? (
        <span className="bg-main-ink absolute -inset-y-px z-1 w-0.5 -translate-x-1/2" style={{ left: `${TODAY}%` }} />
      ) : null}
    </div>
  );
}

function Band({
  band,
  state,
  isPale,
  isSelected,
  onSelect,
}: {
  band: SeasonBand;
  state: QytezaData;
  isPale: boolean;
  isSelected: boolean;
  onSelect: SeasonViewProps["onSelect"];
}) {
  const { contract } = band;
  const isRenewal = band.kind === "renewal";
  const conflicts = band.kind === "contract" ? band.conflicts : 0;
  // A day more, so a band that ends on the last day of a month reaches the line of the next.
  const left = at(band.from);
  const width = at(addDays(band.to, 1)) - left;
  const select = (event: MouseEvent<HTMLButtonElement>) =>
    onSelect(contract.id, { isFromKeyboard: event.detail === 0, isRenewal });

  return (
    // The page under a pale band, so the lines of the months do not run through its text.
    <span
      className={cn("absolute inset-y-0 z-2 rounded-[0.625rem]", isPale && "bg-background")}
      style={{ left: `${left}%`, width: `${width}%` }}
    >
      <button
        type="button"
        data-contract={contract.id}
        {...(isRenewal ? { "data-renewal": "" } : {})}
        aria-label={isRenewal ? renewalName(contract) : contractName(state, contract)}
        aria-pressed={isRenewal ? undefined : isSelected}
        onClick={select}
        className={cn(
          BAND_BASE,
          "relative block size-full overflow-hidden rounded-[inherit] text-left whitespace-nowrap",
          isRenewal
            ? cn(GHOST_MATERIAL, "flex items-center gap-1.5 px-3 text-sm")
            : cn(BAND_MATERIALS[contract.status], "px-2.25 py-1.25 leading-4.5", conflicts > 0 && "pr-11"),
          isSelected && SELECTED_FRAME,
          isPale && PALE,
        )}
      >
        {isRenewal ? (
          <>
            <Plus aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.4} />
            <span className="truncate">{RENEWAL_GHOST_TEXT}</span>
          </>
        ) : (
          <>
            <span className="block truncate text-sm font-semibold">{contract.party.name}</span>
            <span className="text-muted-foreground block truncate text-[0.8125rem]">{shortPattern(contract)}</span>
            {conflicts > 0 ? <ConflictBadge count={conflicts} /> : null}
          </>
        )}
      </button>
    </span>
  );
}

/** The grounds of the bands without their hover. */
const SWATCHES = {
  active:
    "bg-[color-mix(in_oklab,var(--main)_24%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_62%,var(--card))]",
  soft: "bg-[color-mix(in_oklab,var(--main)_9%,var(--card))] shadow-[inset_0_0_0_1.5px_var(--main-ink)] dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))]",
  preparation: "border-[1.5px] border-dashed border-main-ink",
} as const;

/** In words, so the materials are learnt once. The names of the bands say the same to a screen reader. */
function Legend() {
  const swatch = "block h-3.5 w-5.5 rounded-[0.3125rem]";
  return (
    <p
      aria-hidden="true"
      className="text-muted-foreground mt-6 flex flex-wrap gap-x-4.5 gap-y-2 pl-1 text-sm leading-5"
    >
      <span className="inline-flex items-center gap-1.75">
        <i className={cn(swatch, SWATCHES.active)} />
        Aktive
      </span>
      <span className="inline-flex items-center gap-1.75">
        <i className={cn(swatch, SWATCHES.soft)} />
        Në kontroll ose e miratuar
      </span>
      <span className="inline-flex items-center gap-1.75">
        <i className={cn(swatch, SWATCHES.preparation)} />
        Në përgatitje
      </span>
      <span className="inline-flex items-center gap-1.75">
        <i className="bg-foreground text-background rounded-lg px-1.5 text-[0.6875rem] leading-4.5 font-bold not-italic">
          ≠
        </i>
        Me konflikt
      </span>
    </p>
  );
}
