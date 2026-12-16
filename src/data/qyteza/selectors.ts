// Pure functions over the store state. Most of them build a new array or object, and zustand renders forever when a
// selector does that. So read the state first and derive in the component (the React Compiler memoizes it):
//
//   const state = useQyteza();
//   const queue = waitingQueue(state, groupId);
//
// Inside the hook use only what returns a number, a boolean or an object already in the state:
//
//   const free = useQyteza((state) => freePlaces(state, groupId));
//   const offerNextPlace = useQyteza((state) => state.offerNextPlace);
//
// `useShallow` also works for functions that return an array of objects from the state (`waitingQueue`,
// `groupChildren`, `entriesFor`), but not for `applicationDetails` or `countMarks`.
import { ageOn, DEMO_NOW, minutesOf } from "./format";
import type {
  Application,
  ApplicationStatus,
  AttendanceMark,
  BookingEntry,
  CalendarEntry,
  Child,
  Course,
  Group,
  Guardian,
  Place,
  QytezaData,
  Session,
  Stamp,
} from "./types";

// Lookups. Ids always come from the state, so an unknown one is a bug and throws.

function byId<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Unknown id: ${id}`);
  return item;
}

export const getCourse = (state: QytezaData, id: string): Course => byId(state.courses, id);
export const getGroup = (state: QytezaData, id: string): Group => byId(state.groups, id);
export const getPlace = (state: QytezaData, id: string): Place => byId(state.places, id);
export const getGuardian = (state: QytezaData, id: string): Guardian => byId(state.guardians, id);
export const getChild = (state: QytezaData, id: string): Child => byId(state.children, id);

/** Newest first. The id decides between sample moments that are the same. */
export function compareNewest(a: Stamp & { id: string }, b: Stamp & { id: string }): number {
  if (a.at !== b.at) return a.at < b.at ? 1 : -1;
  return (b.order ?? 0) - (a.order ?? 0) || (a.id < b.id ? 1 : -1);
}

/** "Pikturë 7–9 vjeç" */
export function groupTitle(state: QytezaData, groupId: string): string {
  const group = getGroup(state, groupId);
  return `${getCourse(state, group.courseId).name} ${group.name}`;
}

/** Full years on the demo day. */
export const childAge = (child: Child): number => ageOn(child.birthDate);

// Applications

const CLOSED: readonly ApplicationStatus[] = ["registered", "refused", "expired", "cancelled"];
const HOLDS_PLACE: readonly ApplicationStatus[] = [
  "offered",
  "awaiting_payment",
  "payment_verification",
  "paid_awaiting_staff",
];

/** The statuses each action starts from. The store enforces the same table. */
const ACTION_STATUSES = {
  startReview: ["submitted"],
  requestInfo: ["submitted", "under_review"],
  approveForPayment: ["under_review"],
  addToWaitingList: ["under_review"],
  offerNextPlace: ["waiting_list"],
  refuse: ["submitted", "under_review", "needs_info", "paid_awaiting_staff"],
  verifyPayment: ["payment_verification"],
  confirmRegistration: ["paid_awaiting_staff"],
  answerInfo: ["needs_info"],
  acceptOffer: ["offered"],
  refuseOffer: ["offered"],
  sendPaymentDocument: ["awaiting_payment"],
  cancelApplication: ["submitted", "under_review", "needs_info", "waiting_list", "awaiting_payment"],
} as const satisfies Record<string, readonly ApplicationStatus[]>;

export type ApplicationAction = keyof typeof ACTION_STATUSES;

/**
 * Whether the status permits the action. `approveForPayment` and `addToWaitingList` also depend on places and queue
 * (see `approvalStep`), and `offerNextPlace` on `canOfferPlace`.
 */
export function isActionAllowed(action: ApplicationAction, status: ApplicationStatus): boolean {
  const statuses: readonly ApplicationStatus[] = ACTION_STATUSES[action];
  return statuses.includes(status);
}

export const isOpenApplication = (application: Application): boolean => !CLOSED.includes(application.status);

/** The application with the records a row or a details panel shows. */
export function applicationDetails(state: QytezaData, application: Application) {
  const child = getChild(state, application.childId);
  const group = getGroup(state, application.groupId);
  return {
    application,
    child,
    guardian: getGuardian(state, child.guardianId),
    group,
    course: getCourse(state, group.courseId),
  };
}

/** Queue order: moment of submission, then application number. */
function compareInQueue(a: Application, b: Application): number {
  if (a.submittedAt !== b.submittedAt) return a.submittedAt < b.submittedAt ? -1 : 1;
  return a.id < b.id ? -1 : 1;
}

/** Applications on the waiting list, first one first. Active offers are not in it: see `activeOffers`. */
export function waitingQueue(state: QytezaData, groupId: string): Application[] {
  return state.applications
    .filter((application) => application.groupId === groupId && application.status === "waiting_list")
    .sort(compareInQueue);
}

/** Applications of the group with an open offer, in queue order. */
export function activeOffers(state: QytezaData, groupId: string): Application[] {
  return state.applications
    .filter((application) => application.groupId === groupId && application.status === "offered")
    .sort(compareInQueue);
}

/** Groups with somebody waiting or with an open offer. */
export function groupsWithQueue(state: QytezaData): Group[] {
  return state.groups.filter((group) => hasQueue(state, group.id));
}

function hasQueue(state: QytezaData, groupId: string): boolean {
  return state.applications.some(
    ({ groupId: id, status }) => id === groupId && (status === "waiting_list" || status === "offered"),
  );
}

/** Enrolled children plus places held by an offer or a payment. */
export function takenPlaces(state: QytezaData, groupId: string): number {
  const enrolled = state.enrollments.filter((enrollment) => enrollment.groupId === groupId).length;
  const held = state.applications.filter(
    (application) => application.groupId === groupId && HOLDS_PLACE.includes(application.status),
  ).length;
  return enrolled + held;
}

export function freePlaces(state: QytezaData, groupId: string): number {
  return Math.max(0, getGroup(state, groupId).capacity - takenPlaces(state, groupId));
}

/** True when there is a free place and somebody to offer it to. */
export function canOfferPlace(state: QytezaData, groupId: string): boolean {
  return freePlaces(state, groupId) > 0 && waitingQueue(state, groupId).length > 0;
}

/** Where a valid application of this group goes after the review. Only the matching store action will succeed. */
export function approvalStep(state: QytezaData, groupId: string): "payment" | "waiting_list" {
  return freePlaces(state, groupId) > 0 && !hasQueue(state, groupId) ? "payment" : "waiting_list";
}

// Family

export const childrenOf = (state: QytezaData, guardianId: string): Child[] =>
  state.children.filter((child) => child.guardianId === guardianId);

/** Newest first. */
export function applicationsOf(state: QytezaData, childId: string): Application[] {
  return state.applications
    .filter((application) => application.childId === childId)
    .sort((a, b) => compareInQueue(b, a));
}

/** Groups for the child's age on the demo day, full ones included. */
export function groupsForChild(state: QytezaData, child: Child): Group[] {
  const age = childAge(child);
  return state.groups.filter((group) => age >= group.ageFrom && age <= group.ageTo);
}

export const isEnrolled = (state: QytezaData, childId: string, groupId: string): boolean =>
  state.enrollments.some((enrollment) => enrollment.childId === childId && enrollment.groupId === groupId);

export const openApplicationFor = (state: QytezaData, childId: string, groupId: string): Application | undefined =>
  state.applications.find(
    (application) =>
      application.childId === childId && application.groupId === groupId && isOpenApplication(application),
  );

// Sessions

const compareSessions = (a: Session, b: Session): number => (`${a.date}T${a.start}` < `${b.date}T${b.start}` ? -1 : 1);

export type SessionPhase = "cancelled" | "submitted" | "upcoming" | "running" | "ended";

/** "ended" means the time is over and the attendance was not submitted. */
export function sessionPhase(session: Session): SessionPhase {
  if (session.cancelledReason) return "cancelled";
  if (session.submittedAt) return "submitted";
  if (`${session.date}T${session.start}` > DEMO_NOW) return "upcoming";
  return `${session.date}T${session.end}` > DEMO_NOW ? "running" : "ended";
}

/** In order of time, cancelled sessions included. */
export function instructorSessions(state: QytezaData, instructor: string, date: string): Session[] {
  return state.sessions
    .filter((session) => session.date === date && getGroup(state, session.groupId).instructor === instructor)
    .sort(compareSessions);
}

/** The next day, or the previous one, on which the instructor has sessions. Cancelled ones count: they are shown too. */
export function sessionDay(state: QytezaData, instructor: string, date: string, direction: -1 | 1): string | undefined {
  const days = state.sessions
    .filter((session) => getGroup(state, session.groupId).instructor === instructor)
    .map((session) => session.date)
    .sort();
  return direction === 1 ? days.find((day) => day > date) : days.findLast((day) => day < date);
}

/** The enrolled children of the group, by name. */
export function groupChildren(state: QytezaData, groupId: string): Child[] {
  return childrenWhere(state, (enrollment) => enrollment.groupId === groupId);
}

/**
 * Like `groupChildren`, without those who joined after this session ended or after its attendance was submitted. The demo
 * clock stands still, so a time cannot tell whether a child joined before or after a submission in the demo. Such a
 * session keeps its own list.
 */
export function sessionChildren(state: QytezaData, session: Session): Child[] {
  const end = `${session.date}T${session.end}`;
  const { submittedAt, submittedChildIds } = session;
  if (submittedChildIds) return byName(submittedChildIds.map((id) => getChild(state, id)));
  return childrenWhere(
    state,
    ({ groupId, enrolledAt }) =>
      groupId === session.groupId && enrolledAt <= end && (!submittedAt || enrolledAt < submittedAt),
  );
}

function childrenWhere(state: QytezaData, matches: (enrollment: QytezaData["enrollments"][number]) => boolean) {
  return byName(state.enrollments.filter(matches).map((enrollment) => getChild(state, enrollment.childId)));
}

const byName = (children: Child[]): Child[] => children.sort((a, b) => a.name.localeCompare(b.name, "sq"));

export type MarkCounts = Record<AttendanceMark | "unmarked" | "total", number>;

export function countMarks(state: QytezaData, session: Session): MarkCounts {
  const children = sessionChildren(state, session);
  const counts: MarkCounts = { present: 0, absent: 0, excused: 0, unmarked: 0, total: children.length };
  for (const child of children) counts[session.marks[child.id] ?? "unmarked"] += 1;
  return counts;
}

const sessionsOf = (state: QytezaData, childId: string): Session[] =>
  state.sessions
    .filter((session) => sessionChildren(state, session).some((child) => child.id === childId))
    .sort(compareSessions);

const isOver = (session: Session): boolean =>
  session.submittedAt !== undefined || `${session.date}T${session.end}` <= DEMO_NOW;

/** Soonest first. Includes a running session and cancelled ones, so the family sees the reason. */
export const upcomingSessions = (state: QytezaData, childId: string): Session[] =>
  sessionsOf(state, childId).filter((session) => !isOver(session));

/** Latest first. The child's mark is `session.marks[childId]`. */
export const pastSessions = (state: QytezaData, childId: string): Session[] =>
  sessionsOf(state, childId).filter(isOver).reverse();

// Calendar

/** Opening hours of the demo calendar. */
export const DAY_START = "08:00";
export const DAY_END = "22:00";

export type TimeSlot = Pick<CalendarEntry, "placeId" | "date" | "start" | "end">;

export const sportsPlaces = (state: QytezaData): Place[] => state.places.filter((place) => place.kind === "sports");

/** Entries of one place on one day, in order of time. */
export function entriesFor(state: QytezaData, placeId: string, date: string): CalendarEntry[] {
  return state.calendar
    .filter((entry) => entry.placeId === placeId && entry.date === date)
    .sort((a, b) => (a.start < b.start ? -1 : 1));
}

/** The first entry that overlaps the slot. Entries that only touch (17:00–18:00 and 18:00–19:00) do not overlap. */
export function findConflict(state: QytezaData, slot: TimeSlot): CalendarEntry | undefined {
  return entriesFor(state, slot.placeId, slot.date).find((entry) => entry.start < slot.end && slot.start < entry.end);
}

/** Ends after it starts and stays inside the opening hours. */
export const isValidSlot = ({ start, end }: Pick<TimeSlot, "start" | "end">): boolean =>
  start >= DAY_START && start < end && end <= DAY_END;

export const bookingPrice = (place: Place, start: string, end: string): number =>
  Math.round(((place.pricePerHour ?? 0) * (minutesOf(end) - minutesOf(start))) / 60);

/** Paid bookings that wait for Reception, soonest first. */
export function bookingsAwaitingReception(state: QytezaData): BookingEntry[] {
  return state.calendar
    .filter((entry) => entry.kind === "booking")
    .filter((entry) => entry.booking.status === "awaiting_reception")
    .sort((a, b) => (`${a.date}T${a.start}` < `${b.date}T${b.start}` ? -1 : 1));
}
