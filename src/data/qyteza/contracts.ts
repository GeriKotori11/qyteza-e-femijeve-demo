// The dates of a contract, made from its weekly pattern, and what follows from them: calendar entries, months, amounts.
// Then the rules: conflicts, free time, who the contract waits for, the next step, the season.
// Pure functions. This file imports only format, types and selectors, so sample-data can import it.
import {
  addDays,
  addMinutes,
  DEMO_NOW,
  DEMO_TODAY,
  daysBetween,
  formatDayMonth,
  formatInDays,
  formatPeriod,
  formatTimeRange,
  minutesOf,
  WEEKDAYS,
  weekdayIndex,
} from "./format";
import { DAY_END, DAY_START, isValidSlot, type TimeSlot } from "./selectors";
import type {
  BookingStatus,
  ClockTime,
  Contract,
  ContractEntry,
  ContractException,
  ContractLeftOut,
  ContractMove,
  ContractPaymentState,
  ContractSlot,
  ContractStatus,
  EntryKind,
  IsoDate,
  MonthKey,
  Place,
  QytezaData,
} from "./types";

/**
 * kept: in the contract. holiday: a public holiday, left out. exception: left out on request, after activation.
 * left_out: left out before activation, while the dates were checked.
 */
export type GeneratedDateState = "kept" | "holiday" | "exception" | "left_out";

export type GeneratedDate = {
  /** The date of the weekly pattern. It stays the key of the date when the date is moved. */
  date: IsoDate;
  state: GeneratedDateState;
  /** Where in time the date takes place: the pattern's own day and time, or the slot it was moved to. */
  slot: ContractSlot;
  move?: ContractMove;
  exception?: ContractException;
  leftOut?: ContractLeftOut;
};

/** "2026-12-14" → "2026-12" */
export const monthKey = (date: IsoDate): MonthKey => date.slice(0, 7);

/** Length of one date in hours: 10:00–11:30 → 1.5. */
export const contractHours = ({ start, end }: Pick<Contract, "start" | "end">): number =>
  (minutesOf(end) - minutesOf(start)) / 60;

/** The tariff per date divided over its hours: 2 700 for 1.5 hours → 1 800. */
export const tariffPerHour = (contract: Contract): number =>
  Math.round(contract.tariffPerDate / contractHours(contract));

/** Every date of the weekly pattern from `from` to `to`, both included, before anything is left out. */
export function patternDates({
  weekdays,
  from,
  to,
}: Pick<Contract, "from" | "to"> & { weekdays: readonly number[] }): IsoDate[] {
  const dates: IsoDate[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    if (weekdays.includes(weekdayIndex(date))) dates.push(date);
  }
  return dates;
}

function generatedDate(contract: Contract, date: IsoDate, holidays: readonly IsoDate[]): GeneratedDate {
  const move = contract.moves.find((item) => item.date === date);
  const exception = contract.exceptions.find((item) => item.date === date);
  const leftOut = contract.leftOut?.find((item) => item.date === date);
  const state: GeneratedDateState = holidays.includes(date)
    ? "holiday"
    : exception
      ? "exception"
      : leftOut
        ? "left_out"
        : "kept";
  const slot = move ? move.to : { date, start: contract.start, end: contract.end };
  return {
    date,
    state,
    slot,
    ...(move ? { move } : {}),
    ...(exception ? { exception } : {}),
    ...(leftOut ? { leftOut } : {}),
  };
}

/** Every date of the pattern, each with its state. A public holiday wins over an exception or a date left out. */
export function generatedDates(contract: Contract, holidays: readonly IsoDate[]): GeneratedDate[] {
  return patternDates(contract).map((date) => generatedDate(contract, date, holidays));
}

/** The dates that stay in the contract, moves applied. */
export const contractDates = (contract: Contract, holidays: readonly IsoDate[]): GeneratedDate[] =>
  generatedDates(contract, holidays).filter(({ state }) => state === "kept");

/** The dates left out: public holidays, exceptions and dates left out while checked. */
export const leftOutDates = (contract: Contract, holidays: readonly IsoDate[]): GeneratedDate[] =>
  generatedDates(contract, holidays).filter(({ state }) => state !== "kept");

/** The id a contract date has in the calendar. The same rule the weekly rows of the sample used. */
export const contractEntryId = (placeId: string, { date, start }: Pick<ContractSlot, "date" | "start">): string =>
  `${placeId}-${date}-${start}`;

function contractEntry(contract: Contract, { slot }: GeneratedDate): ContractEntry {
  return {
    id: contractEntryId(contract.placeId, slot),
    placeId: contract.placeId,
    date: slot.date,
    start: slot.start,
    end: slot.end,
    kind: "contract",
    contractId: contract.id,
    title: contract.party.name,
  };
}

/** The calendar entries of an active contract over its whole period. Any other status has none. */
export function contractEntries(contract: Contract, holidays: readonly IsoDate[]): ContractEntry[] {
  if (contract.status !== "active") return [];
  return contractDates(contract, holidays).map((date) => contractEntry(contract, date));
}

/** The calendar entries of every active contract. */
export const allContractEntries = (contracts: readonly Contract[], holidays: readonly IsoDate[]): ContractEntry[] =>
  contracts.flatMap((contract) => contractEntries(contract, holidays));

/** past and coming are kept dates, before today or from today on. left_out is any date that is not kept. */
export type DatePhase = "past" | "coming" | "left_out";

export type ContractMonthDate = GeneratedDate & { phase: DatePhase };

export type ContractMonth = {
  month: MonthKey;
  /** In order of the pattern. */
  dates: ContractMonthDate[];
  /** How many dates of the month stay in the contract. */
  kept: number;
  /** kept × tariff per date. */
  amount: number;
  /** Absent when nothing is owed for the month yet. */
  payment?: ContractPaymentState;
};

function datePhase({ state, slot }: GeneratedDate, today: IsoDate): DatePhase {
  if (state !== "kept") return "left_out";
  return slot.date < today ? "past" : "coming";
}

/** One row per month of the period, by the day each date takes place: a date moved into the next month counts there. */
export function contractMonths(
  contract: Contract,
  holidays: readonly IsoDate[],
  today: IsoDate = DEMO_TODAY,
): ContractMonth[] {
  const months = new Map<MonthKey, ContractMonthDate[]>();
  for (const date of generatedDates(contract, holidays)) {
    const key = monthKey(date.slot.date);
    months.set(key, [...(months.get(key) ?? []), { ...date, phase: datePhase(date, today) }]);
  }
  return [...months.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([month, dates]) => {
      const kept = dates.filter(({ state }) => state === "kept").length;
      const payment = contract.paidMonths[month];
      return { month, dates, kept, amount: kept * contract.tariffPerDate, ...(payment ? { payment } : {}) };
    });
}

export type ContractTotals = {
  /** Dates of the weekly pattern. */
  generated: number;
  kept: number;
  holidays: number;
  exceptions: number;
  /** Left out before activation. */
  leftOut: number;
  /** The amount of every kept date of the period. */
  total: number;
  /** The amount of the months marked paid. */
  paid: number;
};

export function contractTotals(contract: Contract, holidays: readonly IsoDate[]): ContractTotals {
  const dates = generatedDates(contract, holidays);
  const count = (state: GeneratedDateState) => dates.filter((date) => date.state === state).length;
  const months = contractMonths(contract, holidays);
  const sumOf = (rows: ContractMonth[]) => rows.reduce((total, { amount }) => total + amount, 0);
  return {
    generated: dates.length,
    kept: count("kept"),
    holidays: count("holiday"),
    exceptions: count("exception"),
    leftOut: count("left_out"),
    total: sumOf(months),
    paid: sumOf(months.filter(({ payment }) => payment === "paid")),
  };
}

// Rules

/**
 * Demo: an active contract that ends within this many days waits for its renewal. When to renew is a question to the
 * client.
 */
export const DEMO_RENEWAL_DAYS = 30;

/** Demo: the season shown on the page. A renewal runs to its end. The client has not said when a season ends. */
export const SEASON_FROM: IsoDate = "2026-09-01";
export const SEASON_TO: IsoDate = "2027-06-30";

/** Demo: how a new contract is paid, as in the sample contracts. The real plans are a question to the client. */
export const DEMO_PAYMENT_PLAN = "Çdo muaj, për datat e muajit";

/** Statuses whose dates hold the place for the conflicts of other contracts. */
const HOLDS_DATES: readonly ContractStatus[] = ["active", "approved"];
/**
 * Statuses whose dates are checked for conflicts. Before: not generated yet. After: in the calendar, so never in
 * conflict.
 */
const CHECKED: readonly ContractStatus[] = ["check", "approved"];

const plural = (count: number, one: string, other: string): string => `${count} ${count === 1 ? one : other}`;
const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);
const overlaps = (a: Pick<ContractSlot, "start" | "end">, b: Pick<ContractSlot, "start" | "end">): boolean =>
  a.start < b.end && b.start < a.end;

/** A reason as it goes into a sentence: trimmed, without a full stop at the end. Empty when nothing was written. */
export const reasonText = (reason: string): string => reason.trim().replace(/[.\s]+$/, "");

/** Not begun yet: a later day, or today after the moment of the demo. */
export const isFutureSlot = ({ date, start }: Pick<ContractSlot, "date" | "start">): boolean =>
  `${date}T${start}` > DEMO_NOW;

/** The kept date of the pattern `date`, moves applied. */
const keptDate = (contract: Contract, date: IsoDate, holidays: readonly IsoDate[]): GeneratedDate | undefined =>
  generatedDates(contract, holidays).find((item) => item.date === date && item.state === "kept");

/** The days on which the other kept dates of the contract take place. */
const otherDays = (contract: Contract, date: IsoDate, holidays: readonly IsoDate[]): Set<IsoDate> =>
  new Set(
    contractDates(contract, holidays)
      .filter((item) => item.date !== date)
      .map(({ slot }) => slot.date),
  );

// Conflicts

/** What a date clashes with. kind "contract" is a date of another active or approved contract. */
export type ContractClash = {
  kind: EntryKind;
  title: string;
  start: ClockTime;
  end: ClockTime;
  /** Only for a booking. */
  contactName?: string;
  bookingStatus?: BookingStatus;
  /** When it is a calendar entry. The dates of an approved contract are not in the calendar. */
  entryId?: string;
  /** For kind "contract". */
  contractId?: string;
};

/** `date` is the date of the pattern, `slot` where in time it takes place now (a move applied). */
export type ContractConflict = { date: IsoDate; slot: ContractSlot; clash: ContractClash };

type Busy = ContractClash & { fromCalendar: boolean };

/** What holds the place, by day: the calendar and the dates of other active and approved contracts. */
function busyByDate(state: QytezaData, placeId: string, ignoreContractId?: string): Map<IsoDate, Busy[]> {
  const busy = new Map<IsoDate, Busy[]>();
  const add = (date: IsoDate, item: Busy) => {
    const items = busy.get(date);
    if (items) items.push(item);
    else busy.set(date, [item]);
  };
  for (const entry of state.calendar) {
    if (entry.placeId !== placeId) continue;
    if (ignoreContractId !== undefined && entry.contractId === ignoreContractId) continue;
    add(entry.date, {
      kind: entry.kind,
      title: entry.title,
      start: entry.start,
      end: entry.end,
      entryId: entry.id,
      fromCalendar: true,
      ...(entry.kind === "booking"
        ? { contactName: entry.booking.contactName, bookingStatus: entry.booking.status }
        : {}),
      ...(entry.kind === "contract" ? { contractId: entry.contractId } : {}),
    });
  }
  for (const other of state.contracts) {
    if (other.id === ignoreContractId || other.placeId !== placeId || !HOLDS_DATES.includes(other.status)) continue;
    for (const { slot } of contractDates(other, state.holidays)) {
      add(slot.date, {
        kind: "contract",
        title: other.party.name,
        start: slot.start,
        end: slot.end,
        contractId: other.id,
        fromCalendar: false,
      });
    }
  }
  return busy;
}

/** The most relevant clash: what is in the calendar first, then the earliest. */
function clashWith(busy: Map<IsoDate, Busy[]>, slot: ContractSlot): ContractClash | undefined {
  const [first] = (busy.get(slot.date) ?? [])
    .filter((item) => overlaps(item, slot))
    .sort((a, b) => Number(b.fromCalendar) - Number(a.fromCalendar) || (a.start < b.start ? -1 : 1));
  if (!first) return undefined;
  const { fromCalendar: _, ...clash } = first;
  return clash;
}

/** Every kept date that has not begun and clashes with something, whatever the status. One conflict per date. */
export function dateConflicts(state: QytezaData, contract: Contract): ContractConflict[] {
  const busy = busyByDate(state, contract.placeId, contract.id);
  return contractDates(contract, state.holidays).flatMap(({ date, slot }): ContractConflict[] => {
    if (!isFutureSlot(slot)) return [];
    const clash = clashWith(busy, slot);
    return clash ? [{ date, slot, clash }] : [];
  });
}

/**
 * The open conflicts of a contract in check or approved: its dates against the calendar (never its own entries) and
 * against the dates of other active and approved contracts. A contract in preparation has no dates yet, and the dates
 * of an active one are in the calendar, so both have none.
 */
export const contractConflicts = (state: QytezaData, contract: Contract): ContractConflict[] =>
  CHECKED.includes(contract.status) ? dateConflicts(state, contract) : [];

/** Nothing in the calendar and no date of an active or approved contract overlaps the slot. */
export const isSlotFree = (state: QytezaData, slot: TimeSlot, ignoreContractId?: string): boolean =>
  clashWith(busyByDate(state, slot.placeId, ignoreContractId), slot) === undefined;

// Moving a date

export const MOVE_PROBLEM_TEXT = {
  date: "Kjo datë nuk mund të zhvendoset.",
  hours: `Zgjidhni një orë nga ${DAY_START} deri në ${DAY_END}, me mbarimin pas nisjes.`,
  past: "Kjo kohë ka kaluar. Zgjidhni një kohë më të vonë.",
  period: "Zgjidhni një ditë brenda periudhës së kontratës.",
  holiday: "Kjo ditë është festë zyrtare. Zgjidhni një ditë tjetër.",
  own_date: "Kontrata ka një datë tjetër këtë ditë. Zgjidhni një ditë tjetër.",
  busy: "Kjo kohë është e zënë. Zgjidhni një kohë të lirë.",
} as const;

export type MoveProblem = keyof typeof MOVE_PROBLEM_TEXT;

/**
 * Why the date of the pattern `date` cannot go to `to`, or null when it can. The status is checked by the store: only
 * a contract in check or approved moves its dates.
 */
export function moveProblem(
  state: QytezaData,
  contract: Contract,
  date: IsoDate,
  to: ContractSlot,
): MoveProblem | null {
  const current = keptDate(contract, date, state.holidays);
  if (!current || !isFutureSlot(current.slot)) return "date";
  if (!isValidSlot(to)) return "hours";
  if (!isFutureSlot(to)) return "past";
  if (to.date < contract.from || to.date > contract.to) return "period";
  if (state.holidays.includes(to.date)) return "holiday";
  if (otherDays(contract, date, state.holidays).has(to.date)) return "own_date";
  if (!isSlotFree(state, { placeId: contract.placeId, ...to }, contract.id)) return "busy";
  return null;
}

/** Later first, then earlier, the same length. */
const SAME_DAY_SHIFTS = [30, 60, -30, -60];
/** How many later days are tried at the same time. */
const LATER_DAYS = 6;

/**
 * Free time for one date: the same day 30 or 60 minutes later, then earlier; else the same time on the nearest later
 * day within 6 days that is in the period, not a holiday and not a day of another date of the contract; else null
 * ("Nuk u gjet kohë e lirë këtë javë."). What it returns is always accepted by `moveContractDate`.
 */
export function freeSuggestion(state: QytezaData, contract: Contract, date: IsoDate): ContractSlot | null {
  const current = keptDate(contract, date, state.holidays);
  if (!current) return null;
  const { slot } = current;
  const busy = busyByDate(state, contract.placeId, contract.id);
  const isFree = (candidate: ContractSlot) =>
    isValidSlot(candidate) && isFutureSlot(candidate) && clashWith(busy, candidate) === undefined;

  for (const shift of SAME_DAY_SHIFTS) {
    const candidate = { date: slot.date, start: addMinutes(slot.start, shift), end: addMinutes(slot.end, shift) };
    if (isFree(candidate)) return candidate;
  }
  const taken = otherDays(contract, date, state.holidays);
  for (let days = 1; days <= LATER_DAYS; days += 1) {
    const day = addDays(slot.date, days);
    if (day < contract.from || day > contract.to || state.holidays.includes(day) || taken.has(day)) continue;
    const candidate = { date: day, start: slot.start, end: slot.end };
    if (isFree(candidate)) return candidate;
  }
  return null;
}

// Who the contract waits for, and the next step

export type ContractWaiter = "staff" | "authorised" | "party";

export const CONTRACT_WAITER_LABELS = {
  staff: "Stafi i QSK-së",
  authorised: "Përgjegjësi i autorizuar",
  party: "Pala",
} as const satisfies Record<ContractWaiter, string>;

/** The contract that renews this one, if it was prepared. */
export const renewalOf = (state: QytezaData, contract: Contract): Contract | undefined =>
  state.contracts.find((item) => item.renewalOf === contract.id);

/** Active and ends within `DEMO_RENEWAL_DAYS`, today included. */
export function isEnding(contract: Contract, today: IsoDate = DEMO_TODAY): boolean {
  if (contract.status !== "active" || contract.to < today) return false;
  return daysBetween(today, contract.to) <= DEMO_RENEWAL_DAYS;
}

/** Ending, without a renewal, and a renewal would still have days in the season. */
export const needsRenewal = (state: QytezaData, contract: Contract): boolean =>
  isEnding(contract) && !renewalOf(state, contract) && addDays(contract.to, 1) <= SEASON_TO;

export function contractWaitsFor(state: QytezaData, contract: Contract): ContractWaiter | null {
  switch (contract.status) {
    case "preparation":
      return contract.missingDocument ? "party" : "staff";
    case "check":
      return "staff";
    case "approved":
      return contractConflicts(state, contract).length > 0 ? "staff" : "authorised";
    case "active":
      return needsRenewal(state, contract) ? "staff" : null;
  }
}

/** The button of the next step: the store action of the same name. */
export type ContractStepAction = "sendContractToCheck" | "approveContract" | "activateContract" | "prepareRenewal";
/**
 * The tinted button beside it: the store action of the same name. "addContractException" is the "Ndrysho kontratën"
 * menu of an active contract; its item is disabled when `hasComingDates` is false.
 */
export type ContractSecondaryAction = "receiveContractDocument" | "addContractException";

export type ContractNextStep = {
  waitsFor: ContractWaiter | null;
  sentence: string;
  action: ContractStepAction | null;
  /** Solid when true, tinted when false: "Regjistro aktin" is a demo step done in another's place, so it is tinted. */
  primary: boolean;
  /** Present when the action is shown but locked. */
  disabledReason?: string;
  secondary?: ContractSecondaryAction;
  /** The demo line, "Vetëm në demo: …". It shows after the locked reason when both are there. */
  demoNote?: string;
  /** A line about the renewal, with the number of `contract` as a link between `before` and `after`. */
  related?: { contract: Contract; before: string; after: string };
};

/** "23 dhjetori": a date as the subject of a sentence. */
export function formatDayMonthSubject(date: IsoDate): string {
  const [, month, day] = date.split("-").map(Number);
  return `${day} ${MONTHS_DEFINITE[month - 1]}`;
}

const MONTHS_DEFINITE = [
  "janari",
  "shkurti",
  "marsi",
  "prilli",
  "maji",
  "qershori",
  "korriku",
  "gushti",
  "shtatori",
  "tetori",
  "nëntori",
  "dhjetori",
] as const;

/** Each kind once, in the order of the dates. */
const CLASH_PHRASES: Record<EntryKind, string> = {
  maintenance: "me një mirëmbajtje",
  booking: "me një rezervim",
  course: "me një kurs",
  school: "me mësimin e shkollës",
  event: "me një aktivitet publik",
  contract: "me një kontratë tjetër",
};

/** "me një mirëmbajtje dhe me një rezervim"; three: "X, me Y dhe me Z". */
function clashList(conflicts: readonly ContractConflict[]): string {
  const pieces = [...new Set(conflicts.map(({ clash }) => clash.kind))].map((kind) => CLASH_PHRASES[kind]);
  return pieces.length > 1 ? `${pieces.slice(0, -1).join(", ")} dhe ${pieces.at(-1)}` : (pieces[0] ?? "");
}

/** A clash that came after approval: a booking or a contract is new. */
const newClashPhrase = ({ clash }: ContractConflict): string =>
  clash.kind === "booking" ? "me një rezervim të ri" : CLASH_PHRASES[clash.kind];

const datesClash = (count: number): string => (count === 1 ? "1 datë përplaset" : `${count} data përplasen`);

/** " Kontrata nis sot." / " … nesër." / " … më 16 dhjetor, pas 2 ditësh.", or nothing once it has begun. */
function startClause({ from }: Contract): string {
  if (from < DEMO_TODAY) return "";
  const days = daysBetween(DEMO_TODAY, from);
  if (days === 0) return " Kontrata nis sot.";
  if (days === 1) return " Kontrata nis nesër.";
  return ` Kontrata nis më ${formatDayMonth(from)}, ${formatInDays(days)}.`;
}

/** At least one kept date that has not begun. Without it, "Shto përjashtim" is disabled. */
export const hasComingDates = (state: QytezaData, contract: Contract): boolean =>
  contractDates(contract, state.holidays).some(({ slot }) => isFutureSlot(slot));

const ACT_DEMO_NOTE = "Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar.";

const RENEWAL_STATUS_WORDS: Record<ContractStatus, string> = {
  preparation: "në përgatitje",
  check: "në kontroll",
  approved: "i miratuar",
  active: "aktiv",
};

/** The texts of the record's "Hapi i radhës", after the designer's spec (§1.3). */
export function nextStep(state: QytezaData, contract: Contract): ContractNextStep {
  const waitsFor = contractWaitsFor(state, contract);
  const conflicts = contractConflicts(state, contract);
  const count = conflicts.length;
  const dates = contractDates(contract, state.holidays);

  switch (contract.status) {
    case "preparation": {
      if (contract.missingDocument) {
        return {
          waitsFor,
          sentence: `Mungon ${lowerFirst(contract.missingDocument)}. Kur pala ta sjellë, kontrata mund të dërgohet në kontroll.`,
          action: null,
          primary: false,
          secondary: "receiveContractDocument",
          demoNote: "Vetëm në demo: dokumentin e sjell pala.",
        };
      }
      const original = state.contracts.find(({ id }) => id === contract.renewalOf);
      const after = original ? `, që mbaron më ${formatDayMonth(original.to)}.` : "";
      return {
        waitsFor,
        sentence: "Dokumentet janë gati. Dërgojeni në kontroll: datat gjenerohen dhe kontrollohen për konflikte.",
        action: "sendContractToCheck",
        primary: true,
        ...(original ? { related: { contract: original, before: "Rinovim i ", after } } : {}),
      };
    }

    case "check":
      if (count > 0) {
        return {
          waitsFor,
          sentence: `${count === 1 ? "Zgjidhni konfliktin" : `Zgjidhni ${count} konfliktet`}: zhvendoseni datën ose lëreni jashtë kontratës. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim.`,
          action: "approveContract",
          primary: true,
          disabledReason: `Nuk mund të miratohet ende: ${datesClash(count)} ${clashList(conflicts)}.${startClause(contract)}`,
        };
      }
      if (dates.length === 0) {
        return {
          waitsFor,
          sentence: "Kontrata nuk ka asnjë datë.",
          action: "approveContract",
          primary: true,
          disabledReason: "Nuk mund të miratohet: të gjitha datat janë lënë jashtë kontratës.",
        };
      }
      return {
        waitsFor,
        sentence:
          "Asnjë konflikt. Kontrata mund të miratohet. Pas miratimit, kalon te përgjegjësi i autorizuar për aktivizim.",
        action: "approveContract",
        primary: true,
      };

    case "approved": {
      const step = { waitsFor, action: "activateContract" as const, primary: false, demoNote: ACT_DEMO_NOTE };
      if (count === 1) {
        const [conflict] = conflicts;
        return {
          ...step,
          sentence: `Një datë përplaset ${newClashPhrase(conflict)}. Zgjidheni para aktivizimit.`,
          disabledReason: `Nuk mund të aktivizohet ende: ${formatDayMonthSubject(conflict.date)} përplaset ${newClashPhrase(conflict)}.`,
        };
      }
      if (count > 1) {
        return {
          ...step,
          sentence: `${count} data përplasen me rezervime ose kontrata të reja. Zgjidhini para aktivizimit.`,
          disabledReason: `Nuk mund të aktivizohet ende: ${count} data përplasen me rezervime ose kontrata të reja.`,
        };
      }
      if (dates.length === 0) {
        return {
          ...step,
          sentence: "Kontrata nuk ka asnjë datë.",
          disabledReason: "Nuk mund të aktivizohet: të gjitha datat janë lënë jashtë kontratës.",
        };
      }
      const months = contractMonths(contract, state.holidays).filter(({ kept }) => kept > 0).length;
      const take = dates.length === 1 ? "1 datë zë vend" : `${dates.length} data zënë vend`;
      const owed = months === 1 ? "e 1 muaji" : `e ${months} muajve`;
      return {
        ...step,
        sentence: `Pret aktin e nënshkruar. Kur akti regjistrohet, ${take} në kalendar dhe krijohen detyrimet ${owed}.`,
      };
    }

    case "active": {
      if (needsRenewal(state, contract)) {
        const days = daysBetween(DEMO_TODAY, contract.to);
        const ends =
          days === 0
            ? "Kontrata mbaron sot."
            : `Kontrata mbaron më ${formatDayMonth(contract.to)}, ${formatInDays(days)}.`;
        return {
          waitsFor,
          sentence: `${ends} Nëse pala vazhdon, përgatitni rinovimin: datat e reja kontrollohen për konflikte si në një kontratë të re.`,
          action: "prepareRenewal",
          primary: true,
          secondary: "addContractException",
        };
      }
      const renewal = renewalOf(state, contract);
      const after = renewal ? `, ${RENEWAL_STATUS_WORDS[renewal.status]}.` : "";
      return {
        waitsFor,
        sentence: "Asnjë hap në pritje.",
        action: null,
        primary: false,
        secondary: "addContractException",
        ...(renewal ? { related: { contract: renewal, before: "Rinovimi: ", after } } : {}),
      };
    }
  }
}

export type WaitingItem = { contract: Contract; text: string };
export type WaitingGroup = { waiter: ContractWaiter; label: string; items: WaitingItem[] };

/** The short text after the name of the party: "Klubi i veteranëve të futbollit: 2 konflikte, nis më 16 dhjetor". */
function waitingText(state: QytezaData, contract: Contract, waiter: ContractWaiter): string {
  if (waiter === "party") return lowerFirst(contract.missingDocument ?? "Dokumenti i palës");
  if (waiter === "authorised") return "akti i nënshkruar, për aktivizim";
  const count = contractConflicts(state, contract).length;
  switch (contract.status) {
    case "preparation":
      return "dokumentet gati, për kontroll";
    case "check":
      if (count > 0) {
        const starts = contract.from > DEMO_TODAY ? `, nis më ${formatDayMonth(contract.from)}` : "";
        return `${plural(count, "konflikt", "konflikte")}${starts}`;
      }
      return contractDates(contract, state.holidays).length === 0 ? "pa asnjë datë" : "pa konflikte, për miratim";
    case "approved":
      return count === 1 ? "1 konflikt i ri, para aktivizimit" : `${count} konflikte të reja, para aktivizimit`;
    case "active":
      return contract.to === DEMO_TODAY ? "rinovimi, mbaron sot" : `rinovimi, mbaron më ${formatDayMonth(contract.to)}`;
  }
}

/** The day that matters to the one who waits: the end for a renewal, otherwise the start. */
const dueDate = (contract: Contract): IsoDate => (contract.status === "active" ? contract.to : contract.from);

/** The three sentences above the season: always the three waiters in this order, the soonest contract first. */
export function waitingLines(state: QytezaData): WaitingGroup[] {
  const waiters: ContractWaiter[] = ["staff", "authorised", "party"];
  return waiters.map((waiter) => ({
    waiter,
    label: CONTRACT_WAITER_LABELS[waiter],
    items: state.contracts
      .filter((contract) => contractWaitsFor(state, contract) === waiter)
      .sort((a, b) => (dueDate(a) !== dueDate(b) ? (dueDate(a) < dueDate(b) ? -1 : 1) : a.number < b.number ? -1 : 1))
      .map((contract) => ({ contract, text: waitingText(state, contract, waiter) })),
  }));
}

// Season

/** The dashed band of an ending contract whose renewal is not prepared yet. */
export const RENEWAL_GHOST_TEXT = "Rinovimi, ende pa u përgatitur";

type ContractBand = { kind: "contract"; contract: Contract; from: IsoDate; to: IsoDate; conflicts: number };
/** `contract` is the one to renew. */
type RenewalBand = { kind: "renewal"; contract: Contract; from: IsoDate; to: IsoDate };

/** `from` and `to` are cut to the season. */
export type SeasonBand = (ContractBand | RenewalBand) & { lane: number };

export type SeasonPlace = {
  place: Place;
  /** Contracts in the season, without the renewal bands. */
  contracts: number;
  lanes: number;
  /** In order of `from`. */
  bands: SeasonBand[];
};

/** Bands that overlap go to separate lanes; the first lane that is free again takes the next band. */
export function packLanes<T extends { from: IsoDate; to: IsoDate }>(bands: readonly T[]): (T & { lane: number })[] {
  const laneEnds: IsoDate[] = [];
  return [...bands]
    .sort((a, b) => (a.from !== b.from ? (a.from < b.from ? -1 : 1) : a.to < b.to ? -1 : 1))
    .map((band) => {
      let lane = laneEnds.findIndex((end) => end < band.from);
      if (lane === -1) lane = laneEnds.length;
      laneEnds[lane] = band.to;
      return { ...band, lane };
    });
}

/** One row per sports place, from `SEASON_FROM` to `SEASON_TO`. */
export function seasonPlaces(state: QytezaData): SeasonPlace[] {
  const inSeason = (from: IsoDate, to: IsoDate) => to >= SEASON_FROM && from <= SEASON_TO;
  const cut = (from: IsoDate, to: IsoDate) => ({
    from: from < SEASON_FROM ? SEASON_FROM : from,
    to: to > SEASON_TO ? SEASON_TO : to,
  });

  return state.places
    .filter((place) => place.kind === "sports")
    .map((place) => {
      const bands: (ContractBand | RenewalBand)[] = [];
      for (const contract of state.contracts) {
        if (contract.placeId !== place.id || !inSeason(contract.from, contract.to)) continue;
        const conflicts = contractConflicts(state, contract).length;
        bands.push({ kind: "contract", contract, ...cut(contract.from, contract.to), conflicts });
        if (needsRenewal(state, contract)) {
          bands.push({ kind: "renewal", contract, from: addDays(contract.to, 1), to: SEASON_TO });
        }
      }
      const placed = packLanes(bands);
      return {
        place,
        contracts: placed.filter(({ kind }) => kind === "contract").length,
        lanes: placed.reduce((lanes, { lane }) => Math.max(lanes, lane + 1), 0),
        bands: placed,
      };
    });
}

// New contracts

/** "K-2026-018": one after the highest number. */
export function nextContractNumber(contracts: readonly Contract[]): string {
  const last = Math.max(0, ...contracts.map(({ number }) => Number(number.slice(-3))));
  return `K-2026-${String(last + 1).padStart(3, "0")}`;
}

export type ContractInput = {
  partyName: string;
  /** Lower case, e.g. "klub sportiv". */
  partyKind: string;
  representativeName: string;
  representativePhone: string;
  placeId: string;
  /** 0 = Monday … 6 = Sunday. */
  weekdays: readonly number[];
  start: ClockTime;
  end: ClockTime;
  from: IsoDate;
  to: IsoDate;
};

/** The messages of the new-contract sheet, after the designer's spec (§3.4). */
export const CONTRACT_INPUT_PROBLEM_TEXT = {
  party: "Shkruani emrin e palës.",
  representative: "Shkruani emrin e përfaqësuesit.",
  phone: "Shkruani numrin e telefonit vetëm me shifra.",
  place: "Kontratat bëhen vetëm për ambientet sportive. Zgjidhni një palestër, fushë ose Sportin e Vogël.",
  weekdays: "Zgjidhni të paktën një ditë të javës.",
  hours_order: "Ora e mbarimit duhet të jetë pas nisjes.",
  hours_range: `Orari duhet të jetë brenda orëve ${DAY_START}–${DAY_END}.`,
  past: "Data e nisjes ka kaluar. Zgjidhni sot ose një ditë më vonë.",
  period: "Data e mbarimit nuk mund të jetë para datës së nisjes.",
  no_dates: "Ky model nuk jep asnjë datë në këtë periudhë. Zgjidhni ditë të tjera ose një periudhë më të gjatë.",
} as const;

export type ContractInputProblem = keyof typeof CONTRACT_INPUT_PROBLEM_TEXT;

/** Digits and spaces, a "+" in front allowed. */
const PHONE = /^\+?\d[\d\s]*$/;

/**
 * Everything wrong with the input of a new contract, in the order of the form. The phone is optional and checked only
 * when it is filled. The kind of the party comes from a list; an empty one counts as a missing party.
 */
export function contractInputProblems(state: QytezaData, input: ContractInput): ContractInputProblem[] {
  const problems: ContractInputProblem[] = [];
  if (!input.partyName.trim() || !input.partyKind.trim()) problems.push("party");
  if (!input.representativeName.trim()) problems.push("representative");
  const phone = input.representativePhone.trim();
  if (phone && !PHONE.test(phone)) problems.push("phone");
  const place = state.places.find(({ id }) => id === input.placeId);
  if (!place || place.kind !== "sports" || !place.pricePerHour) problems.push("place");
  const daysOk =
    input.weekdays.length > 0 && input.weekdays.every((day) => Number.isInteger(day) && day >= 0 && day <= 6);
  if (!daysOk) problems.push("weekdays");
  if (input.start >= input.end) problems.push("hours_order");
  else if (!isValidSlot(input)) problems.push("hours_range");
  if (input.from < DEMO_TODAY) problems.push("past");
  if (input.to < input.from) problems.push("period");
  else if (daysOk && patternDates(input).every((date) => state.holidays.includes(date))) problems.push("no_dates");
  return problems;
}

/** The first problem, or null when the contract can be saved. */
export const contractInputProblem = (state: QytezaData, input: ContractInput): ContractInputProblem | null =>
  contractInputProblems(state, input)[0] ?? null;

// The signed act

/** What is kept of what was typed: "Nr. prot. 1207" and "1207" both keep "1207"; another reference stays as written. */
export const actReference = (typed: string): string => typed.trim().replace(/^nr\.?\s*prot\.?\s*/i, "");

const isProtocolNumber = (reference: string): boolean => /^\d[\d/.-]*$/.test(reference);

/** "1184" → "Nr. prot. 1184"; another reference as written. */
export const formatActReference = (reference: string): string =>
  isProtocolNumber(reference) ? `Nr. prot. ${reference}` : reference;

// History

/** The same sentences for the sample history and for what the store adds. */
export const CONTRACT_HISTORY_TEXT = {
  prepared: "Përgatitur nga stafi i QSK-së.",
  preparedAsRenewal: (original: Contract) => `Përgatitur nga stafi i QSK-së si rinovim i kontratës ${original.number}.`,
  documentReceived: (document: string) => `U dorëzua ${lowerFirst(document)}.`,
  sentToCheck: ({ generated, holidays }: Pick<ContractTotals, "generated" | "holidays">, conflicts: number) => {
    const parts = [`${generated} nga modeli javor`];
    if (holidays > 0) parts.push(`${plural(holidays, "festë zyrtare", "festa zyrtare")} lënë jashtë`);
    parts.push(conflicts > 0 ? `${conflicts} me konflikt` : "pa konflikte");
    return `Datat u gjeneruan: ${parts.join(", ")}.`;
  },
  dateMoved: (date: IsoDate, to: ContractSlot) =>
    to.date === date
      ? `Data ${formatDayMonth(date)} u zhvendos në ${formatTimeRange(to.start, to.end)}, po atë ditë.`
      : `Data ${formatDayMonth(date)} u zhvendos: ${WEEKDAYS[weekdayIndex(to.date)]}, ${formatDayMonth(to.date)}, ${formatTimeRange(to.start, to.end)}.`,
  dateLeftOut: (date: IsoDate, reason: string) =>
    `Data ${formatDayMonth(date)} u la jashtë kontratës. Arsyeja: ${reason}.`,
  moveUndone: (date: IsoDate, slot: Pick<ContractSlot, "start" | "end">) =>
    `Kthyer mbrapsht: ${formatDayMonth(date)} kthehet në ${formatTimeRange(slot.start, slot.end)}, si në modelin javor.`,
  leftOutUndone: (date: IsoDate) => `Kthyer mbrapsht: ${formatDayMonth(date)} hyn përsëri në kontratë.`,
  approved: (dates: number) => `Miratuar. ${plural(dates, "datë", "data")}, pa konflikte.`,
  activated: (reference: string) =>
    `Aktivizuar nga përgjegjësi i autorizuar, akt ${isProtocolNumber(reference) ? `nr. prot. ${reference}` : reference}.`,
  exception: (date: IsoDate, reason: string) =>
    `Përjashtim: ${formatDayMonth(date)} lihet jashtë kontratës. Arsyeja: ${reason}.`,
  renewalPrepared: (renewal: Contract) =>
    `Rinovimi u përgatit: kontrata ${renewal.number}, ${formatPeriod(renewal.from, renewal.to)}.`,
} as const;
