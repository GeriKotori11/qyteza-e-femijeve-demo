import { create } from "zustand";

import {
  actReference,
  CONTRACT_HISTORY_TEXT,
  CONTRACT_INPUT_PROBLEM_TEXT,
  type ContractInput,
  type ContractInputProblem,
  contractConflicts,
  contractDates,
  contractEntries,
  contractEntryId,
  contractInputProblem,
  contractMonths,
  contractTotals,
  DEMO_PAYMENT_PLAN,
  isFutureSlot,
  monthKey,
  moveProblem,
  needsRenewal,
  nextContractNumber,
  patternDates,
  reasonText,
  SEASON_TO,
} from "./contracts";
import { addDays, addHours, DEMO_NOW, DEMO_TODAY } from "./format";
import { allNotificationIds } from "./notifications";
import { canVerify, financePayments } from "./payments";
import {
  bookingCode,
  DEMO_OFFER_HOURS,
  DEMO_PAYMENT_DAYS,
  DEMO_UNREAD_NOTIFICATIONS,
  paymentReference,
  sampleData,
  statementLine,
} from "./sample-data";
import {
  type ApplicationAction,
  approvalStep,
  bookingPrice,
  canOfferPlace,
  findConflict,
  getChild,
  getGroup,
  getGuardian,
  getPlace,
  isActionAllowed,
  isEnrolled,
  isValidSlot,
  openApplicationFor,
  sessionChildren,
  sessionPhase,
  type TimeSlot,
  waitingQueue,
} from "./selectors";
import {
  ACTORS,
  type Application,
  type AttendanceMark,
  type Booking,
  type BookingEntry,
  type BookingStatus,
  type CalendarEntry,
  CONTRACT_ACTORS,
  type Contract,
  type ContractHistoryAction,
  type ContractHistoryEvent,
  type ContractSlot,
  type ContractStatus,
  HISTORY_TEXT,
  type IsoDate,
  type Payment,
  type QytezaData,
  type Session,
  type Stamp,
} from "./types";

export type BookingInput = TimeSlot & { contactName: string; phone: string };

/** `conflict` is null when the input itself is not valid: hours, place, or an empty name or phone. */
export type BookingResult = { ok: true; entry: BookingEntry } | { ok: false; conflict: CalendarEntry | null };

/** `message` is the Albanian text for the form. */
export type CreateContractResult =
  | { ok: true; contract: Contract }
  | { ok: false; problem: ContractInputProblem; message: string };

/** Only these move their dates or leave them out. */
const CHANGES_DATES: readonly ContractStatus[] = ["check", "approved"];

/** An action that is not allowed changes nothing and returns false. Required texts must not be empty. */
export type QytezaActions = {
  // Qyteza staff
  startReview: (applicationId: string) => boolean;
  requestInfo: (applicationId: string, text: string) => boolean;
  /** Only with a free place and nobody waiting or offered in the group. */
  approveForPayment: (applicationId: string) => boolean;
  /** Only when the group is full or already has a queue. */
  addToWaitingList: (applicationId: string) => boolean;
  /** Offers the free place to the first in the queue and returns that application. */
  offerNextPlace: (groupId: string) => Application | false;
  refuse: (applicationId: string, reason: string) => boolean;
  confirmRegistration: (applicationId: string) => boolean;

  // Parent
  apply: (childId: string, groupId: string) => Application | false;
  answerInfo: (applicationId: string, text: string) => boolean;
  acceptOffer: (applicationId: string) => boolean;
  refuseOffer: (applicationId: string) => boolean;
  /** In the demo the money is on the bank statement at once. */
  sendPaymentDocument: (applicationId: string) => boolean;
  cancelApplication: (applicationId: string) => boolean;
  /** Only before the session starts. */
  reportAbsence: (sessionId: string, childId: string, reason: string) => boolean;

  // Instructor
  /** null clears the mark. */
  setMark: (sessionId: string, childId: string, mark: AttendanceMark | null) => boolean;
  /** Skips children with an absence notice. Returns the ids it marked; pass them to `clearMarks` to undo. */
  markRemainingPresent: (sessionId: string) => string[];
  clearMarks: (sessionId: string, childIds: string[]) => boolean;
  /** Not before the session starts: submitting is what sends the absence notices. */
  submitSession: (sessionId: string) => boolean;
  /** Only after the attendance was submitted. */
  correctMark: (sessionId: string, childId: string, mark: AttendanceMark, reason: string) => boolean;

  // Reception
  addBooking: (input: BookingInput) => BookingResult;
  /** Stands in for the citizen. Demo only: the money is on the bank statement at once. */
  sendBookingPayment: (entryId: string) => boolean;
  confirmBooking: (entryId: string) => boolean;
  /** Frees the time. The reason stays in `cancelledBookings`. */
  cancelBooking: (entryId: string, reason: string) => boolean;

  // Finance. Only a payment that matches the bank statement and has no open case can be verified.
  verifyPayment: (applicationId: string) => boolean;
  verifyBookingPayment: (entryId: string) => boolean;
  /** For the payment of an application or of a booking that is on the statement. There is no way back from a case. */
  openPaymentCase: (paymentId: string, reason: string) => boolean;

  // QSK staff, contracts. Which action fits which status: `nextStep` in contracts.ts. Each one writes a history event.
  /** Demo: stands in for the party. Only in preparation, while a document is missing. */
  receiveContractDocument: (contractId: string) => boolean;
  /** Only in preparation with every document. The dates are generated and checked for conflicts. */
  sendContractToCheck: (contractId: string) => boolean;
  /** In check or approved. `date` is the date of the pattern; `to` must pass `moveProblem`. */
  moveContractDate: (contractId: string, date: IsoDate, to: ContractSlot) => boolean;
  /** In check or approved: a kept date that has not begun. */
  leaveOutContractDate: (contractId: string, date: IsoDate, reason: string) => boolean;
  /**
   * In check or approved: undoes the move or the leave-out of the date of the pattern `date`, which has not begun. The
   * date may clash again: its conflict shows as before.
   */
  restoreContractDate: (contractId: string, date: IsoDate) => boolean;
  /** In check, with no open conflict and at least one date. */
  approveContract: (contractId: string) => boolean;
  /** Active: a kept date that has not begun. Takes it out of the calendar. */
  addContractException: (contractId: string, date: IsoDate, reason: string) => boolean;
  /** Active, ending and not renewed yet. Returns the new contract, in preparation, to the end of the season. */
  prepareRenewal: (contractId: string) => Contract | false;
  /** In preparation, with every document. */
  createContract: (input: ContractInput) => CreateContractResult;

  // Authorised person in charge
  /**
   * Demo: stands in for the signed act. Approved, no open conflict, at least one date, a reference ("Nr. prot. 1207"
   * is kept as "1207": see `actReference`). Every date of the period goes into the calendar and every month with dates
   * is owed.
   */
  activateContract: (contractId: string, actReference: string) => boolean;

  // Everyone
  markNotificationsRead: (ids: readonly string[]) => void;
};

/** The notifications themselves are derived from the data: see notifications.ts. Only what was read is kept. */
export type QytezaState = QytezaData & { readNotificationIds: string[] } & QytezaActions;

/** In memory only: a page reload starts again from the sample data. See selectors.ts for how to read from it. */
export const useQyteza = create<QytezaState>()((set, get) => {
  let lastOrder = 0;

  /** The moment of what is being done now. */
  function stamp(): Stamp {
    lastOrder += 1;
    return { at: DEMO_NOW, order: lastOrder };
  }

  /** Applies `patch` and adds the history event when the status allows `action`. */
  function change(
    applicationId: string,
    action: ApplicationAction,
    by: "family" | "staff" | "finance",
    text: string,
    patch: (application: Application) => Partial<Application>,
  ): boolean {
    const state = get();
    const application = state.applications.find((item) => item.id === applicationId);
    if (!application || !isActionAllowed(action, application.status)) return false;

    const actor = by === "family" ? guardianNameOf(application.childId) : ACTORS[by];
    const next: Application = {
      ...application,
      ...patch(application),
      history: [...application.history, { ...stamp(), action, by: actor, text }],
    };
    set({ applications: state.applications.map((item) => (item.id === applicationId ? next : item)) });
    return true;
  }

  function guardianNameOf(childId: string): string {
    const state = get();
    return getGuardian(state, getChild(state, childId).guardianId).name;
  }

  function openPayment({ id, groupId }: Application): Payment {
    return {
      reference: paymentReference(id),
      amount: getGroup(get(), groupId).fee,
      due: addDays(DEMO_TODAY, DEMO_PAYMENT_DAYS),
    };
  }

  function reviewLeadsTo(applicationId: string, step: ReturnType<typeof approvalStep>): boolean {
    const state = get();
    const application = state.applications.find((item) => item.id === applicationId);
    return application !== undefined && approvalStep(state, application.groupId) === step;
  }

  function updateSession(sessionId: string, patch: Partial<Session>): void {
    set((state) => ({
      sessions: state.sessions.map((session) => (session.id === sessionId ? { ...session, ...patch } : session)),
    }));
  }

  const findSession = (sessionId: string) => get().sessions.find((session) => session.id === sessionId);

  /** The session, if its attendance can still be marked. */
  function openSession(sessionId: string): Session | undefined {
    const session = findSession(sessionId);
    return session && !session.cancelledReason && !session.submittedAt ? session : undefined;
  }

  const isInSession = (session: Session, childId: string) =>
    sessionChildren(get(), session).some((child) => child.id === childId);

  const findBooking = (entryId: string): BookingEntry | undefined =>
    get()
      .calendar.filter((entry) => entry.kind === "booking")
      .find((entry) => entry.id === entryId);

  function moveBooking(entryId: string, from: BookingStatus, to: BookingStatus, patch: Partial<Booking> = {}): boolean {
    const entry = findBooking(entryId);
    if (!entry || entry.booking.status !== from) return false;
    const next: BookingEntry = { ...entry, booking: { ...entry.booking, ...patch, status: to } };
    set((state) => ({ calendar: state.calendar.map((item) => (item.id === entryId ? next : item)) }));
    return true;
  }

  /** What was just paid arrives as it should: the right amount and reference, today. */
  function addToStatement(paymentId: string): void {
    const payment = financePayments(get()).find(({ id }) => id === paymentId);
    if (!payment) return;
    const line = statementLine(payment.reference, payment.amount, payment.payer, DEMO_TODAY);
    set((state) => ({ statement: [...state.statement, line] }));
  }

  const findContract = (contractId: string): Contract | undefined =>
    get().contracts.find((contract) => contract.id === contractId);

  function contractEvent(
    action: ContractHistoryAction,
    by: keyof typeof CONTRACT_ACTORS,
    text: string,
    conflicts?: number,
  ): ContractHistoryEvent {
    return { ...stamp(), action, by: CONTRACT_ACTORS[by], text, ...(conflicts === undefined ? {} : { conflicts }) };
  }

  /** Puts the contract in the place of the one with its id, with the event added to its history. */
  function saveContract(
    contract: Contract,
    event: ContractHistoryEvent,
    calendar?: (entries: CalendarEntry[]) => CalendarEntry[],
  ): void {
    const next: Contract = { ...contract, history: [...contract.history, event] };
    set((state) => ({
      contracts: state.contracts.map((item) => (item.id === next.id ? next : item)),
      ...(calendar ? { calendar: calendar(state.calendar) } : {}),
    }));
  }

  /** The kept date of the pattern `date`, if it has not begun. */
  function comingDate(contract: Contract, date: IsoDate) {
    const kept = contractDates(contract, get().holidays).find((item) => item.date === date);
    return kept && isFutureSlot(kept.slot) ? kept : undefined;
  }

  return {
    ...sampleData,
    readNotificationIds: allNotificationIds(sampleData).filter((id) => !DEMO_UNREAD_NOTIFICATIONS.includes(id)),

    startReview: (applicationId) =>
      change(applicationId, "startReview", "staff", HISTORY_TEXT.reviewStarted, () => ({ status: "under_review" })),

    requestInfo: (applicationId, text) => {
      const request = text.trim();
      if (!request) return false;
      return change(applicationId, "requestInfo", "staff", HISTORY_TEXT.infoRequested(request), () => ({
        status: "needs_info",
        infoRequest: request,
        infoAnswer: undefined,
      }));
    },

    approveForPayment: (applicationId) =>
      reviewLeadsTo(applicationId, "payment") &&
      change(applicationId, "approveForPayment", "staff", HISTORY_TEXT.approved, (application) => ({
        status: "awaiting_payment",
        payment: openPayment(application),
      })),

    addToWaitingList: (applicationId) =>
      reviewLeadsTo(applicationId, "waiting_list") &&
      change(applicationId, "addToWaitingList", "staff", HISTORY_TEXT.waitingList, () => ({ status: "waiting_list" })),

    offerNextPlace: (groupId) => {
      const state = get();
      if (!state.groups.some((group) => group.id === groupId) || !canOfferPlace(state, groupId)) return false;
      const { id } = waitingQueue(state, groupId)[0];
      const offerDeadline = addHours(DEMO_NOW, DEMO_OFFER_HOURS);
      change(id, "offerNextPlace", "staff", HISTORY_TEXT.offered(offerDeadline), () => ({
        status: "offered",
        offerDeadline,
      }));
      return get().applications.find((application) => application.id === id) ?? false;
    },

    refuse: (applicationId, reason) => {
      const text = reason.trim();
      if (!text) return false;
      return change(applicationId, "refuse", "staff", HISTORY_TEXT.refused(text), () => ({
        status: "refused",
        reason: text,
      }));
    },

    verifyPayment: (applicationId) =>
      canVerify(get(), applicationId) &&
      change(applicationId, "verifyPayment", "finance", HISTORY_TEXT.paymentVerified, () => ({
        status: "paid_awaiting_staff",
      })),

    confirmRegistration: (applicationId) => {
      const confirmed = change(applicationId, "confirmRegistration", "staff", HISTORY_TEXT.registered, () => ({
        status: "registered",
      }));
      const application = get().applications.find((item) => item.id === applicationId);
      if (!confirmed || !application) return false;
      const { groupId, childId } = application;
      set((state) => ({ enrollments: [...state.enrollments, { groupId, childId, enrolledAt: DEMO_NOW }] }));
      return true;
    },

    apply: (childId, groupId) => {
      const state = get();
      const exists =
        state.children.some((child) => child.id === childId) && state.groups.some((group) => group.id === groupId);
      if (!exists || isEnrolled(state, childId, groupId) || openApplicationFor(state, childId, groupId)) return false;

      const lastNumber = Math.max(...state.applications.map((item) => Number(item.id.slice(-4))));
      const application: Application = {
        id: `A-2026-${String(lastNumber + 1).padStart(4, "0")}`,
        childId,
        groupId,
        submittedAt: DEMO_NOW,
        status: "submitted",
        history: [{ ...stamp(), action: "apply", by: guardianNameOf(childId), text: HISTORY_TEXT.submitted }],
      };
      set({ applications: [...state.applications, application] });
      return application;
    },

    answerInfo: (applicationId, text) => {
      const infoAnswer = text.trim();
      if (!infoAnswer) return false;
      return change(applicationId, "answerInfo", "family", HISTORY_TEXT.infoAnswered(infoAnswer), () => ({
        status: "under_review",
        infoAnswer,
      }));
    },

    acceptOffer: (applicationId) =>
      change(applicationId, "acceptOffer", "family", HISTORY_TEXT.offerAccepted, (application) => ({
        status: "awaiting_payment",
        offerDeadline: undefined,
        payment: openPayment(application),
      })),

    // The document does not say what a refused offer is called, or whether the family returns to the queue.
    refuseOffer: (applicationId) =>
      change(applicationId, "refuseOffer", "family", HISTORY_TEXT.offerRefused, () => ({
        status: "refused",
        offerDeadline: undefined,
        reason: HISTORY_TEXT.offerRefused,
      })),

    sendPaymentDocument: (applicationId) => {
      const sent = change(applicationId, "sendPaymentDocument", "family", HISTORY_TEXT.documentSent, (application) => ({
        status: "payment_verification",
        payment: {
          ...(application.payment ?? openPayment(application)),
          method: "bank",
          documentSentAt: DEMO_NOW,
        },
      }));
      if (sent) addToStatement(applicationId);
      return sent;
    },

    cancelApplication: (applicationId) =>
      change(applicationId, "cancelApplication", "family", HISTORY_TEXT.cancelled, () => ({ status: "cancelled" })),

    reportAbsence: (sessionId, childId, reason) => {
      const session = findSession(sessionId);
      const text = reason.trim();
      if (!session || !text || sessionPhase(session) !== "upcoming" || !isInSession(session, childId)) return false;
      updateSession(sessionId, {
        notices: { ...session.notices, [childId]: text },
        noticedAt: { ...session.noticedAt, [childId]: stamp() },
      });
      return true;
    },

    setMark: (sessionId, childId, mark) => {
      const session = openSession(sessionId);
      if (!session || !isInSession(session, childId)) return false;
      updateSession(sessionId, { marks: { ...session.marks, [childId]: mark ?? undefined } });
      return true;
    },

    markRemainingPresent: (sessionId) => {
      const session = openSession(sessionId);
      if (!session) return [];
      const ids = sessionChildren(get(), session)
        .map((child) => child.id)
        .filter((id) => !session.marks[id] && !session.notices[id]);
      const marks = { ...session.marks };
      for (const id of ids) marks[id] = "present";
      if (ids.length > 0) updateSession(sessionId, { marks });
      return ids;
    },

    clearMarks: (sessionId, childIds) => {
      const session = openSession(sessionId);
      if (!session) return false;
      const marks = { ...session.marks };
      for (const id of childIds) marks[id] = undefined;
      updateSession(sessionId, { marks });
      return true;
    },

    submitSession: (sessionId) => {
      const session = openSession(sessionId);
      if (!session || sessionPhase(session) === "upcoming") return false;
      const submittedChildIds = sessionChildren(get(), session).map((child) => child.id);
      if (submittedChildIds.length === 0) return false;
      const { at, order } = stamp();
      updateSession(sessionId, { submittedAt: at, submittedOrder: order, submittedChildIds });
      return true;
    },

    correctMark: (sessionId, childId, mark, reason) => {
      const session = findSession(sessionId);
      const text = reason.trim();
      if (!session || !text || sessionPhase(session) !== "submitted" || !isInSession(session, childId)) return false;
      const from = session.marks[childId] ?? null;
      if (from === mark) return false;
      updateSession(sessionId, {
        marks: { ...session.marks, [childId]: mark },
        corrections: [...session.corrections, { childId, from, to: mark, reason: text, ...stamp() }],
      });
      return true;
    },

    addBooking: ({ placeId, date, start, end, ...contact }) => {
      const state = get();
      const place = state.places.find((item) => item.id === placeId);
      const contactName = contact.contactName.trim();
      const phone = contact.phone.trim();
      if (!place?.pricePerHour || !contactName || !phone || !isValidSlot({ start, end })) {
        return { ok: false, conflict: null };
      }
      const conflict = findConflict(state, { placeId, date, start, end });
      if (conflict) return { ok: false, conflict };

      // Cancelled bookings count too, so a code is never used twice.
      const sequence =
        state.calendar.filter((entry) => entry.kind === "booking").length + state.cancelledBookings.length + 1;
      const entry: BookingEntry = {
        id: `rezervim-${sequence}`,
        placeId,
        date,
        start,
        end,
        kind: "booking",
        title: contactName,
        booking: {
          status: "awaiting_payment",
          contactName,
          phone,
          price: bookingPrice(place, start, end),
          code: bookingCode(sequence),
        },
      };
      set({ calendar: [...state.calendar, entry] });
      return { ok: true, entry };
    },

    sendBookingPayment: (entryId) => {
      const sent = moveBooking(entryId, "awaiting_payment", "payment_verification", { documentSent: stamp() });
      if (sent) addToStatement(entryId);
      return sent;
    },

    verifyBookingPayment: (entryId) =>
      canVerify(get(), entryId) &&
      moveBooking(entryId, "payment_verification", "awaiting_reception", { paymentVerified: stamp() }),

    openPaymentCase: (paymentId, reason) => {
      const payment = financePayments(get()).find(({ id }) => id === paymentId);
      const text = reason.trim();
      if (!payment || !text || payment.openCase || payment.match.state === "missing") return false;
      const paymentCase = { paymentId, kind: payment.match.kind ?? null, reason: text, ...stamp() };
      set((state) => ({ paymentCases: [...state.paymentCases, paymentCase] }));
      return true;
    },

    confirmBooking: (entryId) => moveBooking(entryId, "awaiting_reception", "confirmed"),

    cancelBooking: (entryId, reason) => {
      const entry = findBooking(entryId);
      const text = reason.trim();
      if (!entry || !text) return false;
      set((state) => ({
        calendar: state.calendar.filter((item) => item.id !== entryId),
        cancelledBookings: [...state.cancelledBookings, { entry, reason: text, at: DEMO_NOW }],
      }));
      return true;
    },

    receiveContractDocument: (contractId) => {
      const contract = findContract(contractId);
      if (!contract || contract.status !== "preparation" || !contract.missingDocument) return false;
      const { missingDocument, ...rest } = contract;
      const documents = [...contract.documents, { name: missingDocument, date: DEMO_TODAY }];
      saveContract(
        { ...rest, documents },
        contractEvent("document_received", "staff", CONTRACT_HISTORY_TEXT.documentReceived(missingDocument)),
      );
      return true;
    },

    sendContractToCheck: (contractId) => {
      const state = get();
      const contract = findContract(contractId);
      if (!contract || contract.status !== "preparation" || contract.missingDocument) return false;
      const checked: Contract = { ...contract, status: "check" };
      const conflicts = contractConflicts(state, checked).length;
      const text = CONTRACT_HISTORY_TEXT.sentToCheck(contractTotals(checked, state.holidays), conflicts);
      saveContract(checked, contractEvent("sent_to_check", "staff", text, conflicts));
      return true;
    },

    moveContractDate: (contractId, date, to) => {
      const state = get();
      const contract = findContract(contractId);
      if (!contract || !CHANGES_DATES.includes(contract.status)) return false;
      const slot: ContractSlot = { date: to.date, start: to.start, end: to.end };
      const current = comingDate(contract, date);
      const isSame =
        current?.slot.date === slot.date && current.slot.start === slot.start && current.slot.end === slot.end;
      if (isSame || moveProblem(state, contract, date, slot) !== null) return false;

      const event = contractEvent("date_moved", "staff", CONTRACT_HISTORY_TEXT.dateMoved(date, slot));
      const moves = contract.moves.filter((move) => move.date !== date);
      // Back to the time of the pattern: no move is left.
      const isPattern = slot.date === date && slot.start === contract.start && slot.end === contract.end;
      const move = { date, to: slot, at: event.at, order: event.order };
      saveContract({ ...contract, moves: isPattern ? moves : [...moves, move] }, event);
      return true;
    },

    leaveOutContractDate: (contractId, date, reason) => {
      const contract = findContract(contractId);
      const text = reasonText(reason);
      if (!contract || !CHANGES_DATES.includes(contract.status) || !text || !comingDate(contract, date)) return false;
      const event = contractEvent("date_left_out", "staff", CONTRACT_HISTORY_TEXT.dateLeftOut(date, text));
      const leftOut = [...(contract.leftOut ?? []), { date, reason: text, at: event.at, order: event.order }];
      saveContract({ ...contract, leftOut, moves: contract.moves.filter((move) => move.date !== date) }, event);
      return true;
    },

    approveContract: (contractId) => {
      const state = get();
      const contract = findContract(contractId);
      if (!contract || contract.status !== "check") return false;
      const dates = contractDates(contract, state.holidays).length;
      if (dates === 0 || contractConflicts(state, contract).length > 0) return false;
      saveContract(
        { ...contract, status: "approved" },
        contractEvent("approved", "staff", CONTRACT_HISTORY_TEXT.approved(dates)),
      );
      return true;
    },

    restoreContractDate: (contractId, date) => {
      const state = get();
      const contract = findContract(contractId);
      if (!contract || !CHANGES_DATES.includes(contract.status)) return false;
      const move = contract.moves.find((item) => item.date === date);
      const leftOut = contract.leftOut?.find((item) => item.date === date);
      const isPatternDate = patternDates(contract).includes(date) && !state.holidays.includes(date);
      const isException = contract.exceptions.some((item) => item.date === date);
      if ((!move && !leftOut) || !isPatternDate || isException) return false;
      if (!isFutureSlot({ date, start: contract.start })) return false;

      const text = leftOut
        ? CONTRACT_HISTORY_TEXT.leftOutUndone(date)
        : CONTRACT_HISTORY_TEXT.moveUndone(date, contract);
      const rest = (contract.leftOut ?? []).filter((item) => item.date !== date);
      const { leftOut: _, ...withoutLeftOut } = contract;
      saveContract(
        {
          ...(rest.length > 0 ? { ...withoutLeftOut, leftOut: rest } : withoutLeftOut),
          moves: contract.moves.filter((item) => item.date !== date),
        },
        contractEvent("date_restored", "staff", text),
      );
      return true;
    },

    activateContract: (contractId, typed) => {
      const state = get();
      const contract = findContract(contractId);
      const reference = actReference(typed);
      if (!contract || contract.status !== "approved" || !reference) return false;
      if (contractDates(contract, state.holidays).length === 0 || contractConflicts(state, contract).length > 0) {
        return false;
      }

      const paidMonths = { ...contract.paidMonths };
      for (const { month, kept } of contractMonths(contract, state.holidays)) {
        if (kept > 0 && !paidMonths[month]) paidMonths[month] = "awaiting";
      }
      const active: Contract = {
        ...contract,
        status: "active",
        act: { reference, date: DEMO_TODAY },
        documents: [...contract.documents, { name: "Kontrata e nënshkruar", date: DEMO_TODAY, kind: "signed" }],
        paidMonths,
      };
      const entries = contractEntries(active, state.holidays);
      const event = contractEvent("activated", "authorised", CONTRACT_HISTORY_TEXT.activated(reference));
      saveContract(active, event, (calendar) => [...calendar, ...entries]);
      return true;
    },

    addContractException: (contractId, date, reason) => {
      const state = get();
      const contract = findContract(contractId);
      const text = reasonText(reason);
      const current = contract && comingDate(contract, date);
      if (!contract || contract.status !== "active" || !text || !current) return false;

      const event = contractEvent("exception", "staff", CONTRACT_HISTORY_TEXT.exception(date, text));
      const next: Contract = {
        ...contract,
        exceptions: [...contract.exceptions, { date, reason: text, at: event.at, order: event.order }],
      };
      // A month left with no date owes nothing: an amount still awaited goes away.
      const month = contractMonths(next, state.holidays).find((item) => item.month === monthKey(current.slot.date));
      if (month && month.kept === 0 && next.paidMonths[month.month] === "awaiting") {
        next.paidMonths = { ...next.paidMonths, [month.month]: undefined };
      }
      const entryId = contractEntryId(contract.placeId, current.slot);
      saveContract(next, event, (calendar) =>
        calendar.filter((entry) => !(entry.kind === "contract" && entry.id === entryId)),
      );
      return true;
    },

    prepareRenewal: (contractId) => {
      const state = get();
      const contract = findContract(contractId);
      if (!contract || !needsRenewal(state, contract)) return false;

      const number = nextContractNumber(state.contracts);
      const renewal: Contract = {
        id: number,
        number,
        party: contract.party,
        representative: contract.representative,
        placeId: contract.placeId,
        weekdays: [...contract.weekdays],
        start: contract.start,
        end: contract.end,
        from: addDays(contract.to, 1),
        to: SEASON_TO,
        tariffPerDate: contract.tariffPerDate,
        paymentPlan: contract.paymentPlan,
        status: "preparation",
        documents: [],
        exceptions: [],
        moves: [],
        paidMonths: {},
        renewalOf: contract.id,
        history: [],
      };
      renewal.history = [contractEvent("renewal_prepared", "staff", CONTRACT_HISTORY_TEXT.preparedAsRenewal(contract))];
      const event = contractEvent("renewal_prepared", "staff", CONTRACT_HISTORY_TEXT.renewalPrepared(renewal));
      saveContract(contract, event);
      set((current) => ({ contracts: [...current.contracts, renewal] }));
      return renewal;
    },

    createContract: (input) => {
      const state = get();
      const problem = contractInputProblem(state, input);
      if (problem) return { ok: false, problem, message: CONTRACT_INPUT_PROBLEM_TEXT[problem] };

      const number = nextContractNumber(state.contracts);
      const contract: Contract = {
        id: number,
        number,
        party: { name: input.partyName.trim(), kind: input.partyKind.trim().toLowerCase() },
        representative: { name: input.representativeName.trim(), phone: input.representativePhone.trim() },
        placeId: input.placeId,
        weekdays: [...new Set(input.weekdays)].sort((a, b) => a - b),
        start: input.start,
        end: input.end,
        from: input.from,
        to: input.to,
        tariffPerDate: bookingPrice(getPlace(state, input.placeId), input.start, input.end),
        paymentPlan: DEMO_PAYMENT_PLAN,
        status: "preparation",
        documents: [],
        exceptions: [],
        moves: [],
        paidMonths: {},
        history: [contractEvent("prepared", "staff", CONTRACT_HISTORY_TEXT.prepared)],
      };
      set({ contracts: [...state.contracts, contract] });
      return { ok: true, contract };
    },

    markNotificationsRead: (ids) =>
      set((state) => ({ readNotificationIds: [...new Set([...state.readNotificationIds, ...ids])] })),
  };
});
