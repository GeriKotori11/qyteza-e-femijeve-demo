import { formatDateTime } from "./format";
import type { ApplicationAction } from "./selectors";

/** Local date, "2026-12-14". */
export type IsoDate = string;
/** Local date and time, "2026-12-14T16:40". Never has a time zone. */
export type IsoDateTime = string;
/** Local clock time, "16:40". Always two digits, so times compare as strings. */
export type ClockTime = string;

export type Gender = "f" | "m";

export type Guardian = { id: string; name: string; phone: string };

export type Child = { id: string; name: string; gender: Gender; birthDate: IsoDate; guardianId: string };

export type Course = { id: string; name: string; category: string };

export type Group = {
  id: string;
  courseId: string;
  /** The part after the course name, e.g. "7–9 vjeç". Use `groupTitle` for both together. */
  name: string;
  ageFrom: number;
  ageTo: number;
  capacity: number;
  instructor: string;
  placeId: string;
  scheduleText: string;
  fee: number;
  cycle: string;
};

/** `enrolledAt` keeps a new child out of sessions that ended before the registration. */
export type Enrollment = { groupId: string; childId: string; enrolledAt: IsoDateTime };

export const APPLICATION_STATUS_LABELS = {
  submitted: "Dorëzuar",
  under_review: "Në shqyrtim",
  needs_info: "Kërkon plotësim",
  waiting_list: "Në listë pritjeje",
  offered: "Ofertë aktive",
  awaiting_payment: "Në pritje pagese",
  payment_verification: "Pagesë në verifikim",
  paid_awaiting_staff: "Paguar · Në pritje konfirmimi nga stafi",
  registered: "Regjistruar",
  refused: "Refuzuar",
  expired: "Skaduar",
  cancelled: "Anuluar",
} as const;

export type ApplicationStatus = keyof typeof APPLICATION_STATUS_LABELS;

/**
 * When something happened. The clock of the demo stands still, so what is done in it all has one time: `order` counts it.
 * The sample data needs no order, because its times differ.
 */
export type Stamp = { at: IsoDateTime; order?: number };

export type HistoryEvent = Stamp & { action: ApplicationAction | "apply" | "expire"; by: string; text: string };

type PaymentMethod = "bank" | "online" | "pos";

export type Payment = {
  reference: string;
  amount: number;
  due: IsoDate;
  method?: PaymentMethod;
  documentSentAt?: IsoDateTime;
};

export type Application = {
  id: string;
  childId: string;
  groupId: string;
  submittedAt: IsoDateTime;
  status: ApplicationStatus;
  infoRequest?: string;
  infoAnswer?: string;
  /** Present only while the status is "offered". */
  offerDeadline?: IsoDateTime;
  payment?: Payment;
  /** Why it was refused or expired. */
  reason?: string;
  /** Oldest first. Several events can share one time (the demo clock stands still), so reverse it, do not sort it. */
  history: HistoryEvent[];
};

/** "Not marked" is the absence of a mark, shown as null where a value is needed. */
export type AttendanceMark = "present" | "absent" | "excused";

export type AttendanceCorrection = Stamp & {
  childId: string;
  from: AttendanceMark | null;
  to: AttendanceMark;
  reason: string;
};

export type Session = {
  id: string;
  groupId: string;
  date: IsoDate;
  start: ClockTime;
  end: ClockTime;
  placeId: string;
  cancelledReason?: string;
  submittedAt?: IsoDateTime;
  /** See `Stamp`. */
  submittedOrder?: number;
  /** Who was in the session when its attendance was submitted in the demo. The sample sessions do not have it. */
  submittedChildIds?: string[];
  marks: Partial<Record<string, AttendanceMark>>;
  /** Absences the family announced in advance: child id to reason. */
  notices: Partial<Record<string, string>>;
  /** When the family announced each of them. */
  noticedAt: Partial<Record<string, Stamp>>;
  /** Oldest first. */
  corrections: AttendanceCorrection[];
};

export type Place = {
  id: string;
  name: string;
  kind: "sports" | "room";
  /** Only places that take individual bookings have a price. */
  pricePerHour?: number;
};

export const ENTRY_KIND_LABELS = {
  course: "Kurs",
  contract: "Kontratë",
  school: "Mësim shkollor",
  booking: "Rezervim",
  event: "Aktivitet publik",
  maintenance: "Mirëmbajtje",
} as const;

export type EntryKind = keyof typeof ENTRY_KIND_LABELS;

export const BOOKING_STATUS_LABELS = {
  awaiting_payment: "Në pritje pagese",
  payment_verification: "Pagesë në verifikim",
  awaiting_reception: "Paguar · Në pritje të Recepsionit",
  confirmed: "Konfirmuar",
} as const;

export type BookingStatus = keyof typeof BOOKING_STATUS_LABELS;

export type Booking = {
  status: BookingStatus;
  contactName: string;
  phone: string;
  price: number;
  code: string;
  /** When the citizen sent the document of the payment. From then on it waits for Finance. */
  documentSent?: Stamp;
  paymentVerified?: Stamp;
};

type EntryBase = { id: string; placeId: string; date: IsoDate; start: ClockTime; end: ClockTime; title: string };

export type BookingEntry = EntryBase & {
  kind: "booking";
  courseId?: undefined;
  contractId?: undefined;
  booking: Booking;
};

type CourseEntry = EntryBase & { kind: "course"; courseId: string; contractId?: undefined; booking?: undefined };

/** One date of an active contract. Made from the contract (see `contractEntries`), never written by hand. */
export type ContractEntry = EntryBase & {
  kind: "contract";
  contractId: string;
  courseId?: undefined;
  booking?: undefined;
};

type OtherEntry = EntryBase & {
  kind: Exclude<EntryKind, "booking" | "course" | "contract">;
  courseId?: undefined;
  contractId?: undefined;
  booking?: undefined;
};

/** Narrow with `entry.kind` to reach `entry.booking`, `entry.courseId` or `entry.contractId`. */
export type CalendarEntry = BookingEntry | CourseEntry | ContractEntry | OtherEntry;

/** A cancelled booking leaves the calendar, so its time is free again. The reason is kept here. */
export type CancelledBooking = { entry: BookingEntry; reason: string; at: IsoDateTime };

/** One line of the bank statement. The reference is what the payer wrote, right or wrong. */
export type StatementLine = { id: string; reference: string; amount: number; payer: string; date: IsoDate };

/** Too little, too much, another reference, after the deadline. */
export type MismatchKind = "part" | "excess" | "reference" | "late";

/** Finance opened it, because the payment cannot simply be verified. */
export type PaymentCase = Stamp & {
  /** Of the application or of the calendar entry. */
  paymentId: string;
  /** null when everything matched and Finance had another reason. */
  kind: MismatchKind | null;
  reason: string;
};

// Contracts

export const CONTRACT_STATUS_LABELS = {
  preparation: "Në përgatitje",
  check: "Në kontroll",
  approved: "Miratuar · Në pritje aktivizimi",
  active: "Aktive",
} as const;

export type ContractStatus = keyof typeof CONTRACT_STATUS_LABELS;

/** A club or an institution. `kind` is lower case, e.g. "klub sportiv". */
export type ContractParty = { name: string; kind: string };

export type ContractRepresentative = { name: string; phone: string };

/** The signed act that activated the contract. `reference` is the protocol number alone, e.g. "1184". */
export type ContractAct = { reference: string; date: IsoDate };

/** "signed": the signed contract. "draft": the draft contract. Without a kind: a document of the party. */
export type ContractDocumentKind = "signed" | "draft";

export type ContractDocument = { name: string; date: IsoDate; kind?: ContractDocumentKind };

/** Where and when one date of a contract takes place. */
export type ContractSlot = { date: IsoDate; start: ClockTime; end: ClockTime };

/** One date of the weekly pattern left out of the contract on request, after it was activated. */
export type ContractException = Stamp & { date: IsoDate; reason: string };

/**
 * One date of the weekly pattern left out before activation, while the dates are checked (for example for a conflict).
 * After activation a date is left out with a `ContractException`.
 */
export type ContractLeftOut = Stamp & { date: IsoDate; reason: string };

/** One date of the weekly pattern held somewhere else in time. `date` stays the date of the pattern. */
export type ContractMove = Stamp & { date: IsoDate; to: ContractSlot };

/** "2026-09" */
export type MonthKey = string;

export const CONTRACT_PAYMENT_LABELS = {
  paid: "Paguar",
  payment_verification: "Pagesë në verifikim",
  awaiting: "Në pritje pagese",
} as const;

export type ContractPaymentState = keyof typeof CONTRACT_PAYMENT_LABELS;

export type ContractHistoryAction =
  | "prepared"
  | "document_requested"
  | "document_received"
  | "sent_to_check"
  | "date_moved"
  | "date_left_out"
  | "date_restored"
  | "approved"
  | "activated"
  | "exception"
  | "renewal_prepared"
  | "annex";

export type ContractHistoryEvent = Stamp & {
  action: ContractHistoryAction;
  by: string;
  text: string;
  /** Only on "sent_to_check": how many dates had a conflict when they were checked. */
  conflicts?: number;
};

export type Contract = {
  /** The same as `number` in the demo. */
  id: string;
  /** "K-2026-016" */
  number: string;
  party: ContractParty;
  representative: ContractRepresentative;
  placeId: string;
  /** 0 = Monday … 6 = Sunday, as `weekdayIndex` counts. */
  weekdays: number[];
  start: ClockTime;
  end: ClockTime;
  /** The period, both days included. */
  from: IsoDate;
  to: IsoDate;
  tariffPerDate: number;
  paymentPlan: string;
  status: ContractStatus;
  /** What the party still owes before the contract can go on, e.g. "Autorizimi i përfaqësueses". */
  missingDocument?: string;
  /** Present once the contract is active. */
  act?: ContractAct;
  /** Oldest first. */
  documents: ContractDocument[];
  exceptions: ContractException[];
  /** Dates left out before activation. Absent when there are none. */
  leftOut?: ContractLeftOut[];
  moves: ContractMove[];
  /** Months with an amount owed and its state. A month that is not here is not owed yet. */
  paidMonths: Partial<Record<MonthKey, ContractPaymentState>>;
  /** The id of the contract this one renews. */
  renewalOf?: string;
  /** Oldest first, like the history of an application. */
  history: ContractHistoryEvent[];
};

/** Names used as `by` in the history of a contract. */
export const CONTRACT_ACTORS = { staff: "Stafi i QSK-së", authorised: "Përgjegjësi i autorizuar" } as const;

export type QytezaData = {
  courses: Course[];
  groups: Group[];
  places: Place[];
  guardians: Guardian[];
  children: Child[];
  enrollments: Enrollment[];
  applications: Application[];
  sessions: Session[];
  calendar: CalendarEntry[];
  cancelledBookings: CancelledBooking[];
  statement: StatementLine[];
  paymentCases: PaymentCase[];
  contracts: Contract[];
  /** Public holidays. A contract leaves them out of its dates. */
  holidays: IsoDate[];
};

export function markLabel(mark: AttendanceMark | null | undefined, gender: Gender): string {
  if (mark === "present") return gender === "f" ? "E pranishme" : "I pranishëm";
  if (mark === "absent") return "Mungesë";
  if (mark === "excused") return "Mungesë e justifikuar";
  return "Pa shënuar";
}

/** Names used as `by` in the history when no family member acted. */
export const ACTORS = { staff: "Stafi i Qytezës", finance: "Financa", system: "Sistemi" } as const;

/** The same sentences for the sample history and for events added by the store. */
export const HISTORY_TEXT = {
  submitted: "Aplikimi u dorëzua.",
  reviewStarted: "Filloi shqyrtimi.",
  infoRequested: (text: string) => `U kërkua plotësim: ${text}`,
  infoAnswered: (text: string) => `Familja plotësoi informacionin: ${text}`,
  approved: "U hap mundësia e pagesës.",
  waitingList: "Aplikimi kaloi në listën e pritjes.",
  offered: (deadline: IsoDateTime) => `Vendi iu ofrua familjes. Afati i ofertës: ${formatDateTime(deadline)}.`,
  offerAccepted: "Familja e pranoi ofertën.",
  offerRefused: "Familja e refuzoi ofertën.",
  offerExpired: "Afati i ofertës kaloi pa përgjigje.",
  documentSent: "Familja dërgoi dokumentin e pagesës.",
  paymentVerified: "Pagesa u verifikua.",
  registered: "Regjistrimi u konfirmua.",
  refused: (reason: string) => `Aplikimi u refuzua. Arsyeja: ${reason}`,
  cancelled: "Familja e anuloi aplikimin.",
} as const;
