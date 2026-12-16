import { useRef } from "react";

import { cn } from "cn";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { StatusSquare } from "@/components/qyteza/status-mark";
import { Button } from "@/components/ui/button";
import { formatDayMonth, formatTimeRange, formatWeekday } from "@/data/qyteza/format";
import { bookingsAwaitingReception, getPlace } from "@/data/qyteza/selectors";
import type { QytezaState } from "@/data/qyteza/store";
import { useCloseGap } from "@/hooks/use-close-gap";

import { formatSlot } from "./calendar-utils";
import { BookingSign } from "./entry-look";
import { BOOKING_MARKS } from "./entry-marks";

const TITLE_ID = "kerkojne-konfirmim";

/** What only Reception can move forward. The same stamp in a ring stands on these bookings in the calendar. */
export function ConfirmationQueue({ state }: { state: QytezaState }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const bookings = bookingsAwaitingReception(state);
  useCloseGap(listRef, "");

  function confirm(entryId: string) {
    if (!state.confirmBooking(entryId)) return;
    toast.success("Rezervimi u konfirmua.");
    // The pressed button leaves the list, so the keyboard needs a new place to continue from.
    titleRef.current?.focus();
  }

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="@container/queue flex min-w-0 flex-col gap-1 text-[0.9375rem] xl:sticky xl:top-[calc(var(--top-bar-height)+--spacing(5))]"
    >
      <header className="pt-1 pb-2">
        <h2
          className="text-[1.0625rem] leading-6 font-semibold outline-none"
          id={TITLE_ID}
          ref={titleRef}
          tabIndex={-1}
        >
          Kërkojnë konfirmim
          <span className="text-muted-foreground ml-2 font-normal">{bookings.length}</span>
        </h2>
        {bookings.length > 0 ? (
          <p className="text-muted-foreground leading-5.5">Rezervime të paguara që presin Recepsionin.</p>
        ) : (
          <div className="flex items-start gap-3 pt-3">
            <span className="bg-tint grid size-11 shrink-0 place-items-center rounded-(--radius-tile)">
              <StatusSquare {...BOOKING_MARKS.confirmed} />
            </span>
            <p className="text-muted-foreground max-w-[42ch] leading-5.5">
              <span className="text-foreground font-semibold">Asnjë rezervim nuk pret konfirmim.</span> Rezervimet
              shfaqen këtu pasi verifikohet pagesa.
            </p>
          </div>
        )}
      </header>
      {bookings.length > 0 ? (
        <ul className="flex flex-col gap-2.5" ref={listRef}>
          {bookings.map((entry) => {
            const placeName = getPlace(state, entry.placeId).name;
            return (
              <li
                className={cn(
                  "bg-card ring-border grid gap-x-4 gap-y-3 rounded-2xl p-4 ring-1",
                  "@[34rem]/queue:grid-cols-[minmax(0,1fr)_auto] @[34rem]/queue:items-center",
                )}
                data-row={entry.id}
                key={entry.id}
              >
                <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2.5">
                  <BookingSign className="size-6" status={entry.booking.status} />
                  <div className="flex min-w-0 flex-col">
                    <p className="text-[1.0625rem] leading-6 font-semibold">{placeName}</p>
                    <p className="leading-5.5">
                      {formatWeekday(entry.date)}, {formatDayMonth(entry.date)},{" "}
                      <span className="whitespace-nowrap">ora {formatTimeRange(entry.start, entry.end)}</span>
                    </p>
                    <p className="text-muted-foreground leading-5.5">
                      {entry.booking.contactName} · <span className="whitespace-nowrap">{entry.booking.phone}</span>
                    </p>
                  </div>
                </div>
                <Button
                  aria-label={`Konfirmo rezervimin: ${entry.booking.contactName}, ${placeName}, ${formatSlot(entry)}`}
                  className={cn(actionLook.tinted, "w-full @[34rem]/queue:w-auto")}
                  onClick={() => confirm(entry.id)}
                  size="lg"
                  variant="outline"
                >
                  Konfirmo rezervimin
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
