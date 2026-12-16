// The numbers of the management page. Nothing is stored and nothing is typed in: everything is counted from the same data
// the other screens work with. Totals only: no name of a child, a parent or a citizen leaves this file.
import { addDays, DEMO_TODAY, minutesOf, weekOf } from "./format";
import { financePayments } from "./payments";
import {
  bookingsAwaitingReception,
  canOfferPlace,
  countMarks,
  DAY_END,
  DAY_START,
  freePlaces,
  getCourse,
  getGroup,
  groupTitle,
  sessionPhase,
  takenPlaces,
  waitingQueue,
} from "./selectors";
import type {
  Application,
  ApplicationStatus,
  AttendanceMark,
  BookingEntry,
  CalendarEntry,
  ClockTime,
  EntryKind,
  Group,
  IsoDate,
  QytezaData,
  Session,
} from "./types";

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

// Groups and places

export type MarkTotals = Record<AttendanceMark, number>;

type Places = { capacity: number; enrolled: number; held: number; free: number; waiting: number };

export type GroupOverview = Places & {
  id: string;
  courseId: string;
  course: string;
  /** "7–9 vjeç" */
  ages: string;
  marks: MarkTotals;
};

/** `courseId` undefined means every course, here and below. */
const groupsOf = (state: QytezaData, courseId?: string): Group[] =>
  state.groups.filter((group) => !courseId || group.courseId === courseId);

export function overviewGroups(state: QytezaData, courseId?: string): GroupOverview[] {
  return groupsOf(state, courseId).map(({ id, courseId: course, name, capacity }) => {
    const enrolled = state.enrollments.filter(({ groupId }) => groupId === id).length;
    const submitted = submittedSessions(state, courseId).filter(({ groupId }) => groupId === id);
    return {
      id,
      courseId: course,
      course: getCourse(state, course).name,
      ages: name,
      capacity,
      enrolled,
      held: takenPlaces(state, id) - enrolled,
      free: freePlaces(state, id),
      waiting: waitingQueue(state, id).length,
      marks: sumMarks(state, submitted),
    };
  });
}

export function sumPlaces(groups: GroupOverview[]): Places {
  const total = (key: keyof Places) => sum(groups.map((group) => group[key]));
  return {
    capacity: total("capacity"),
    enrolled: total("enrolled"),
    held: total("held"),
    free: total("free"),
    waiting: total("waiting"),
  };
}

// Attendance

const submittedSessions = (state: QytezaData, courseId?: string): Session[] =>
  sessionsOfCourse(state, courseId).filter((session) => sessionPhase(session) === "submitted");

const sessionsOfCourse = (state: QytezaData, courseId?: string): Session[] =>
  state.sessions.filter(({ groupId }) => !courseId || getGroup(state, groupId).courseId === courseId);

/** Only children who were marked: "Pa shënuar" is not a mark. */
function sumMarks(state: QytezaData, sessions: Session[]): MarkTotals {
  const counts = sessions.map((session) => countMarks(state, session));
  return {
    present: sum(counts.map(({ present }) => present)),
    absent: sum(counts.map(({ absent }) => absent)),
    excused: sum(counts.map(({ excused }) => excused)),
  };
}

export const allMarks = ({ present, absent, excused }: MarkTotals): number => present + absent + excused;

/**
 * Whether an excused absence counts is not decided by the client, so it counts as an absence and the page says so. Null
 * while there are no marks.
 */
export function percentPresent(marks: MarkTotals): number | null {
  const all = allMarks(marks);
  return all === 0 ? null : Math.round((100 * marks.present) / all);
}

export type AttendanceDay = MarkTotals & { date: IsoDate };

/** The days with submitted attendance, oldest first. */
export function attendanceByDay(state: QytezaData, courseId?: string): AttendanceDay[] {
  const sessions = submittedSessions(state, courseId);
  const dates = [...new Set(sessions.map(({ date }) => date))].sort();
  return dates.map((date) => ({
    date,
    ...sumMarks(
      state,
      sessions.filter((session) => session.date === date),
    ),
  }));
}

/** From the first session to today, the same for every course. */
export function attendancePeriod(state: QytezaData): { from: IsoDate; to: IsoDate } {
  const [first = DEMO_TODAY] = state.sessions.map(({ date }) => date).sort();
  return { from: first, to: DEMO_TODAY };
}

/**
 * `missing` took place, but nobody submitted the attendance. Its marks are in no percentage. `incomplete` was submitted
 * with children who are not marked: their marks are missing from every total.
 */
export function sessionSummary(state: QytezaData, courseId?: string) {
  const sessions = sessionsOfCourse(state, courseId).filter(({ date }) => date <= DEMO_TODAY);
  const inPhase = (phase: ReturnType<typeof sessionPhase>) =>
    sessions.filter((session) => sessionPhase(session) === phase);
  const submitted = inPhase("submitted");
  const cancelled = inPhase("cancelled");
  return {
    submitted: submitted.length,
    incomplete: submitted.filter((session) => countMarks(state, session).unmarked > 0).length,
    missing: inPhase("ended").length,
    cancelled: cancelled.length,
    cancelledToday: cancelled.filter(({ date }) => date === DEMO_TODAY).length,
  };
}

// Applications

const DAYS_IN_WEEK = 7;
const mondayOf = (date: string): IsoDate => weekOf(date)[0];

export type ApplicationWeek = { from: IsoDate; count: number; isCurrent: boolean };

/** Every week from the first application of all courses to this one, so that a chosen course keeps the same axis. */
export function applicationsByWeek(state: QytezaData, courseId?: string): ApplicationWeek[] {
  const current = mondayOf(DEMO_TODAY);
  const mondays = state.applications.map(({ submittedAt }) => mondayOf(submittedAt));
  const [first = current] = [...mondays].sort();
  const chosen = state.applications.filter(
    ({ groupId }) => !courseId || getGroup(state, groupId).courseId === courseId,
  );

  const weeks: ApplicationWeek[] = [];
  for (let from = first; from <= current; from = addDays(from, DAYS_IN_WEEK)) {
    const count = chosen.filter(({ submittedAt }) => mondayOf(submittedAt) === from).length;
    weeks.push({ from, count, isCurrent: from === current });
  }
  return weeks;
}

// Hours of the places

export type Week = { from: IsoDate; to: IsoDate };

/** Last week and this one: the only two whole weeks of the sample. */
export function overviewWeeks(): [Week, Week] {
  const weekFrom = (from: IsoDate): Week => ({ from, to: addDays(from, DAYS_IN_WEEK - 1) });
  const monday = mondayOf(DEMO_TODAY);
  return [weekFrom(addDays(monday, -DAYS_IN_WEEK)), weekFrom(monday)];
}

const entriesIn = (state: QytezaData, { from, to }: Week): CalendarEntry[] =>
  state.calendar.filter(({ date }) => date >= from && date <= to);

const hoursOf = (entries: CalendarEntry[]): number =>
  sum(entries.map(({ start, end }) => minutesOf(end) - minutesOf(start))) / 60;

/** Never in order of size, so a kind keeps its neighbours and its place when the week changes. */
const RING_ORDER: readonly EntryKind[] = ["school", "booking", "course", "contract", "maintenance", "event"];
/** From the floor up. */
export const COLUMN_ORDER: readonly EntryKind[] = ["course", "school", "contract", "booking", "event", "maintenance"];

export type KindHours = { kind: EntryKind; hours: number };

/** All six kinds, also those without hours, each with the places it was in. */
export function hoursByKind(state: QytezaData, week: Week): (KindHours & { places: PlaceShare[] })[] {
  const places = hoursByPlace(state, week);
  return RING_ORDER.map((kind) => {
    const shares = places.flatMap(({ id, name, kinds }) =>
      kinds.filter((share) => share.kind === kind).map(({ hours }) => ({ id, name, hours })),
    );
    return { kind, hours: sum(shares.map(({ hours }) => hours)), places: shares };
  });
}

type PlaceShare = { id: string; name: string; hours: number };

export type PlaceHours = { id: string; name: string; total: number; kinds: KindHours[] };

/** Every place, with the kinds that took hours of it. How full it is cannot be said: its opening hours are not known. */
export function hoursByPlace(state: QytezaData, week: Week): PlaceHours[] {
  const entries = entriesIn(state, week);
  return state.places.map(({ id, name }) => {
    const here = entries.filter(({ placeId }) => placeId === id);
    const kinds = COLUMN_ORDER.map((kind) => ({ kind, hours: hoursOf(here.filter((entry) => entry.kind === kind)) }));
    return { id, name, total: hoursOf(here), kinds: kinds.filter(({ hours }) => hours > 0) };
  });
}

export type DayHours = { date: IsoDate; hours: { hour: number; taken: number }[] };

const FIRST_HOUR = minutesOf(DAY_START) / 60;
const LAST_HOUR = minutesOf(DAY_END) / 60;

/** How many places are taken in each hour, for any part of it. A place with two lessons in one hour counts once. */
export function takenByHour(state: QytezaData, week: Week): DayHours[] {
  const entries = entriesIn(state, week);
  return weekOf(week.from).map((date) => {
    const today = entries.filter((entry) => entry.date === date);
    const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, index) => {
      const hour = FIRST_HOUR + index;
      const inHour = today.filter(({ start, end }) => minutesOf(start) < (hour + 1) * 60 && minutesOf(end) > hour * 60);
      return { hour, taken: new Set(inHour.map(({ placeId }) => placeId)).size };
    });
    return { date, hours };
  });
}

/** The most places taken within one hour, not always at the same minute, and every hour with that many. Null for a week without entries. */
export function busiestHours(days: DayHours[]): { taken: number; at: { date: IsoDate; hour: number }[] } | null {
  const all = days.flatMap(({ date, hours }) => hours.map(({ hour, taken }) => ({ date, hour, taken })));
  const most = Math.max(0, ...all.map(({ taken }) => taken));
  if (most === 0) return null;
  return { taken: most, at: all.filter(({ taken }) => taken === most).map(({ date, hour }) => ({ date, hour })) };
}

// Who it waits for

/** One thing that waits. `isToday`: a booking that takes place today, so it presses. */
export type WaitingItem = { kind: "application" | "booking"; isToday: boolean };

const itemsOf = (bookings: { isToday: boolean }[], applications: number): WaitingItem[] => [
  ...bookings
    .map(({ isToday }): WaitingItem => ({ kind: "booking", isToday }))
    .sort((a, b) => Number(b.isToday) - Number(a.isToday)),
  ...Array.from({ length: applications }, (): WaitingItem => ({ kind: "application", isToday: false })),
];

const isToday = ({ date }: Pick<CalendarEntry, "date">): boolean => date === DEMO_TODAY;

const startsToday = (slots: Pick<CalendarEntry, "date" | "start">[]): ClockTime[] =>
  slots
    .filter(isToday)
    .map(({ start }) => start)
    .sort();

const earliest = (moments: string[]): IsoDate | undefined => [...moments].sort()[0]?.slice(0, 10);

/** The same things each person finds on their own screen, counted. Not filtered by course or week. */
export function waitingFor(state: QytezaData) {
  const withStatus = (...statuses: ApplicationStatus[]): Application[] =>
    state.applications.filter(({ status }) => statuses.includes(status));

  const toConfirm = bookingsAwaitingReception(state);

  const payments = financePayments(state);
  const slots = payments.flatMap(({ slot }) => slot ?? []);

  const toReview = withStatus("submitted", "under_review");
  const paid = withStatus("paid_awaiting_staff");
  const offers = state.groups
    .filter(({ id }) => canOfferPlace(state, id))
    .map(({ id }) => ({
      id,
      title: groupTitle(state, id),
      // More free places than families in the queue cannot all be offered.
      places: Math.min(freePlaces(state, id), waitingQueue(state, id).length),
    }));

  const information = withStatus("needs_info");
  const offered = withStatus("offered");
  const unpaid = withStatus("awaiting_payment");
  const unpaidBookings = state.calendar.filter(
    (entry): entry is BookingEntry => entry.kind === "booking" && entry.booking.status === "awaiting_payment",
  );

  return {
    reception: {
      items: itemsOf(
        toConfirm.map((entry) => ({ isToday: isToday(entry) })),
        0,
      ),
      bookings: toConfirm.length,
      today: startsToday(toConfirm),
    },
    finance: {
      items: itemsOf(
        slots.map((slot) => ({ isToday: isToday(slot) })),
        payments.length - slots.length,
      ),
      bookings: slots.length,
      registrations: payments.length - slots.length,
      today: startsToday(slots),
      oldest: earliest(payments.flatMap(({ sentAt }) => sentAt ?? [])),
    },
    staff: {
      items: itemsOf([], toReview.length + paid.length),
      toReview: toReview.length,
      arrivedToday: toReview.filter(({ submittedAt }) => submittedAt.startsWith(DEMO_TODAY)).length,
      toConfirm: paid.length,
      offers,
    },
    families: {
      // What presses for a citizen is not said by the sample: an unpaid booking has no deadline. So nothing is dark here.
      items: [
        ...itemsOf([], information.length + offered.length + unpaid.length),
        ...itemsOf(
          unpaidBookings.map(() => ({ isToday: false })),
          0,
        ),
      ],
      information: information.length,
      informationSince: earliest(information.flatMap(({ history }) => history.at(-1)?.at ?? [])),
      offers: offered.length,
      offerUntil: earliest(offered.flatMap(({ offerDeadline }) => offerDeadline ?? [])),
      registrationPayments: unpaid.length,
      bookingPayments: unpaidBookings.length,
    },
  };
}

export type Waiting = ReturnType<typeof waitingFor>;
