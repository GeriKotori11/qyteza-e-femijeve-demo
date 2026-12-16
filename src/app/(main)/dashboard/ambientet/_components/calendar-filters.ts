import { BOOKING_STATUS_LABELS, type CalendarEntry, ENTRY_KIND_LABELS, type Place } from "@/data/qyteza/types";
import { type ChosenFilters, type FilterBlock, isAllowed } from "@/lib/filters";

import type { CalendarView } from "./calendar-utils";

const optionsOf = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** The week shows one place, chosen in the bar, so only the day asks for places. */
export const calendarFilters = (places: Place[], view: CalendarView): FilterBlock[] => [
  { id: "kind", label: "Lloji", options: optionsOf(ENTRY_KIND_LABELS) },
  { id: "status", label: "Gjendja e rezervimit", options: optionsOf(BOOKING_STATUS_LABELS) },
  ...(view === "day"
    ? [{ id: "place", label: "Ambienti", options: places.map(({ id, name }) => ({ value: id, label: name })) }]
    : []),
];

/**
 * What does not match is never hidden, only pale: without it its hour would look free. The state speaks only about
 * bookings, so with a chosen state nothing else matches. The place is not asked here, it takes away whole columns.
 */
export const matchesFilters = (entry: CalendarEntry, chosen: ChosenFilters): boolean =>
  isAllowed(chosen, "kind", entry.kind) && isAllowed(chosen, "status", entry.booking?.status ?? "");

/** The columns of the day, in their order. There is always at least one. */
export const shownPlaces = (places: Place[], chosen: ChosenFilters, view: CalendarView): Place[] =>
  view === "day" ? places.filter(({ id }) => isAllowed(chosen, "place", id)) : places;

/** Brings the column of a place back when the filter has taken it away. */
export const withPlace = (chosen: ChosenFilters, placeId: string): ChosenFilters =>
  isAllowed(chosen, "place", placeId) ? chosen : { ...chosen, place: [...(chosen.place ?? []), placeId] };
