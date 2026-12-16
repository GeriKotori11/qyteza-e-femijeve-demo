import { addDays, DEMO_TODAY } from "@/data/qyteza/format";
import { applicationDetails, getGroup, groupChildren, groupTitle, takenPlaces } from "@/data/qyteza/selectors";
import {
  APPLICATION_STATUS_LABELS,
  type Application,
  type ApplicationStatus,
  type QytezaData,
} from "@/data/qyteza/types";
import { type ChosenFilters, type FilterBlock, isAllowed, nothingChosen } from "@/lib/filters";
import { searchable } from "@/lib/searchable";

export type QueueId = "review" | "waiting" | "payments" | "confirmation" | "all";

/** Applications that wait for the same people. Without a label and statuses it holds everything. */
type QueueSection = { label?: string; statuses?: readonly ApplicationStatus[] };

export type Queue = {
  id: QueueId;
  label: string;
  /** What the office can move forward comes first, what waits for the family comes last. */
  sections: readonly QueueSection[];
  emptyTitle: string;
  emptyText: string;
};

export const queues: readonly Queue[] = [
  {
    id: "review",
    label: "Për shqyrtim",
    sections: [
      { label: "Presin stafin", statuses: ["submitted", "under_review"] },
      { label: "Presin familjen", statuses: ["needs_info"] },
    ],
    emptyTitle: "Nuk ka aplikime për shqyrtim.",
    emptyText: "Aplikimet e reja shfaqen këtu sapo dorëzohen.",
  },
  {
    id: "waiting",
    label: "Lista e pritjes",
    sections: [{ statuses: ["waiting_list", "offered"] }],
    emptyTitle: "Lista e pritjes është bosh.",
    emptyText: "Këtu kalojnë aplikimet kur grupi është i plotë ose ka radhë aktive.",
  },
  {
    id: "payments",
    label: "Pagesat",
    sections: [
      { label: "Presin Financën", statuses: ["payment_verification"] },
      { label: "Presin familjen", statuses: ["awaiting_payment"] },
    ],
    emptyTitle: "Nuk ka pagesa në pritje.",
    emptyText: "Këtu shfaqen aplikimet që presin pagesën ose verifikimin e saj.",
  },
  {
    id: "confirmation",
    label: "Për konfirmim",
    sections: [{ label: "Presin stafin", statuses: ["paid_awaiting_staff"] }],
    emptyTitle: "Nuk ka regjistrime për konfirmim.",
    emptyText: "Këtu shfaqen aplikimet me pagesë të verifikuar.",
  },
  {
    id: "all",
    label: "Të gjitha",
    sections: [{}],
    emptyTitle: "Ende nuk ka aplikime.",
    emptyText: "Aplikimet e reja shfaqen këtu sapo dorëzohen.",
  },
];

export const getQueue = (id: QueueId): Queue => queues.find((queue) => queue.id === id) ?? queues[0];

/** Where the application is being worked on, otherwise the full list. */
export const queueOf = ({ status }: Application): Queue =>
  queues.find(({ sections }) => sections.some(({ statuses }) => statuses?.includes(status))) ?? getQueue("all");

export type Section = { label?: string; applications: Application[] };

/** Sections in the order of the screen, empty ones left out. Work queues are oldest first, the full list newest first. */
export function queueSections(state: QytezaData, queue: Queue, filters: Filters = noFilters): Section[] {
  const direction = queue.id === "all" ? -1 : 1;
  return queue.sections
    .map(({ label, statuses }) => ({
      label,
      applications: state.applications
        .filter((application) => !statuses || statuses.includes(application.status))
        .filter((application) => matchesFilters(state, application, filters))
        .filter(({ status }) => queue.id !== "all" || isAllowed(filters.chosen, "status", status))
        .sort((a, b) => direction * `${a.submittedAt} ${a.id}`.localeCompare(`${b.submittedAt} ${b.id}`)),
    }))
    .filter(({ applications }) => applications.length > 0);
}

/** The same applications as `queueSections`, in the same order. */
export const queueApplications = (state: QytezaData, queue: Queue, filters?: Filters): Application[] =>
  queueSections(state, queue, filters).flatMap(({ applications }) => applications);

/** The number on a tab. The state is seen only in the open full list, so a closed one does not count by it. */
export function queueCount(state: QytezaData, queue: Queue, filters: Filters, isOpen: boolean): number {
  const chosen = isOpen ? filters.chosen : { ...filters.chosen, status: [] };
  return queueApplications(state, queue, { ...filters, chosen }).length;
}

export type Filters = {
  search: string;
  courseId: string;
  /** In the filter menu: see `filterBlocks`. */
  chosen: ChosenFilters;
};

export const ALL_COURSES = "all";
export const noFilters: Filters = { search: "", courseId: ALL_COURSES, chosen: nothingChosen };

/** Today is the first of the days. */
const PERIODS = [
  { value: "today", label: "Sot", days: 1 },
  { value: "week", label: "7 ditët e fundit", days: 7 },
  { value: "month", label: "30 ditët e fundit", days: 30 },
];

/** Everything but the state, which counts only in the full list: see `queueSections`. */
export function matchesFilters(
  state: QytezaData,
  application: Application,
  { search, courseId, chosen }: Filters,
): boolean {
  const { child, guardian, group } = applicationDetails(state, application);
  if (courseId !== ALL_COURSES && group.courseId !== courseId) return false;
  if (!isAllowed(chosen, "group", group.id)) return false;
  const period = PERIODS.find(({ value }) => chosen.submitted?.includes(value));
  if (period && application.submittedAt.slice(0, 10) <= addDays(DEMO_TODAY, -period.days)) return false;
  return searchable(`${child.name}\n${guardian.name}\n${application.id}`).includes(searchable(search.trim()));
}

/** The menu for one tab. The states of a work queue are its sections, so only the full list can be filtered by them. */
export function filterBlocks(state: QytezaData, queue: Queue, { courseId, chosen }: Filters): FilterBlock[] {
  const statuses = Object.entries(APPLICATION_STATUS_LABELS)
    .map(([value, label]) => ({ value, label }))
    // A chosen one stays, also when its last application has moved on: otherwise it would filter unseen.
    .filter(
      ({ value }) =>
        chosen.status?.includes(value) || state.applications.some((application) => application.status === value),
    );
  return [
    {
      id: "group",
      label: "Grupi",
      options: groupsOfCourse(state, courseId).map(({ id }) => ({ value: id, label: groupTitle(state, id) })),
    },
    { id: "submitted", label: "Dorëzuar", options: PERIODS, isSingle: true },
    ...(queue.id === "all" ? [{ id: "status", label: "Gjendja", options: statuses }] : []),
  ];
}

const groupsOfCourse = (state: QytezaData, courseId: string) =>
  state.groups.filter((group) => courseId === ALL_COURSES || group.courseId === courseId);

/** Groups of another course would leave the list empty without a reason that can be seen. */
export function changeCourse(state: QytezaData, filters: Filters, courseId: string): Filters {
  const { group } = filters.chosen;
  if (!group) return { ...filters, courseId };
  const ids = groupsOfCourse(state, courseId).map(({ id }) => id);
  return { ...filters, courseId, chosen: { ...filters.chosen, group: group.filter((id) => ids.includes(id)) } };
}

/** Everything a row shows, ready to print. */
export function applicationRow(state: QytezaData, application: Application) {
  const { child, guardian, group, course } = applicationDetails(state, application);
  return { application, child, guardian, group, course, title: groupTitle(state, group.id) };
}

/** For the place strip: children in the group, and places kept for an offer or a payment. */
export function placeCounts(state: QytezaData, groupId: string) {
  const enrolled = groupChildren(state, groupId).length;
  return { capacity: getGroup(state, groupId).capacity, enrolled, held: takenPlaces(state, groupId) - enrolled };
}
