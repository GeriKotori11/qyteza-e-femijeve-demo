import { formatMoment } from "@/components/qyteza/moment";
import { DEMO_TODAY, formatDayMonth, formatMoney, formatTimeRange } from "@/data/qyteza/format";
import type { FinancePayment, OwedPayment, PaymentMatch, VerifiedPayment } from "@/data/qyteza/payments";
import type { MismatchKind } from "@/data/qyteza/types";
import { type ChosenFilters, type FilterBlock, isAllowed } from "@/lib/filters";
import { searchable } from "@/lib/searchable";

export const SEARCH_ID = "kerko-pagesat";
export const VERIFIED_ID = "verifikuar-sot";
export const rowId = (paymentId: string): string => `pagesa-${paymentId}`;
export const groupHeadingId = (groupId: GroupId): string => `grupi-${groupId}`;

export type GroupId = "mismatch" | "matches" | "missing" | "case";

/** In the order of the screen: first what needs a look, last what Finance has put aside. */
const groups: readonly { id: GroupId; label: string }[] = [
  { id: "mismatch", label: "Nuk përputhen" },
  { id: "matches", label: "Përputhen" },
  { id: "missing", label: "Ende pa mbërritur" },
  { id: "case", label: "Raste të hapura" },
];

export type PaymentGroup = { id: GroupId; label: string; payments: FinancePayment[] };

const groupOf = ({ match, openCase }: Pick<FinancePayment, "match" | "openCase">): GroupId =>
  openCase ? "case" : match.state;

/** Groups without rows are left out. */
export function groupPayments(payments: FinancePayment[]): PaymentGroup[] {
  return groups
    .map((group) => ({
      ...group,
      payments: payments.filter((payment) => groupOf(payment) === group.id),
    }))
    .filter(({ payments: inGroup }) => inGroup.length > 0);
}

/** The payer, the child, and the reference as it is owed and as it was written in the bank. */
export function matchesSearch(payment: OwedPayment & { match?: PaymentMatch }, search: string): boolean {
  const { payer, what, reference, match } = payment;
  return searchable([payer, what, reference, match?.line?.reference].join("\n")).includes(searchable(search.trim()));
}

export const paymentFilters: readonly FilterBlock[] = [
  {
    id: "kind",
    label: "Lloji",
    options: [
      { value: "registration", label: "Regjistrime" },
      { value: "booking", label: "Rezervime" },
    ],
  },
  {
    id: "state",
    label: "Gjendja",
    options: [...groups.map(({ id, label }) => ({ value: id, label })), { value: "verified", label: "Verifikuar sot" }],
  },
];

/** Without a match it is a payment that was verified today. */
export function matchesFilters(payment: FinancePayment | VerifiedPayment, chosen: ChosenFilters): boolean {
  const state = "match" in payment ? groupOf(payment) : "verified";
  return isAllowed(chosen, "kind", payment.slot ? "booking" : "registration") && isAllowed(chosen, "state", state);
}

const KIND_WORDS: Record<MismatchKind, string> = {
  part: "Pagesë e pjesshme",
  excess: "Tepricë",
  reference: "Referencë e pasaktë",
  late: "Pagesë e vonuar",
};

export function matchWord({ state, kind }: PaymentMatch): string {
  if (kind) return KIND_WORDS[kind];
  return state === "matches" ? "Përputhet" : "Pa mbërritur";
}

/** What exactly does not match: under the word in a row, and as a sentence in the details. */
export function mismatchText({ amount, due, reference, match }: FinancePayment): { note: string; sentence: string } {
  const { kind, line } = match;
  if (kind === "part") {
    const missing = formatMoney(amount - line.amount);
    return { note: `mungojnë ${missing}`, sentence: `Mungojnë ${missing}.` };
  }
  if (kind === "excess") {
    const excess = formatMoney(line.amount - amount);
    return { note: `${excess} më shumë`, sentence: `Në ekstrakt ka ${excess} më shumë.` };
  }
  if (kind === "late" && due) {
    return { note: `afati ishte ${formatDayMonth(due)}`, sentence: "Pagesa mbërriti pas afatit." };
  }
  if (kind === "reference") {
    const [owed, written] = [reference, line.reference].map((text) =>
      text.slice(commonStart(reference, line.reference)),
    );
    return owed.length === 2 && written === `${owed[1]}${owed[0]}`
      ? { note: "dy shifra të shkëmbyera", sentence: "Dy shifrat e fundit të referencës janë shkëmbyer." }
      : { note: "nuk i përket asnjë detyrimi", sentence: "Referenca në ekstrakt nuk i përket asnjë detyrimi." };
  }
  return { note: "", sentence: "" };
}

/** How many characters two references share before they differ. */
export function commonStart(a: string, b: string): number {
  const index = [...a].findIndex((character, position) => character !== b[position]);
  return index < 0 ? a.length : index;
}

/** "sot 20:00–21:00" or "16 dhjetor 18:00–19:00" */
export const formatSlot = ({ date, start, end }: NonNullable<OwedPayment["slot"]>): string =>
  `${date === DEMO_TODAY ? "sot" : formatDayMonth(date)} ${formatTimeRange(start, end)}`;

/** A moment in the middle of a sentence: "sot, 12:48" or "më 11 dhjetor, 13:35". */
export function momentInText(value: string): string {
  const moment = formatMoment(value);
  return /^\d/.test(moment) ? `më ${moment}` : moment.toLowerCase();
}

type ComparedField = {
  label: "Shuma" | "Referenca" | "Paguesi" | "Data";
  owed: string;
  /** Missing as long as the payment is not on the statement. */
  paid?: string;
  /** null where there is nothing to compare. */
  isSame: boolean | null;
};

/** What is owed beside what arrived. The payer is shown, but a different one does not decide anything. */
export function comparePayment({ amount, reference, payer, due, match: { line } }: FinancePayment): ComparedField[] {
  // The day and the month stay together where the column is narrow.
  const dueText = due
    ? `Afati ${due === DEMO_TODAY ? "sot, " : ""}${formatDayMonth(due).replace(" ", "\u00a0")}`
    : "Pa afat";
  return [
    {
      label: "Shuma",
      owed: formatMoney(amount),
      paid: line && formatMoney(line.amount),
      isSame: line ? line.amount === amount : null,
    },
    { label: "Referenca", owed: reference, paid: line?.reference, isSame: line ? line.reference === reference : null },
    { label: "Paguesi", owed: payer, paid: line?.payer, isSame: line ? line.payer === payer : null },
    {
      label: "Data",
      owed: dueText,
      paid: line && formatDayMonth(line.date),
      isSame: line && due ? line.date <= due : null,
    },
  ];
}

/** "Shuma, paguesi dhe data përputhen." */
export function sameFieldsText(payment: FinancePayment): string {
  const same = comparePayment(payment)
    .filter(({ isSame }) => isSame)
    .map(({ label }, index) => (index === 0 ? label : label.toLowerCase()));
  if (same.length === 4) return "Të katër të dhënat përputhen.";
  if (same.length < 2) return same.length === 1 ? `${same[0]} përputhet.` : "";
  return `${same.slice(0, -1).join(", ")} dhe ${same.at(-1)} përputhen.`;
}
