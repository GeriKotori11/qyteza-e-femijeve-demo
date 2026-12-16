// What each person is told. Nothing here is stored: every line is read from the applications, sessions and bookings, so it
// can never say something else than the screens do. The store keeps only the ids that were read.
//
// Left out because the client has not decided it (question 23): "Mungesë e justifikuar" makes no notification. An offer
// that expired and an application the family cancelled are not on the agreed list either.
import { contractConflicts } from "./contracts";
import { DEMO_TODAY, formatDayMonth, formatTime, formatTimeRange } from "./format";
import { financePayments } from "./payments";
import { DEMO_GUARDIAN_ID, DEMO_INSTRUCTOR } from "./sample-data";
import {
  childrenOf,
  compareNewest,
  getChild,
  getGroup,
  getGuardian,
  getPlace,
  groupTitle,
  sessionChildren,
  sessionPhase,
} from "./selectors";
import {
  type Application,
  type AttendanceMark,
  type BookingEntry,
  type Contract,
  type ContractHistoryEvent,
  type HistoryEvent,
  markLabel,
  type QytezaData,
  type Session,
  type Stamp,
} from "./types";

export type PersonId = "stafi" | "instruktori" | "recepsioni" | "prindi" | "financa" | "drejtimi" | "qsk";

/** The exact thing a line is about: an application, a session, a booking, a contract, or the payment of one of them. */
export type NotificationTarget = {
  id: string;
  /** The child inside a session. */
  childId?: string;
};

export type QytezaNotification = Stamp & {
  /** The same for as long as the demo runs, also when the text changes because the matter is settled. */
  id: string;
  title: string;
  /** Whom and what it is about: "Ana Hoxha · Pikturë 7–9 vjeç". */
  about: string;
  /** Bookings have none. */
  courseId?: string;
  /** A deadline only while the person can still meet it. */
  note?: { kind: "deadline" | "day" | "mark"; text: string };
  target: NotificationTarget;
  isRead: boolean;
};

type Line = Omit<QytezaNotification, "isRead">;

/** Newest first. */
export function notificationsFor(
  state: QytezaData & { readNotificationIds: readonly string[] },
  personId: string,
): QytezaNotification[] {
  const read = new Set(state.readNotificationIds);
  return linesFor(state, personId).map((line) => ({ ...line, isRead: read.has(line.id) }));
}

export const allNotificationIds = (state: QytezaData): string[] =>
  Object.keys(LINES).flatMap((personId) => linesFor(state, personId).map(({ id }) => id));

const LINES: Record<PersonId, (state: QytezaData) => Line[]> = {
  stafi: (state) => state.applications.flatMap((application) => applicationLines(state, application, "stafi")),
  instruktori: instructorLines,
  recepsioni: receptionLines,
  prindi: parentLines,
  financa: financeLines,
  // The management only looks: nothing waits for them.
  drejtimi: () => [],
  qsk: (state) => state.contracts.flatMap((contract) => contractLines(state, contract)),
};

function linesFor(state: QytezaData, personId: string): Line[] {
  const lines = Object.hasOwn(LINES, personId) ? LINES[personId as PersonId](state) : [];
  return lines.sort(compareNewest);
}

const stampOf = ({ at, order }: Stamp): Stamp => ({ at, order });

const childAndGroup = (state: QytezaData, childId: string, groupId: string) => ({
  about: `${getChild(state, childId).name} · ${groupTitle(state, groupId)}`,
  courseId: getGroup(state, groupId).courseId,
});

// Applications

type Text = Pick<Line, "title" | "note">;

/** Null for an event this person is not told about. `isOpen`: nothing has happened since, so it still asks for an answer. */
type Wording = (event: HistoryEvent, application: Application, isOpen: boolean) => Text | null;

const staffWording: Wording = ({ action }, _, isOpen) => {
  switch (action) {
    case "apply":
      return { title: "Aplikim i ri" };
    case "answerInfo":
      return { title: "Familja plotësoi informacionin" };
    case "acceptOffer":
      return { title: "Familja e pranoi ofertën" };
    case "refuseOffer":
      return { title: "Familja e refuzoi ofertën" };
    case "sendPaymentDocument":
      return { title: "U dërgua dokumenti i pagesës" };
    case "verifyPayment":
      return { title: isOpen ? "Regjistrimi pret konfirmimin tuaj" : "Pagesa u verifikua" };
    default:
      return null;
  }
};

/** Says nothing about the queue, the size of the group or held places. */
const parentWording: Wording = ({ action }, { offerDeadline, payment }, isOpen) => {
  switch (action) {
    case "offerNextPlace":
      if (!isOpen) return { title: "Ju u ofrua një vend" };
      return {
        title: "Ka një vend të lirë",
        note: offerDeadline
          ? {
              kind: "deadline",
              text: `Përgjigjuni deri më ${formatDayMonth(offerDeadline)}, ora ${formatTime(offerDeadline)}`,
            }
          : undefined,
      };
    case "approveForPayment":
      return {
        title: "Aplikimi u miratua për pagesë",
        note:
          isOpen && payment ? { kind: "deadline", text: `Paguani deri më ${formatDayMonth(payment.due)}` } : undefined,
      };
    case "requestInfo":
      return { title: isOpen ? "Aplikimi kërkon plotësim" : "U kërkua plotësim" };
    case "confirmRegistration":
      return { title: "Regjistrimi u konfirmua" };
    case "refuse":
      return { title: "Aplikimi nuk u pranua" };
    default:
      return null;
  }
};

/** The history of an application only grows, so the place of an event in it is a stable part of the id. */
function applicationLines(state: QytezaData, application: Application, personId: "stafi" | "prindi"): Line[] {
  const { id, childId, groupId, history } = application;
  const wording = personId === "stafi" ? staffWording : parentWording;
  return history.flatMap((event, index): Line[] => {
    const text = wording(event, application, index === history.length - 1);
    if (!text) return [];
    return [
      {
        id: `${personId}/${id}/${index}`,
        ...stampOf(event),
        ...childAndGroup(state, childId, groupId),
        ...text,
        target: { id },
      },
    ];
  });
}

// Parent

function parentLines(state: QytezaData): Line[] {
  return childrenOf(state, DEMO_GUARDIAN_ID).flatMap((child) => [
    ...state.applications
      .filter(({ childId }) => childId === child.id)
      .flatMap((application) => applicationLines(state, application, "prindi")),
    ...state.sessions.flatMap((session) => attendanceLines(state, session, child.id)),
  ]);
}

/**
 * Nothing before the attendance is submitted. An absence is told, and from then on every change of that mark, so the
 * family never keeps a wrong one. A change between other marks is not told.
 */
function attendanceLines(state: QytezaData, session: Session, childId: string): Line[] {
  if (!session.submittedAt) return [];
  const corrections = session.corrections.filter((correction) => correction.childId === childId);
  const [first] = corrections;
  const submittedMark: AttendanceMark | null | undefined = first ? first.from : session.marks[childId];
  const id = `prindi/${session.id}/${childId}`;
  const base = { ...childAndGroup(state, childId, session.groupId), target: { id: session.id, childId } };
  const lines: Line[] = [];

  if (submittedMark === "absent") {
    lines.push({ id, at: session.submittedAt, order: session.submittedOrder, title: "Mungesë në seancë", ...base });
  }
  corrections.forEach((correction, index) => {
    const line = { id: `${id}/${index}`, ...stampOf(correction), ...base };
    if (lines.length > 0) {
      const mark = markLabel(correction.to, getChild(state, childId).gender);
      const text = `${formatDayMonth(session.date)}: ${mark}`;
      lines.push({ ...line, title: "Prezenca u korrigjua", note: { kind: "mark", text } });
    } else if (correction.to === "absent") {
      lines.push({ ...line, title: "Mungesë në seancë" });
    }
  });
  return lines;
}

// Instructor

function instructorLines(state: QytezaData): Line[] {
  return state.sessions
    .filter(({ groupId }) => getGroup(state, groupId).instructor === DEMO_INSTRUCTOR)
    .flatMap((session) => [...noticeLines(state, session), ...missingAttendance(state, session)]);
}

function noticeLines(state: QytezaData, session: Session): Line[] {
  return Object.entries(session.noticedAt).flatMap(([childId, noticed]): Line[] => {
    if (!noticed) return [];
    return [
      {
        id: `instruktori/${session.id}/${childId}`,
        ...stampOf(noticed),
        title: "Familja njoftoi mungesën",
        ...childAndGroup(state, childId, session.groupId),
        note: { kind: "day", text: `Seanca: ${formatDayMonth(session.date)}, ora ${session.start}` },
        target: { id: session.id, childId },
      },
    ];
  });
}

/** From the end of the session. It stays as history when the attendance came only after that. */
function missingAttendance(state: QytezaData, session: Session): Line[] {
  const end = `${session.date}T${session.end}`;
  const isMissing = sessionPhase(session) === "ended";
  const cameLate = session.submittedAt !== undefined && session.submittedAt > end;
  if (!(isMissing || cameLate) || sessionChildren(state, session).length === 0) return [];
  return [
    {
      id: `instruktori/${session.id}`,
      at: end,
      title: isMissing ? "Prezenca pret dorëzimin tuaj" : "Seanca mbaroi",
      about: `${groupTitle(state, session.groupId)} · ${formatTimeRange(session.start, session.end)}`,
      courseId: getGroup(state, session.groupId).courseId,
      target: { id: session.id },
    },
  ];
}

// Reception

/** The cancelled ones too: what was told does not go away. */
const allBookings = (state: QytezaData): BookingEntry[] => [
  ...state.calendar.filter((entry) => entry.kind === "booking"),
  ...state.cancelledBookings.map(({ entry }) => entry),
];

function receptionLines(state: QytezaData): Line[] {
  return allBookings(state).flatMap((entry) => bookingLines(state, entry, state.calendar.includes(entry)));
}

function bookingLines(state: QytezaData, entry: BookingEntry, isInCalendar: boolean): Line[] {
  const { status, contactName, paymentVerified } = entry.booking;
  if (!paymentVerified) return [];
  const waits = isInCalendar && status === "awaiting_reception";
  return [
    {
      id: `recepsioni/${entry.id}`,
      ...stampOf(paymentVerified),
      title: waits ? "Rezervimi pret konfirmimin tuaj" : "Pagesa e rezervimit u verifikua",
      about: `${contactName} · ${getPlace(state, entry.placeId).name}`,
      note: { kind: "day", text: `${formatDayMonth(entry.date)}, ora ${formatTimeRange(entry.start, entry.end)}` },
      target: { id: entry.id },
    },
  ];
}

// Finance

/** One line for each payment that came, from the moment its document was sent. */
function financeLines(state: QytezaData): Line[] {
  const waiting = new Map(financePayments(state).map((payment) => [payment.id, payment]));
  const titleOf = (id: string, isVerified: boolean): string => {
    const payment = waiting.get(id);
    if (payment) return payment.openCase ? "Rast i hapur" : "Pagesa pret verifikimin tuaj";
    return isVerified ? "Pagesa u verifikua" : "Pagesa nuk pret më verifikim";
  };

  return [
    ...state.applications.flatMap(({ id, childId, groupId, history }): Line[] => {
      const sent = history.find(({ action }) => action === "sendPaymentDocument");
      if (!sent) return [];
      const child = getChild(state, childId);
      const isVerified = history.some(({ action }) => action === "verifyPayment");
      return [
        {
          id: `financa/${id}`,
          ...stampOf(sent),
          title: titleOf(id, isVerified),
          about: `${getGuardian(state, child.guardianId).name} · ${child.name}, ${groupTitle(state, groupId)}`,
          courseId: getGroup(state, groupId).courseId,
          target: { id },
        },
      ];
    }),
    ...allBookings(state).flatMap(({ id, placeId, date, start, end, booking }): Line[] => {
      if (!booking.documentSent) return [];
      return [
        {
          id: `financa/${id}`,
          ...stampOf(booking.documentSent),
          title: titleOf(id, booking.paymentVerified !== undefined),
          about: `${booking.contactName} · ${getPlace(state, placeId).name}`,
          note: { kind: "day", text: `${formatDayMonth(date)}, ora ${formatTimeRange(start, end)}` },
          target: { id },
        },
      ];
    }),
  ];
}

// QSK staff

/**
 * What the staff of QSK did themselves is not told. They are told what the check of the dates found, what the
 * authorised person signed, and while a document of the party is missing. While the matter still waits for them, the
 * title says so; after, it says what happened, so the line stays true.
 */
function contractWording(
  state: QytezaData,
  contract: Contract,
  event: ContractHistoryEvent,
  isLast: boolean,
): Text | null {
  switch (event.action) {
    case "sent_to_check": {
      if (!event.conflicts) return null;
      const open = isLast ? contractConflicts(state, contract).length : 0;
      if (open === 0) return { title: "U gjetën konflikte te datat" };
      const starts = `Kontrata nis më ${formatDayMonth(contract.from)}`;
      return {
        title: open === 1 ? "1 konflikt për t’u zgjidhur" : `${open} konflikte për t’u zgjidhur`,
        note: contract.from > DEMO_TODAY ? { kind: "deadline", text: starts } : undefined,
      };
    }
    case "document_requested":
      return {
        title: isLast && contract.missingDocument ? "Kontrata pret dokumentin e palës" : "U kërkua dokumenti i palës",
      };
    case "activated":
      return { title: "Kontrata u aktivizua" };
    case "annex":
      return { title: "U nënshkrua një aneks" };
    default:
      return null;
  }
}

/** As for an application: the history only grows, so the place of an event in it is a stable part of the id. */
function contractLines(state: QytezaData, contract: Contract): Line[] {
  const { id, party, number, history } = contract;
  return history.flatMap((event, index): Line[] => {
    // The last event of its kind: nothing of the same kind came after it.
    const isLast = !history.slice(index + 1).some(({ action }) => action === event.action);
    const text = contractWording(state, contract, event, isLast);
    if (!text) return [];
    const about = `${party.name} · ${number}`;
    return [{ id: `qsk/${id}/${index}`, ...stampOf(event), about, ...text, target: { id } }];
  });
}
