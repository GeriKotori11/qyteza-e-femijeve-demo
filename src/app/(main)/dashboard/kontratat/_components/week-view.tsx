"use client";

import { type CSSProperties, type ReactNode, useId, useState } from "react";

import { cn } from "cn";

import { StepButtons } from "@/components/qyteza/step-buttons";
import {
  type ContractConflict,
  contractConflicts,
  contractDates,
  formatDayMonthSubject,
  freeSuggestion,
  isFutureSlot,
} from "@/data/qyteza/contracts";
import {
  addDays,
  DEMO_NOW,
  DEMO_TODAY,
  formatDayMonth,
  formatTime,
  formatTimeRange,
  minutesOf,
  WEEKDAYS,
  WEEKDAYS_SHORT,
  weekdayIndex,
  weekOf,
} from "@/data/qyteza/format";
import { DAY_END, DAY_START, getPlace } from "@/data/qyteza/selectors";
import { type QytezaState, useQyteza } from "@/data/qyteza/store";
import {
  BOOKING_STATUS_LABELS,
  type ClockTime,
  type Contract,
  type ContractSlot,
  ENTRY_KIND_LABELS,
  type IsoDate,
} from "@/data/qyteza/types";

import { slotTime, toastDone, toastFailed, toastMoved } from "./contract-toasts";
import { FreeSlot, HOUR_HEIGHT, type Lane, OtherBlock, type OtherItem, OwnBlock, placeOf } from "./week-view-blocks";

const mondayOf = (date: IsoDate): IsoDate => weekOf(date)[0];
const NOW_TIME = formatTime(DEMO_NOW);
const HOUR_LINES = `repeating-linear-gradient(to bottom, var(--border) 0 1px, transparent 1px ${HOUR_HEIGHT}px)`;
const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);
const overlaps = (a: { start: ClockTime; end: ClockTime }, b: { start: ClockTime; end: ClockTime }): boolean =>
  a.start < b.end && b.start < a.end;

/** "java e 14–20 dhjetorit", or "java e 28 dhjetorit – 3 janarit" when it crosses a month. */
function weekWords(from: IsoDate, to: IsoDate): string {
  if (from.slice(0, 7) === to.slice(0, 7)) return `java e ${Number(from.slice(8))}–${formatDayMonthSubject(to)}t`;
  return `java e ${formatDayMonthSubject(from)}t – ${formatDayMonthSubject(to)}t`;
}

/** "e mërkurë 16": how an entry starts in words, the day of the column. */
const dayWords = (date: IsoDate): string => `${WEEKDAYS[weekdayIndex(date)]} ${Number(date.slice(8))}`;

/** The week that answers first: the first open conflict, else the next date that has not begun. */
function firstWeek(state: QytezaState, contract: Contract, conflicts: readonly ContractConflict[]): IsoDate {
  const coming = contractDates(contract, state.holidays).find(({ slot }) => isFutureSlot(slot));
  return mondayOf(conflicts[0]?.slot.date ?? coming?.slot.date ?? DEMO_TODAY);
}

/** The hours that matter: the dates of this contract and the free time in the week, an hour around them. */
function hoursOf(times: readonly { start: ClockTime; end: ClockTime }[]): { from: number; to: number } {
  const first = Math.min(...times.map(({ start }) => minutesOf(start)));
  const last = Math.max(...times.map(({ end }) => minutesOf(end)));
  const from = Math.max(minutesOf(DAY_START) / 60, Math.floor(first / 60) - 1);
  const to = Math.min(minutesOf(DAY_END) / 60, Math.ceil(last / 60) + 1);
  // Three hours at least, so a short date still has a day around it.
  return to - from >= 3 ? { from, to } : { from, to: Math.min(minutesOf(DAY_END) / 60, from + 3) };
}

/** What already holds the place in the week: the calendar, and the dates of other approved contracts. */
function othersIn(state: QytezaState, contract: Contract, days: readonly IsoDate[]): (OtherItem & { date: IsoDate })[] {
  const fromCalendar = state.calendar
    .filter((entry) => entry.placeId === contract.placeId && days.includes(entry.date))
    .filter((entry) => entry.contractId !== contract.id)
    .map((entry) => ({
      id: entry.id,
      date: entry.date,
      kind: entry.kind,
      title: entry.title,
      start: entry.start,
      end: entry.end,
      ...(entry.kind === "course" ? { courseId: entry.courseId } : {}),
      ...(entry.kind === "booking" ? { bookingStatus: entry.booking.status } : {}),
    }));
  // Active contracts are in the calendar already; an approved one holds its dates before it is.
  const approved = state.contracts
    .filter((other) => other.id !== contract.id && other.placeId === contract.placeId && other.status === "approved")
    .flatMap((other) =>
      contractDates(other, state.holidays)
        .filter(({ slot }) => days.includes(slot.date))
        .map(({ slot }) => ({
          id: `${other.id}-${slot.date}`,
          date: slot.date,
          kind: "contract" as const,
          title: other.party.name,
          start: slot.start,
          end: slot.end,
        })),
    );
  return [...fromCalendar, ...approved];
}

/** "Zhvendos 16 dhjetorin këtu: e enjte, 17 dhjetor, 10:00–11:30" */
const freeLabel = (date: IsoDate, to: ContractSlot): string =>
  `Zhvendos ${formatDayMonthSubject(date)}n këtu: ${WEEKDAYS[weekdayIndex(to.date)]}, ${formatDayMonth(to.date)}, ${slotTime(to)}`;

/** One block of a day column, in time order so the Tab key walks down the day. */
type DayItem = {
  start: ClockTime;
  slot: { start: ClockTime; end: ClockTime };
  lane: Lane;
  render: (style: CSSProperties, lane: Lane) => ReactNode;
};

function otherLabel(item: OtherItem & { date: IsoDate }): string {
  const kind = ENTRY_KIND_LABELS[item.kind].toLowerCase();
  const state = item.bookingStatus ? `, ${lowerFirst(BOOKING_STATUS_LABELS[item.bookingStatus])}` : "";
  return `${dayWords(item.date)}, ${formatTimeRange(item.start, item.end)}, ${kind}${state}: ${item.title}`;
}

type WeekViewProps = { state: QytezaState; contract: Contract };

/**
 * "Fusha 2, java e 14–20 dhjetorit" (spec §4.2): one week of the place under the season, for a contract in check or
 * approved. Its dates are framed, ≠ where they clash; the suggested free time of each open conflict is a dashed slot
 * that moves the date in one press. Not on a phone: there the conflict cards carry the hour strip.
 */
export function WeekView({ state, contract }: WeekViewProps) {
  const titleId = useId();
  const conflicts = contractConflicts(state, contract);
  const [monday, setMonday] = useState(() => firstWeek(state, contract, conflicts));

  const days = weekOf(monday);
  const sunday = days[6];
  const place = getPlace(state, contract.placeId);
  const firstMonday = mondayOf(contract.from < DEMO_TODAY ? contract.from : DEMO_TODAY);
  const lastMonday = mondayOf(contract.to);

  const clashing = new Set(conflicts.map(({ date }) => date));
  const own = contractDates(contract, state.holidays).filter(({ slot }) => days.includes(slot.date));
  const free = conflicts.flatMap((conflict) => {
    const to = freeSuggestion(state, contract, conflict.date);
    return to && days.includes(to.date) ? [{ conflict, to }] : [];
  });
  const others = othersIn(state, contract, days);
  const hours = hoursOf([
    { start: contract.start, end: contract.end },
    ...own.map(({ slot }) => slot),
    ...free.map(({ to }) => to),
  ]);
  const hourLabels = Array.from({ length: hours.to - hours.from }, (_, index) => hours.from + index);

  /** The same move and the same toast as "Zhvendos datën" on the card. */
  function moveTo(conflict: ContractConflict, to: ContractSlot) {
    if (!state.moveContractDate(contract.id, conflict.date, to)) {
      toastFailed("Data nuk u zhvendos: koha nuk është më e lirë.");
      return;
    }
    toastMoved(conflict.date, to, () => restore(contract.id, conflict.date));
    // The slot is gone: the next free slot of the week, or the title, keeps the keyboard in the view.
    requestAnimationFrame(() => {
      const section = document.getElementById(titleId)?.closest("section");
      const next = section?.querySelector<HTMLElement>("[data-free-slot]");
      (next ?? document.getElementById(titleId))?.focus();
    });
  }

  return (
    <div className="@container/week min-w-0">
      <section aria-labelledby={titleId} className="mt-4 hidden @[40rem]/week:block">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1">
          <h2 id={titleId} tabIndex={-1} className="text-[1.0625rem] leading-6 font-semibold outline-none">
            {place.name}, {weekWords(monday, sunday)}
          </h2>
          <StepButtons
            previousLabel="Java e mëparshme"
            nextLabel="Java tjetër"
            hasPrevious={monday > firstMonday}
            hasNext={monday < lastMonday}
            onStep={(direction) => setMonday(addDays(monday, direction * 7))}
            onToday={() => setMonday(mondayOf(DEMO_TODAY))}
          />
        </div>
        <p className="text-muted-foreground mt-2 px-1 leading-5.5">
          Datat e kësaj kontrate kanë kornizë, me ≠ kur përplasen. Me vija të ndërprera: koha e lirë ku mund të
          zhvendoset.
        </p>

        <div className="mt-4 grid grid-cols-[3.25rem_repeat(7,minmax(0,1fr))]">
          <div aria-hidden="true" className="border-b" />
          {days.map((day) => {
            const isHoliday = state.holidays.includes(day);
            return (
              <div key={day} aria-hidden="true" className="min-w-0 border-b px-1.5 pb-2">
                <span className="text-muted-foreground block text-sm leading-4.5">
                  {WEEKDAYS_SHORT[weekdayIndex(day)].toLowerCase()}
                </span>
                <span
                  className={cn("block text-base leading-5.5 font-semibold", day === DEMO_TODAY && "text-main-ink")}
                >
                  {Number(day.slice(8))}
                </span>
                {isHoliday ? (
                  <span className="text-muted-foreground block truncate text-xs leading-4">festë zyrtare</span>
                ) : null}
              </div>
            );
          })}

          <div aria-hidden="true" className="relative" style={{ height: (hours.to - hours.from) * HOUR_HEIGHT }}>
            {hourLabels.map((hour, index) => (
              <span
                key={hour}
                className="text-muted-foreground absolute right-2 text-xs leading-4 tabular-nums"
                style={{ top: index * HOUR_HEIGHT + 4 }}
              >
                {String(hour).padStart(2, "0")}:00
              </span>
            ))}
          </div>

          {days.map((day) => {
            const ownToday = own.filter(({ slot }) => slot.date === day);
            const freeToday = free.filter(({ to }) => to.date === day);
            const othersToday = others.filter((item) => item.date === day);
            const besideOwn = (item: { start: ClockTime; end: ClockTime }): Lane =>
              ownToday.some(({ slot }) => overlaps(slot, item)) ? "left" : "full";
            const nowTop = (minutesOf(NOW_TIME) / 60 - hours.from) * HOUR_HEIGHT;
            const isHoliday = state.holidays.includes(day);

            const items: DayItem[] = [
              ...othersToday.map(
                (item): DayItem => ({
                  start: item.start,
                  slot: item,
                  lane: besideOwn(item),
                  render: (style, lane) => (
                    <OtherBlock key={item.id} item={item} style={style} lane={lane} label={otherLabel(item)} />
                  ),
                }),
              ),
              ...ownToday.map(({ date, slot, move }): DayItem => {
                const isClash = clashing.has(date);
                const isBeside =
                  othersToday.some((item) => overlaps(item, slot)) || freeToday.some(({ to }) => overlaps(to, slot));
                const label = [
                  `${dayWords(day)}, ${slotTime(slot)}, data e kësaj kontrate`,
                  move ? `zhvendosur nga ${formatDayMonth(date)}` : null,
                  isClash ? "me konflikt" : null,
                ]
                  .filter(Boolean)
                  .join(", ");
                return {
                  start: slot.start,
                  slot,
                  lane: isBeside ? "right" : "full",
                  render: (style) => <OwnBlock key={`own-${date}`} style={style} isClash={isClash} label={label} />,
                };
              }),
              ...freeToday.map(
                ({ conflict, to }): DayItem => ({
                  start: to.start,
                  slot: to,
                  lane: besideOwn(to),
                  render: (style) => (
                    <FreeSlot
                      key={`free-${conflict.date}`}
                      style={style}
                      label={freeLabel(conflict.date, to)}
                      onPick={() => moveTo(conflict, to)}
                    />
                  ),
                }),
              ),
            ].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

            return (
              // biome-ignore lint/a11y/useSemanticElements: a fieldset is for the fields of a form, this is one day of the week
              <div
                key={day}
                role="group"
                aria-label={`${WEEKDAYS[weekdayIndex(day)]}, ${formatDayMonth(day)}${isHoliday ? ", festë zyrtare" : ""}`}
                className="relative overflow-hidden border-l"
                style={{ height: (hours.to - hours.from) * HOUR_HEIGHT, backgroundImage: HOUR_LINES }}
              >
                {day === DEMO_TODAY && nowTop > 0 && nowTop < (hours.to - hours.from) * HOUR_HEIGHT ? (
                  <div
                    aria-hidden="true"
                    className="bg-main-ink pointer-events-none absolute right-0 -left-px z-20 h-0.5"
                    style={{ top: nowTop - 1 }}
                  />
                ) : null}
                <ol>
                  {items.map((item) => {
                    const style = placeOf(item.slot, hours, item.lane);
                    return style ? item.render(style, item.lane) : null;
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** "Kthe mbrapsht" of the toast: the date as it was, and its card comes back if it still clashes. */
function restore(contractId: string, date: IsoDate) {
  if (!useQyteza.getState().restoreContractDate(contractId, date)) {
    toastFailed("Veprimi nuk u krye.");
    return;
  }
  toastDone("Data u kthye si ishte.");
}
