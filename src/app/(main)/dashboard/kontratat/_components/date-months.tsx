"use client";

import { useState } from "react";

import { cn } from "cn";
import { ArrowRight, Check, FlaskConical, Landmark, type LucideIcon, Wallet } from "lucide-react";

import {
  type ContractMonth,
  type ContractMonthDate,
  contractConflicts,
  contractDates,
  contractMonths,
  contractTotals,
  formatDayMonthSubject,
  type GeneratedDate,
  generatedDates,
  monthKey,
} from "@/data/qyteza/contracts";
import {
  DEMO_TODAY,
  formatDate,
  formatDayMonth,
  formatMoney,
  MONTHS,
  WEEKDAYS,
  weekdayIndex,
} from "@/data/qyteza/format";
import {
  CONTRACT_PAYMENT_LABELS,
  type Contract,
  type ContractPaymentState,
  type IsoDate,
  type QytezaData,
} from "@/data/qyteza/types";

import { KIND_GROUNDS } from "../../ambientet/_components/entry-look";

/**
 * Demo: school lessons, courses and bookings of the sample data exist only up to this day (`SCHEDULE_TO` in
 * sample-data), so later dates are checked only against the other contracts (spec §1.4).
 */
const DEMO_SCHEDULE_TO: IsoDate = "2026-12-23";

/** What a square shows (spec §1.6). */
type SquareKind = "past" | "coming" | "proposed" | "moved" | "clash" | "left";

const SQUARE_LOOKS: Record<SquareKind, string> = {
  past: KIND_GROUNDS.contract,
  coming: "bg-card ring-[1.5px] ring-main-ink ring-inset",
  proposed:
    "bg-[color-mix(in_oklab,var(--main)_9%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))] ring-[1.5px] ring-main-ink ring-inset",
  moved:
    "bg-[color-mix(in_oklab,var(--main)_9%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))] ring-[1.5px] ring-main-ink ring-inset",
  clash: "bg-card ring-[2.5px] ring-foreground ring-inset",
  left: "border-[1.5px] border-dashed border-muted-foreground font-medium text-muted-foreground line-through",
};

const LEGEND_WORDS: Record<SquareKind, string> = {
  past: "E kaluar",
  coming: "E ardhshme",
  proposed: "E propozuar",
  moved: "E zhvendosur",
  clash: "Me konflikt",
  left: "E lënë jashtë",
};

/** One date in words, alone and in a run of the same kind. */
const SQUARE_WORDS: Record<Exclude<SquareKind, "moved" | "left" | "clash">, [one: string, other: string]> = {
  past: ["e kaluar", "të kaluara"],
  coming: ["e ardhshme", "të ardhshme"],
  proposed: ["e propozuar", "të propozuara"],
};

const PAYMENT_ICONS: Record<ContractPaymentState, LucideIcon> = {
  paid: Check,
  payment_verification: Landmark,
  awaiting: Wallet,
};

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);
const dayOf = (date: IsoDate): number => Number(date.slice(8, 10));

/** "A", "A dhe B", "A, B dhe C"; `and` is "e" inside a longer list. */
function joinWords(items: readonly string[], and = "dhe"): string {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}` : (items[0] ?? "");
}

type DatesProps = { state: QytezaData; contract: Contract };

/** The dates part of the record, in the form its status needs (spec §1.1, §1.6). */
export function ContractDates({ state, contract }: DatesProps) {
  if (contract.status === "preparation") return <PatternDates state={state} contract={contract} />;
  return <DateMonths state={state} contract={contract} />;
}

function SectionTitle({ title, count }: { title: string; count: string }) {
  return (
    <h3 className="text-[1.0625rem] leading-6 font-semibold">
      {title} <span className="text-muted-foreground ml-1.5 font-normal">{count}</span>
    </h3>
  );
}

/** Preparation: one sentence, because the dates are generated in the check. */
function PatternDates({ state, contract }: DatesProps) {
  const kept = contractDates(contract, state.holidays);
  const { holidays } = contractTotals(contract, state.holidays);
  const first = kept[0]?.slot.date;
  const last = kept.at(-1)?.slot.date;
  const holidayText =
    holidays > 0 ? `, ${holidays === 1 ? "1 festë zyrtare" : `${holidays} festa zyrtare`} lënë jashtë` : "";

  return (
    <>
      <SectionTitle title="Datat" count="nga modeli javor" />
      <p className="mt-1.5">
        {first && last
          ? `Modeli jep ${kept.length === 1 ? "1 datë" : `${kept.length} data`}, nga ${fromText(first, last)} deri më ${formatDate(last)}${holidayText}. Gjenerohen dhe kontrollohen për konflikte kur kontrata dërgohet në kontroll.`
          : "Modeli nuk jep asnjë datë në këtë periudhë."}
      </p>
      <DemoScheduleNote contract={contract} first={first} />
    </>
  );
}

/** "12 janari", with the year when the last date is in another one. */
function fromText(first: IsoDate, last: IsoDate): string {
  const year = first.slice(0, 4) === last.slice(0, 4) ? "" : ` ${first.slice(0, 4)}`;
  return `${formatDayMonthSubject(first)}${year}`;
}

/** Check, approved and active: a sentence, the legend and the months of squares. */
function DateMonths({ state, contract }: DatesProps) {
  const [isAll, setIsAll] = useState(false);
  const isActive = contract.status === "active";
  const totals = contractTotals(contract, state.holidays);
  const clashes = new Set(contractConflicts(state, contract).map(({ date }) => date));
  const months = contractMonths(contract, state.holidays);
  const kindOf = (date: ContractMonthDate): SquareKind => {
    if (date.state !== "kept") return "left";
    if (isActive) return date.phase === "past" ? "past" : "coming";
    if (clashes.has(date.date)) return "clash";
    return date.move ? "moved" : "proposed";
  };

  // Check and approved: the first 3 months. Active: all up to 4, else 3 from the current month.
  const limit = 3;
  const start =
    isActive && months.length > 4
      ? Math.max(
          0,
          months.findIndex(({ month }) => month >= monthKey(DEMO_TODAY)),
        )
      : 0;
  const isFolded = !isAll && (isActive ? months.length > 4 : months.length > limit);
  const shown = isFolded ? months.slice(start, start + limit) : months;
  const hidden = months.length - shown.length;

  const kinds = new Set(months.flatMap(({ dates }) => dates.map(kindOf)));
  const onlyHolidays = generatedDates(contract, state.holidays).every(
    ({ state: kind }) => kind === "kept" || kind === "holiday",
  );
  const first = contractDates(contract, state.holidays)[0]?.slot.date;

  return (
    <>
      <SectionTitle
        title={isActive ? "Datat dhe detyrimet" : "Datat e gjeneruara"}
        count={
          isActive
            ? `${totals.kept === 1 ? "1 datë" : `${totals.kept} data`} në kalendar`
            : `${totals.generated} nga modeli javor`
        }
      />
      <p className="mt-1.5">{datesSentence(state, contract, clashes.size)}</p>

      <ul
        aria-hidden="true"
        className="text-muted-foreground mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm leading-5"
      >
        {(Object.keys(LEGEND_WORDS) as SquareKind[])
          .filter((kind) => kinds.has(kind))
          .map((kind) => (
            <li key={kind} className="flex items-center gap-1.5">
              <span
                className={cn(
                  "relative grid size-4 shrink-0 place-items-center rounded-[5px]",
                  SQUARE_LOOKS[kind],
                  kind === "left" && "no-underline",
                )}
              >
                {kind === "clash" ? (
                  <span className="text-foreground text-[0.6875rem] leading-none font-bold">≠</span>
                ) : null}
              </span>
              {kind === "left" && !isActive && onlyHolidays ? "Festë zyrtare, lënë jashtë" : LEGEND_WORDS[kind]}
            </li>
          ))}
      </ul>

      <ol className="@container mt-3.5 flex flex-col gap-2.5">
        {shown.map((month, index) => (
          <MonthRow
            key={month.month}
            month={month}
            showYear={month.month.slice(0, 4) !== (shown[index - 1]?.month ?? DEMO_TODAY).slice(0, 4)}
            isActive={isActive}
            kindOf={kindOf}
          />
        ))}
      </ol>

      {hidden > 0 || isAll ? (
        <button
          type="button"
          onClick={() => setIsAll(!isAll)}
          className="text-main-ink decoration-main-ink/35 hover:decoration-main-ink focus-visible:ring-ring mt-2 -ml-1 min-h-9 self-start rounded-sm px-1 font-semibold underline decoration-[1.5px] underline-offset-4 transition-[text-decoration-color] duration-150 ease-out outline-none focus-visible:ring-2 pointer-coarse:min-h-11"
        >
          {isAll ? "Shfaq më pak" : hidden === 1 ? "Shfaq 1 muaj tjetër" : `Shfaq ${hidden} muaj të tjerë`}
        </button>
      ) : null}

      {isActive ? null : <DemoScheduleNote contract={contract} first={first} />}
    </>
  );
}

/** Spec §1.6: what is in the contract, what was left out and why, and the money. */
function datesSentence(state: QytezaData, contract: Contract, conflicts: number): string {
  const totals = contractTotals(contract, state.holidays);
  const left = leftOutText(generatedDates(contract, state.holidays).filter(({ state: kind }) => kind !== "kept"));
  const leftText = left ? ` Lënë jashtë: ${left}.` : "";
  if (contract.status === "active") {
    const generated = totals.generated === 1 ? "1 datë" : `${totals.generated} data`;
    return `${generated} nga modeli javor.${leftText} Paguar ${formatMoney(totals.paid)} nga ${formatMoney(totals.total)}.`;
  }
  const kept = totals.kept === 1 ? "1 datë hyn" : `${totals.kept} data hyjnë`;
  // Past the demo calendar only the other contracts are checked: never a bare "Asnjë konflikt".
  const noConflict = conflicts === 0 && contract.from > DEMO_SCHEDULE_TO ? " Asnjë konflikt me kontratat e tjera." : "";
  return `${kept} në kontratë, gjithsej ${formatMoney(totals.total)}.${leftText}${noConflict} Detyrimet krijohen në aktivizim.`;
}

/** "20 dhjetori, me konflikt, dhe 14 marsi, 28 marsi e 2 maji, festa zyrtare". Groups in the order of their first date. */
function leftOutText(dates: readonly GeneratedDate[]): string {
  const groups = new Map<GeneratedDate["state"], GeneratedDate[]>();
  for (const date of dates) groups.set(date.state, [...(groups.get(date.state) ?? []), date]);
  const isMany = groups.size > 1;
  return joinGroups(
    [...groups.entries()].map(([kind, items]) => {
      const days = joinWords(
        items.map(({ date }) => formatDayMonthSubject(date)),
        isMany ? "e" : "dhe",
      );
      return `${days}, ${groupWord(kind, items)}`;
    }),
  );
}

function joinGroups(groups: readonly string[]): string {
  return groups.length > 1 ? `${groups.slice(0, -1).join(", ")}, dhe ${groups.at(-1)}` : (groups[0] ?? "");
}

function groupWord(kind: GeneratedDate["state"], items: readonly GeneratedDate[]): string {
  switch (kind) {
    case "holiday":
      return items.length === 1 ? "festë zyrtare" : "festa zyrtare";
    case "left_out":
      return "me konflikt";
    case "exception": {
      const reasons = new Set(items.map(({ exception }) => exception?.reason ?? ""));
      const [reason = ""] = reasons;
      const word = items.length === 1 ? "përjashtim" : "përjashtime";
      // A reason that reads on after the word ("me kërkesë të klubit"); any other stays in the history.
      return reasons.size === 1 && /^(me|për) /i.test(reason) ? `${word} ${lowerFirst(reason)}` : word;
    }
    default:
      return "";
  }
}

function MonthRow({
  month,
  showYear,
  isActive,
  kindOf,
}: {
  month: ContractMonth;
  showYear: boolean;
  isActive: boolean;
  kindOf: (date: ContractMonthDate) => SquareKind;
}) {
  const [year, number] = month.month.split("-").map(Number);
  const name = capitalize(MONTHS[number - 1]);
  const label = showYear && year !== Number(DEMO_TODAY.slice(0, 4)) ? `${name} ${year}` : name;

  return (
    <li
      className={cn(
        "grid items-start gap-x-3 gap-y-1.5",
        isActive
          ? "grid-cols-[minmax(0,1fr)_auto] @[24rem]:grid-cols-[4.75rem_minmax(0,1fr)_auto]"
          : "@[24rem]:grid-cols-[4.75rem_minmax(0,1fr)]",
      )}
    >
      <span className="col-start-1 row-start-1 pt-0.5 leading-5.5 font-medium">{label}</span>
      <span className="sr-only">{monthSentence(month, kindOf)}</span>
      <span
        aria-hidden="true"
        className={cn(
          "flex flex-wrap gap-1.25",
          isActive
            ? "col-span-2 row-start-2 @[24rem]:col-span-1 @[24rem]:col-start-2 @[24rem]:row-start-1"
            : "@[24rem]:col-start-2 @[24rem]:row-start-1",
        )}
      >
        {month.dates.map((date) => (
          <DateSquare key={date.date} date={date} kind={kindOf(date)} canClash={!isActive} />
        ))}
      </span>
      {isActive ? (
        <span className="col-start-2 row-start-1 text-right leading-5 @[24rem]:col-start-3">
          <span className="block font-semibold whitespace-nowrap">{formatMoney(month.amount)}</span>
          <PaymentLine month={month} />
        </span>
      ) : null}
    </li>
  );
}

function PaymentLine({ month }: { month: ContractMonth }) {
  if (!month.payment) {
    return (
      <span className="text-muted-foreground block text-sm whitespace-nowrap">
        {month.kept === 1 ? "1 datë" : `${month.kept} data`}
      </span>
    );
  }
  const Icon = PAYMENT_ICONS[month.payment];
  return (
    <span className="flex items-center justify-end gap-1.25 text-sm whitespace-nowrap">
      <Icon aria-hidden="true" className="text-main-ink size-3.75 shrink-0" />
      {CONTRACT_PAYMENT_LABELS[month.payment]}
    </span>
  );
}

/**
 * 28px, radius 8px, the day of the month where the date takes place. The ≠ disc of a contract in check or approved is
 * always there and only shows while the date clashes, so it fades when the conflict is solved (spec §8).
 */
function DateSquare({ date, kind, canClash }: { date: ContractMonthDate; kind: SquareKind; canClash: boolean }) {
  return (
    <span
      title={`${WEEKDAYS[weekdayIndex(date.slot.date)]}, ${formatDayMonth(date.slot.date)}, ${squareWords(date, kind)}`}
      className={cn(
        "relative grid size-7 place-items-center rounded-[8px] text-[0.8125rem] leading-none font-semibold tabular-nums",
        SQUARE_LOOKS[kind],
      )}
    >
      {dayOf(date.slot.date)}
      {canClash ? (
        <span
          className={cn(
            "bg-foreground text-background absolute -top-1.75 -right-1.75 grid size-4 place-items-center rounded-full text-[0.625rem] font-bold no-underline transition-[opacity,scale] duration-150 ease-out",
            kind === "clash" ? "opacity-100" : "opacity-0 motion-safe:scale-80",
          )}
        >
          ≠
        </span>
      ) : null}
      {kind === "moved" ? (
        <span className="bg-main absolute -top-1.75 -right-1.75 grid size-4 place-items-center rounded-full text-(--main-foreground)">
          <ArrowRight className="size-2.5" strokeWidth={3} />
        </span>
      ) : null}
    </span>
  );
}

function squareWords(date: ContractMonthDate, kind: SquareKind): string {
  switch (kind) {
    case "moved":
      return date.slot.date === date.date
        ? `e zhvendosur në ${date.slot.start}–${date.slot.end}`
        : `e zhvendosur nga ${dayOf(date.date)}`;
    case "clash":
      return "me konflikt";
    case "left":
      if (date.state === "holiday") return "festë zyrtare, e lënë jashtë";
      if (date.state === "exception") return "përjashtim, e lënë jashtë";
      return "e lënë jashtë";
    default:
      return SQUARE_WORDS[kind][0];
  }
}

/** "Dhjetor: 17, e zhvendosur nga 16; 20, e lënë jashtë; 23, me konflikt; 27 dhe 30, të propozuara." */
function monthSentence(month: ContractMonth, kindOf: (date: ContractMonthDate) => SquareKind): string {
  const name = capitalize(MONTHS[Number(month.month.slice(5)) - 1]);
  // Runs of plain dates of one kind share their words; every other date has its own.
  const parts: { kind: SquareKind; days: number[]; words?: string }[] = [];
  for (const date of month.dates) {
    const kind = kindOf(date);
    const last = parts.at(-1);
    const isPlain = kind === "past" || kind === "coming" || kind === "proposed";
    if (isPlain && last && last.kind === kind && last.words === undefined) last.days.push(dayOf(date.slot.date));
    else parts.push({ kind, days: [dayOf(date.slot.date)], ...(isPlain ? {} : { words: squareWords(date, kind) }) });
  }
  const text = parts.map(({ kind, days, words }) => {
    if (words !== undefined || !(kind in SQUARE_WORDS)) return `${days[0]}, ${words}`;
    const [one, other] = SQUARE_WORDS[kind as keyof typeof SQUARE_WORDS];
    return `${joinWords(days.map(String))}, ${days.length === 1 ? one : other}`;
  });
  return `${name}: ${text.join("; ")}.`;
}

/** Spec §1.4: the demo calendar ends on 23 Dec, so later dates meet only the other contracts. */
function DemoScheduleNote({ contract, first }: { contract: Contract; first?: IsoDate }) {
  if (contract.to <= DEMO_SCHEDULE_TO) return null;
  const isAllLater = contract.from > DEMO_SCHEDULE_TO;
  return (
    <p className="text-muted-foreground mt-3 flex items-start gap-2.5 text-sm leading-5">
      <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        {isAllLater
          ? `Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor, prandaj datat nga ${formatDayMonthSubject(first ?? contract.from)} kontrollohen vetëm me kontratat e tjera.`
          : "Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor. Datat pas 23 dhjetorit kontrollohen vetëm me kontratat e tjera."}
      </span>
    </p>
  );
}
