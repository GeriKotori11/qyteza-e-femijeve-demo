// What Finance works with: what is owed, what the bank statement shows, and whether the two meet. Nothing here is stored.
// The store keeps only the lines of the statement and the opened cases, and asks `canVerify` before it moves anything.
//
// Not decided by the client (questions 25 and 26), so there is no rule for it: what closes a case, what happens with a
// part, late or excess payment, and how a wrong verification is taken back.
import { DEMO_TODAY } from "./format";
import { applicationDetails, compareNewest, getPlace, groupTitle } from "./selectors";
import type {
  Application,
  BookingEntry,
  CalendarEntry,
  IsoDate,
  IsoDateTime,
  MismatchKind,
  PaymentCase,
  QytezaData,
  Stamp,
  StatementLine,
} from "./types";

/** One shape for the payment of an application and of a booking. */
export type OwedPayment = {
  /** Of the application or of the calendar entry. */
  id: string;
  reference: string;
  amount: number;
  payer: string;
  /** "Enis Mema, Matematikë 8–10 vjeç" or "Fusha e Qytezës". */
  what: string;
  /** Only applications. */
  courseId?: string;
  /** Only applications: a booking has no deadline for its payment. */
  due?: IsoDate;
  /** Only bookings. */
  slot?: Pick<CalendarEntry, "date" | "start" | "end">;
  /** When the document of the payment was sent. */
  sentAt?: IsoDateTime;
};

export type PaymentMatch =
  | { state: "matches"; kind?: undefined; line: StatementLine }
  | { state: "mismatch"; kind: MismatchKind; line: StatementLine }
  | { state: "missing"; kind?: undefined; line?: undefined };

export type FinancePayment = OwedPayment & { match: PaymentMatch; openCase?: PaymentCase };

const bookingsOf = (entries: CalendarEntry[]): BookingEntry[] => entries.filter((entry) => entry.kind === "booking");

/** Nothing while the family has not been asked to pay. */
function owedByFamily(state: QytezaData, application: Application): OwedPayment[] {
  const { id, groupId, payment } = application;
  if (!payment) return [];
  const { child, guardian, course } = applicationDetails(state, application);
  return [
    {
      id,
      reference: payment.reference,
      amount: payment.amount,
      payer: guardian.name,
      what: `${child.name}, ${groupTitle(state, groupId)}`,
      courseId: course.id,
      due: payment.due,
      sentAt: payment.documentSentAt,
    },
  ];
}

function owedForBooking(state: QytezaData, { id, placeId, date, start, end, booking }: BookingEntry): OwedPayment {
  return {
    id,
    reference: booking.code,
    amount: booking.price,
    payer: booking.contactName,
    what: getPlace(state, placeId).name,
    slot: { date, start, end },
    sentAt: booking.documentSent?.at,
  };
}

/** The day, and for a booking also the hour, by which the matter presses. */
const pressesAt = ({ due, slot }: OwedPayment): string => due ?? (slot ? `${slot.date}T${slot.start}` : "");

const compareText = (a: string, b: string): number => a.localeCompare(b);

/** What waits for Finance, also with an open case. What is due or takes place first stands first. */
export function financePayments(state: QytezaData): FinancePayment[] {
  const bookings = bookingsOf(state.calendar);
  const owed = [
    ...state.applications
      .filter(({ status }) => status === "payment_verification")
      .flatMap((application) => owedByFamily(state, application)),
    ...bookings
      .filter(({ booking }) => booking.status === "payment_verification")
      .map((entry) => owedForBooking(state, entry)),
  ];
  // Settled and cancelled debts too: their lines are not free for somebody else.
  const references = new Set([
    ...state.applications.flatMap(({ payment }) => payment?.reference ?? []),
    ...[...bookings, ...state.cancelledBookings.map(({ entry }) => entry)].map(({ booking }) => booking.code),
  ]);
  const matches = matchPayments(owed, state.statement, references);

  return owed
    .map((payment) => ({
      ...payment,
      match: matches.get(payment.id) ?? { state: "missing" as const },
      openCase: state.paymentCases.find(({ paymentId }) => paymentId === payment.id),
    }))
    .sort((a, b) => compareText(pressesAt(a), pressesAt(b)) || compareText(a.reference, b.reference));
}

/**
 * The line of each debt, by its id. It is the line with exactly its reference. Without one, it is a line of the same payer
 * and amount whose reference belongs to no debt at all: somebody wrote the reference wrong. Each line is used once, and
 * the payment that was sent first has the first choice. `references` are those of every debt, the settled ones too.
 */
export function matchPayments(
  owed: readonly OwedPayment[],
  lines: readonly StatementLine[],
  references: ReadonlySet<string>,
): Map<string, PaymentMatch> {
  const strays = lines.filter(({ reference }) => !references.has(reference));
  const inOrder = [...owed].sort(
    (a, b) => compareText(a.sentAt ?? "", b.sentAt ?? "") || compareText(a.reference, b.reference),
  );

  return new Map(
    inOrder.map((payment): [string, PaymentMatch] => {
      const exact = lines.find(({ reference }) => reference === payment.reference);
      if (exact) return [payment.id, compare(payment, exact)];
      const index = strays.findIndex(({ payer, amount }) => payer === payment.payer && amount === payment.amount);
      if (index < 0) return [payment.id, { state: "missing" }];
      const [line] = strays.splice(index, 1);
      return [payment.id, { state: "mismatch", kind: "reference", line }];
    }),
  );
}

/** The amount comes first: a payment that is too small and late is first of all too small. */
function compare({ amount, due }: OwedPayment, line: StatementLine): PaymentMatch {
  if (line.amount < amount) return { state: "mismatch", kind: "part", line };
  if (line.amount > amount) return { state: "mismatch", kind: "excess", line };
  if (due && line.date > due) return { state: "mismatch", kind: "late", line };
  return { state: "matches", line };
}

/** Only a payment that matches, and no more once Finance has opened a case for it. */
export function canVerify(state: QytezaData, paymentId: string): boolean {
  const payment = financePayments(state).find(({ id }) => id === paymentId);
  return payment?.match.state === "matches" && !payment.openCase;
}

export type VerifiedPayment = OwedPayment & Stamp;

/** Newest first. A payment stays verified, whatever happens to the application or the booking afterwards. */
export function verifiedToday(state: QytezaData): VerifiedPayment[] {
  const bookings = [...bookingsOf(state.calendar), ...state.cancelledBookings.map(({ entry }) => entry)];
  return [
    ...state.applications.flatMap((application) => {
      const verified = application.history.find(({ action }) => action === "verifyPayment");
      if (!verified) return [];
      return owedByFamily(state, application).map((owed) => ({ ...owed, at: verified.at, order: verified.order }));
    }),
    ...bookings.flatMap((entry) => {
      const { paymentVerified } = entry.booking;
      return paymentVerified ? [{ ...owedForBooking(state, entry), ...paymentVerified }] : [];
    }),
  ]
    .filter(({ at }) => at.startsWith(DEMO_TODAY))
    .sort(compareNewest);
}
