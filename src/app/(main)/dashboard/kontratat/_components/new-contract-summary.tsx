import { CalendarDays, CalendarX2, Check, FlaskConical } from "lucide-react";

import {
  CONTRACT_INPUT_PROBLEM_TEXT,
  type ContractConflict,
  type ContractInput,
  contractDates,
  DEMO_PAYMENT_PLAN,
  dateConflicts,
  formatDayMonthSubject,
  generatedDates,
} from "@/data/qyteza/contracts";
import { formatDate, formatDayMonth, weekdayIndex } from "@/data/qyteza/format";
import { bookingPrice, getPlace, isValidSlot } from "@/data/qyteza/selectors";
import type { Contract, IsoDate, QytezaData } from "@/data/qyteza/types";

import { clashWords } from "./contract-toasts";

// The live summary of the new-contract sheet (spec §3.3): what the weekly pattern gives, recomputed on every change.

/** The calendar of the demo ends here; later dates meet only the other contracts (spec §1.4). */
const DEMO_SCHEDULE_TO: IsoDate = "2026-12-23";

/** "të hënave": every date of the group falls on this weekday. */
const WEEKDAYS_PLURAL = [
  "të hënave",
  "të martave",
  "të mërkurave",
  "të enjteve",
  "të premteve",
  "të shtunave",
  "të dielave",
] as const;

/** What the pattern gives: the dates, those left out by a holiday, the conflicts, and the money. */
export type ContractDraft = {
  generated: IsoDate[];
  holidays: IsoDate[];
  kept: number;
  conflicts: ContractConflict[];
  tariffPerDate: number;
};

/** Null while the pattern cannot give dates yet: no weekday, hours that are not a time of day, or a period backwards. */
export function contractDraft(state: QytezaData, input: ContractInput, number: string): ContractDraft | null {
  if (input.weekdays.length === 0 || !isValidSlot(input) || input.to < input.from) return null;
  const tariffPerDate = bookingPrice(getPlace(state, input.placeId), input.start, input.end);
  const contract: Contract = {
    id: number,
    number,
    party: { name: input.partyName, kind: input.partyKind },
    representative: { name: input.representativeName, phone: input.representativePhone },
    placeId: input.placeId,
    weekdays: [...input.weekdays],
    start: input.start,
    end: input.end,
    from: input.from,
    to: input.to,
    tariffPerDate,
    paymentPlan: DEMO_PAYMENT_PLAN,
    status: "preparation",
    documents: [],
    exceptions: [],
    moves: [],
    paidMonths: {},
    history: [],
  };
  const generated = generatedDates(contract, state.holidays);
  return {
    generated: generated.map(({ date }) => date),
    holidays: generated.filter(({ state: dateState }) => dateState === "holiday").map(({ date }) => date),
    kept: contractDates(contract, state.holidays).length,
    conflicts: dateConflicts(state, contract),
    tariffPerDate,
  };
}

const joinWords = (words: readonly string[]): string =>
  words.length > 1 ? `${words.slice(0, -1).join(", ")} dhe ${words.at(-1)}` : (words[0] ?? "");

export const datesWord = (count: number): string => (count === 1 ? "1 datë" : `${count} data`);

/** "me kontratën: Klubi i basketbollit, 19:00–20:30", as the conflict cards say it. */
function clashPhrase({ clash }: ContractConflict): string {
  const { before, title = "", after, name } = clashWords(clash);
  return `me ${before}${title}${after}${name ? ` (${name})` : ""}`;
}

const sameClash = (a: ContractConflict, b: ContractConflict): boolean =>
  weekdayIndex(a.slot.date) === weekdayIndex(b.slot.date) &&
  a.clash.kind === b.clash.kind &&
  a.clash.title === b.clash.title &&
  a.clash.start === b.clash.start &&
  a.clash.end === b.clash.end;

/** The sentence after "{k} data përplasen". */
function conflictWords(conflicts: readonly ContractConflict[]): string {
  const [first] = conflicts;
  if (!first) return "";
  if (conflicts.length === 1) {
    return `, më ${formatDayMonth(first.slot.date)}, ${clashPhrase(first)}. Ndryshoni ditën ose orën që ta shmangni, ose zgjidheni në kontroll.`;
  }
  if (conflicts.every((conflict) => sameClash(conflict, first))) {
    const weekday = WEEKDAYS_PLURAL[weekdayIndex(first.slot.date)];
    return `, të gjitha ${weekday}, ${clashPhrase(first)}. Ndryshoni ditën ose orën që t’i shmangni, ose zgjidhini në kontroll.`;
  }
  const others = new Set(conflicts.map(({ clash, slot }) => clash.entryId ?? `${clash.contractId}/${slot.date}`)).size;
  const blocks = others === 1 ? "1 rezervim ose bllokim tjetër" : `${others} rezervime ose bllokime të tjera`;
  return `, me ${blocks} në kalendar. Do t’i shihni një nga një në kontroll.`;
}

type SummaryProps = { draft: ContractDraft | null; problemId: string };

/** "Datat nga modeli javor": never animated and not live (the footer says the numbers). */
export function ContractSummary({ draft, problemId }: SummaryProps) {
  const lines = draft ? <SummaryLines draft={draft} problemId={problemId} /> : null;
  return (
    <section aria-labelledby="kontrate-re-permbledhja" className="bg-background rounded-[14px] border p-4">
      <h3 id="kontrate-re-permbledhja" className="text-base leading-6 font-semibold">
        Datat nga modeli javor
      </h3>
      {lines ?? (
        <p className="text-muted-foreground mt-1.5 leading-5.5">
          Zgjidhni ditët e javës, orën dhe periudhën: datat dhe konfliktet shfaqen këtu.
        </p>
      )}
    </section>
  );
}

function SummaryLines({ draft, problemId }: { draft: ContractDraft; problemId: string }) {
  const { generated, holidays, kept, conflicts } = draft;
  const first = generated[0];
  const last = generated.at(-1);
  const line = "flex items-start gap-2.5 leading-5.5";
  const icon = "text-main-ink mt-0.5 size-4.25 shrink-0";

  if (kept === 0 || !first || !last) {
    return (
      <p id={problemId} className="text-destructive mt-1.5 leading-5.5">
        {CONTRACT_INPUT_PROBLEM_TEXT.no_dates}
      </p>
    );
  }

  return (
    <ul className="mt-1.5 flex flex-col gap-1.5">
      <li className={line}>
        <CalendarDays aria-hidden="true" className={icon} />
        <span>
          <strong className="font-semibold">{datesWord(generated.length)}</strong>
          {generated.length === 1
            ? `, më ${formatDate(first)}.`
            : `, nga ${formatDayMonthSubject(first)} deri më ${formatDate(last)}.`}
        </span>
      </li>
      {holidays.length > 0 ? (
        <li className={line}>
          <CalendarX2 aria-hidden="true" className={icon} />
          <span>
            Lënë jashtë: {joinWords(holidays.map(formatDayMonthSubject))},{" "}
            {holidays.length === 1 ? "festë zyrtare" : "festa zyrtare"}.
          </span>
        </li>
      ) : null}
      <li className={line}>
        {conflicts.length > 0 ? (
          <span
            aria-hidden="true"
            className="bg-foreground text-background mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full text-[0.6875rem] leading-none font-bold"
          >
            ≠
          </span>
        ) : (
          <Check aria-hidden="true" className={icon} />
        )}
        <span>
          {conflicts.length > 0 ? (
            <>
              <strong className="font-semibold">
                {conflicts.length === 1 ? "1 datë përplaset" : `${conflicts.length} data përplasen`}
              </strong>
              {conflictWords(conflicts)}
            </>
          ) : (
            "Asnjë konflikt me atë që është sot në kalendar."
          )}
        </span>
      </li>
      {last > DEMO_SCHEDULE_TO ? (
        <li className="text-muted-foreground flex items-start gap-2.5 text-sm leading-5">
          <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            {first > DEMO_SCHEDULE_TO
              ? `Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor, prandaj datat nga ${formatDayMonthSubject(first)} kontrollohen vetëm me kontratat e tjera.`
              : "Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor. Datat pas 23 dhjetorit kontrollohen vetëm me kontratat e tjera."}
          </span>
        </li>
      ) : null}
    </ul>
  );
}
