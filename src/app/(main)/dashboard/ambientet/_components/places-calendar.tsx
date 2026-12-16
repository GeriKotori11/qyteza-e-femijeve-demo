"use client";

import { useRef, useState } from "react";

import { cn } from "cn";
import { toast } from "sonner";

import { ChosenFilterLine, type FilterProps } from "@/components/qyteza/filter-menu";
import { OpenFromLink } from "@/components/qyteza/open-from-link";
import { PageHeader } from "@/components/qyteza/page-header";
import { addDays, DEMO_TODAY, formatDayMonth, formatLongDate, formatWeekdayShort, weekOf } from "@/data/qyteza/format";
import type { NotificationTarget } from "@/data/qyteza/notifications";
import { getPlace, sportsPlaces } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { CalendarEntry } from "@/data/qyteza/types";
import { nothingChosen } from "@/lib/filters";

import { calendarFilters, matchesFilters, shownPlaces, withPlace } from "./calendar-filters";
import { CalendarGrid } from "./calendar-grid";
import { CalendarToolbar } from "./calendar-toolbar";
import {
  type BookingPrefill,
  type CalendarColumn,
  type CalendarView,
  entryElementId,
  firstFreePrefill,
  formatWeekRange,
  prefillAt,
} from "./calendar-utils";
import { ConfirmationQueue } from "./confirmation-queue";
import { DayStrips } from "./day-strips";
import { EntrySheet } from "./entry-sheet";
import { NewBookingSheet } from "./new-booking-sheet";

const GRID_REGION_ID = "kalendari-ambienteve";
const STRIPS_ID = "kalendari-shirita";

export function PlacesCalendar() {
  const state = useQyteza();
  const places = sportsPlaces(state);

  const [view, setView] = useState<CalendarView>("day");
  const [date, setDate] = useState(DEMO_TODAY);
  const [chosenPlaceId, setPlaceId] = useState(places[0].id);
  const [isPublic, setIsPublic] = useState(false);
  const [chosen, setChosen] = useState(nothingChosen);
  // The ids outlive the open flags, so the content stays while a panel slides out.
  const [entryId, setEntryId] = useState<string | null>(null);
  const [isEntryOpen, setIsEntryOpen] = useState(false);
  const [prefill, setPrefill] = useState<BookingPrefill | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const openerRef = useRef<Element | null>(null);
  const createdIdRef = useRef<string | null>(null);

  // The public sees everything, whatever Reception has chosen for itself.
  const filters = isPublic ? nothingChosen : chosen;
  const shown = shownPlaces(places, filters, view);
  // The one under the strips is always one of them.
  const { id: placeId } = shown.find(({ id }) => id === chosenPlaceId) ?? shown[0];
  const filterProps: FilterProps = {
    blocks: calendarFilters(places, view),
    chosen,
    onChange: setChosen,
    onClear: () => setChosen(nothingChosen),
  };

  const week = weekOf(date);
  const dateLabel = view === "day" ? formatLongDate(date) : formatWeekRange(week[0], week[6]);
  const placeName = getPlace(state, placeId).name;
  const columns: CalendarColumn[] =
    view === "day"
      ? shown.map((place) => ({ placeId: place.id, date, title: place.name }))
      : week.map((day) => ({
          placeId,
          date: day,
          title: formatWeekdayShort(day),
          today: day === DEMO_TODAY ? "Sot" : undefined,
          subtitle: formatDayMonth(day),
        }));

  function openEntry(id: string) {
    openerRef.current = document.activeElement;
    setEntryId(id);
    setIsEntryOpen(true);
  }

  /** From a notification. A cancelled booking is not in the calendar any more, so only its day opens. */
  function openFromLink({ id }: NotificationTarget) {
    const inCalendar = state.calendar.find((entry) => entry.id === id);
    const entry = inCalendar ?? state.cancelledBookings.find((item) => item.entry.id === id)?.entry;
    if (!entry) return;
    setIsPublic(false);
    setChosen(nothingChosen);
    setIsBookingOpen(false);
    setView("day");
    setDate(entry.date);
    setPlaceId(entry.placeId);
    setIsEntryOpen(inCalendar !== undefined);
    if (!inCalendar) return [GRID_REGION_ID];
    openerRef.current = null;
    setEntryId(id);
    return undefined;
  }

  function openBooking(next: BookingPrefill) {
    openerRef.current = document.activeElement;
    createdIdRef.current = null;
    setPrefill(next);
    setIsBookingOpen(true);
  }

  function showCreated(entry: CalendarEntry) {
    createdIdRef.current = entry.id;
    setChosen(withPlace(chosen, entry.placeId));
    setPlaceId(entry.placeId);
    setDate(entry.date);
    setIsBookingOpen(false);
  }

  /** Panels here have no Radix trigger, so the focus is given back by hand. */
  function returnFocus(event: Event) {
    event.preventDefault();
    const opener = openerRef.current;
    const block = entryId ? document.getElementById(entryElementId(entryId)) : null;
    const target = opener?.isConnected ? opener : (block ?? document.getElementById(GRID_REGION_ID));
    if (target instanceof HTMLElement) target.focus({ preventScroll: true });
  }

  function focusAfterBooking(event: Event) {
    const created = createdIdRef.current ? document.getElementById(entryElementId(createdIdRef.current)) : null;
    createdIdRef.current = null;
    if (!created) {
      returnFocus(event);
      return;
    }
    event.preventDefault();
    created.focus({ preventScroll: true });
    created.scrollIntoView({ block: "center", inline: "center" });
  }

  /** The week opens for the place that was in view in the day. */
  function changeView(next: CalendarView) {
    setPlaceId(placeId);
    setView(next);
  }

  function changePublic(next: boolean) {
    setIsPublic(next);
    if (!next) return;
    setIsEntryOpen(false);
    setIsBookingOpen(false);
    toast.dismiss();
  }

  function startNewBooking() {
    // With the strips in view one place is open, also in the day, and the booking is for that one.
    const showsOnePlace = view === "week" || document.getElementById(STRIPS_ID)?.getClientRects().length;
    openBooking(firstFreePrefill(state, showsOnePlace ? placeId : shown[0].id, date));
  }

  const isPale = (entry: CalendarEntry) => !matchesFilters(entry, filters);
  const isChosen = (column: CalendarColumn) => column.placeId === placeId && column.date === date;

  return (
    <div className="flex flex-col gap-4">
      <OpenFromLink onOpen={openFromLink} />
      <PageHeader
        title="Kalendari i ambienteve"
        description={
          isPublic
            ? "Publiku sheh vetëm kur ambienti është i lirë dhe kur është i zënë."
            : "Oraret e fushave dhe palestrave: kurse, kontrata, mësim shkollor dhe rezervime në një vend."
        }
      >
        <CalendarToolbar
          dateLabel={dateLabel}
          filterProps={filterProps}
          isPublic={isPublic}
          onNewBooking={startNewBooking}
          onPlaceChange={setPlaceId}
          onPublicChange={changePublic}
          onStep={(direction) => setDate(addDays(date, direction * (view === "day" ? 1 : 7)))}
          onToday={() => setDate(DEMO_TODAY)}
          onViewChange={changeView}
          placeId={placeId}
          places={places}
          view={view}
        />
      </PageHeader>

      {isPublic ? null : <ChosenFilterLine {...filterProps} />}

      {/* Strips and one column, then all columns, then all columns with the queue beside them. */}
      <div className="@container/calendar">
        <div
          className={cn(
            "grid items-start gap-5 @[30rem]/calendar:grid-cols-[minmax(0,1fr)_15.75rem] @[44rem]/calendar:grid-cols-1",
            // Seven days need more room than five places before they can give some to the queue.
            view === "day"
              ? "@[60rem]/calendar:grid-cols-[minmax(0,1fr)_17.5rem]"
              : "@[68rem]/calendar:grid-cols-[minmax(0,1fr)_17.5rem]",
          )}
        >
          <DayStrips
            columns={columns}
            id={STRIPS_ID}
            isChosen={isChosen}
            isPale={isPale}
            isPublic={isPublic}
            label={view === "day" ? "Ambienti" : "Dita"}
            onChoose={(column) => {
              setPlaceId(column.placeId);
              setDate(column.date);
            }}
            state={state}
          />
          <CalendarGrid
            columns={columns}
            isChosen={isChosen}
            isPale={isPale}
            isPublic={isPublic}
            label={view === "day" ? `Kalendari, ${dateLabel}` : `Kalendari, ${placeName}, ${dateLabel}`}
            onOpenEntry={openEntry}
            onPickFree={(place, day, start) => openBooking(prefillAt(state, place, day, start))}
            regionId={GRID_REGION_ID}
            state={state}
          />
          {isPublic ? null : <ConfirmationQueue state={state} />}
        </div>
      </div>

      {isPublic ? null : (
        <>
          <EntrySheet
            entry={state.calendar.find((entry) => entry.id === entryId)}
            onCloseAutoFocus={returnFocus}
            onOpenChange={setIsEntryOpen}
            open={isEntryOpen}
            state={state}
          />
          <NewBookingSheet
            onCloseAutoFocus={focusAfterBooking}
            onCreated={showCreated}
            onOpenChange={setIsBookingOpen}
            open={isBookingOpen}
            prefill={prefill}
            state={state}
          />
        </>
      )}
    </div>
  );
}
