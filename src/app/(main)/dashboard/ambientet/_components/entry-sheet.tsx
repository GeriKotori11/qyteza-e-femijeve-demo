import Link from "next/link";

import { cn } from "cn";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
import { Fact, Facts } from "@/components/qyteza/facts";
import { linkTo } from "@/components/qyteza/open-from-link";
import { sheetLook } from "@/components/qyteza/sheet-look";
import { StatusSquare } from "@/components/qyteza/status-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { formatLongDate, formatMoney, formatTimeRange } from "@/data/qyteza/format";
import { getPlace } from "@/data/qyteza/selectors";
import type { QytezaState } from "@/data/qyteza/store";
import {
  BOOKING_STATUS_LABELS,
  type BookingEntry,
  type BookingStatus,
  type CalendarEntry,
  ENTRY_KIND_LABELS,
} from "@/data/qyteza/types";

import { CancelBookingDialog } from "./cancel-booking-dialog";
import { BookingGround, BookingSign, KIND_GROUNDS } from "./entry-look";
import { KIND_ICONS } from "./entry-marks";

const NEXT_STEP: Record<BookingStatus, string> = {
  awaiting_payment: "Orari është i mbajtur. Pritet pagesa e rezervimit.",
  payment_verification: "Financa po verifikon pagesën. Pastaj rezervimi kalon te Recepsioni.",
  awaiting_reception: "Pagesa është e verifikuar. Mbetet konfirmimi i Recepsionit.",
  confirmed: "Të tria kushtet janë plotësuar. Rezervimi është i konfirmuar.",
};

type EntrySheetProps = {
  state: QytezaState;
  entry: CalendarEntry | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
};

export function EntrySheet({ state, entry, open, onOpenChange, onCloseAutoFocus }: EntrySheetProps) {
  if (!entry) return null;

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent
        className={cn(sheetLook.content, "overflow-y-auto")}
        onCloseAutoFocus={onCloseAutoFocus}
        showCloseButton={false}
      >
        <EntryHeader entry={entry} />

        {entry.kind === "booking" ? <BookingSteps entry={entry} state={state} /> : null}

        <Facts className={cn("p-5 sm:px-7", entry.kind === "booking" && "border-t")}>
          <Fact label="Ambienti">{getPlace(state, entry.placeId).name}</Fact>
          <Fact label="Ora">{formatTimeRange(entry.start, entry.end)}</Fact>
          <Fact label="Data">{formatLongDate(entry.date)}</Fact>
          {entry.kind === "booking" ? (
            <>
              <Fact label="Telefoni">{entry.booking.phone}</Fact>
              <Fact label="Çmimi demo">{formatMoney(entry.booking.price)}</Fact>
              <Fact label="Kodi">{entry.booking.code}</Fact>
            </>
          ) : null}
        </Facts>

        {entry.kind === "booking" ? (
          <div className="border-t px-2 py-3 sm:px-4">
            <CancelBookingDialog
              onConfirm={(reason) => {
                if (!state.cancelBooking(entry.id, reason)) return;
                toast.success("Rezervimi u anulua. Orari është i lirë.");
                onOpenChange(false);
              }}
            />
          </div>
        ) : null}

        {entry.kind === "contract" ? (
          <div className="border-t p-5 sm:px-7">
            <Button asChild className={cn(actionLook.tinted, "max-sm:w-full")} size="lg" variant="outline">
              <Link href={linkTo("/dashboard/kontratat", { id: entry.contractId })}>Hap kontratën</Link>
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

/** The ground of the block in the calendar continues here, with the same sign, larger. */
function EntryHeader({ entry }: { entry: CalendarEntry }) {
  const KindIcon = KIND_ICONS[entry.kind];

  return (
    <header
      {...(entry.kind === "course" ? courseProps(entry.courseId) : undefined)}
      className={cn(sheetLook.header, entry.kind === "booking" ? "border-b" : KIND_GROUNDS[entry.kind])}
    >
      {entry.kind === "booking" ? (
        <BookingGround hasRing={false} origin="calc(100% - 5.5rem) 5.5rem" status={entry.booking.status} />
      ) : null}
      <div className="relative min-w-0 flex-1">
        <SheetTitle className={sheetLook.title}>{entry.title}</SheetTitle>
        <SheetDescription className={sheetLook.description}>{ENTRY_KIND_LABELS[entry.kind]}</SheetDescription>
        {entry.kind === "booking" ? (
          <p className="mt-2 text-base leading-5.5 font-semibold">{BOOKING_STATUS_LABELS[entry.booking.status]}</p>
        ) : null}
      </div>
      {entry.kind === "course" ? (
        <CourseFigure className="relative mr-10 -mb-5 h-27 w-20 self-end sm:-mb-5.5" courseId={entry.courseId} />
      ) : (
        <span
          aria-hidden="true"
          className="bg-card text-main-ink ring-border relative mr-10 grid size-14 shrink-0 place-items-center self-end rounded-(--radius-tile) ring-1 sm:size-16"
        >
          {entry.kind === "booking" ? (
            <BookingSign className="size-7" isPlain status={entry.booking.status} />
          ) : (
            <KindIcon className="size-7" strokeWidth={2} />
          )}
        </span>
      )}
      <SheetClose asChild>
        <Button aria-label="Mbyll" className={sheetLook.close} data-play="" size="icon-lg" variant="ghost">
          <X className="icon-nudge size-5" />
        </Button>
      </SheetClose>
    </header>
  );
}

/** A sentence, the three conditions of the centre, then the action that meets the next one. */
function BookingSteps({ state, entry }: { state: QytezaState; entry: BookingEntry }) {
  const { status } = entry.booking;
  const isPaid = status === "awaiting_reception" || status === "confirmed";
  const conditions = [
    { label: "Orari i mbajtur", isMet: true },
    { label: "Pagesa e verifikuar", isMet: isPaid },
    { label: "Konfirmimi i Recepsionit", isMet: status === "confirmed" },
  ];

  return (
    <section aria-labelledby="hapi-i-rezervimit" className="flex flex-col gap-4 p-5 sm:px-7">
      <div className="flex flex-col gap-1">
        <h3 id="hapi-i-rezervimit" className="text-lg leading-6 font-semibold">
          Hapi i radhës
        </h3>
        <p aria-live="polite" className="text-base leading-5.5">
          {NEXT_STEP[status]}
        </p>
      </div>

      <ul aria-label="Kushtet e rezervimit" className="flex flex-col gap-2.5 text-base">
        {conditions.map(({ label, isMet }) => (
          <li className="flex items-center gap-2.5" key={label}>
            <StatusSquare {...(isMet ? { tone: "done", icon: Check } : undefined)} />
            <span className={cn(isMet && "font-semibold")}>{label}</span>
            <span className="text-muted-foreground ml-auto text-[0.9375rem]">{isMet ? "Plotësuar" : "Në pritje"}</span>
          </li>
        ))}
      </ul>

      {status === "awaiting_reception" ? (
        <Button
          className={cn(actionLook.solid, "sm:self-start")}
          onClick={() => {
            if (state.confirmBooking(entry.id)) toast.success("Rezervimi u konfirmua.");
          }}
          size="lg"
        >
          Konfirmo rezervimin
        </Button>
      ) : null}
      {status === "awaiting_payment" ? (
        <div className="flex flex-col gap-2 sm:items-start">
          <Button
            className={actionLook.tinted}
            onClick={() => {
              if (state.sendBookingPayment(entry.id)) toast.success("Pagesa u krye. Tani e verifikon Financa.");
            }}
            size="lg"
            variant="outline"
          >
            Shëno pagesën të kryer
          </Button>
          <p className="text-muted-foreground">Vetëm në demo: këtë hap e kryen qytetari.</p>
        </div>
      ) : null}
      {status === "payment_verification" ? (
        <div className="flex flex-col gap-2 sm:items-start">
          <Button asChild className={actionLook.tinted} size="lg" variant="outline">
            <Link href={linkTo("/dashboard/pagesat", { id: entry.id })}>Hap pagesën te Financa</Link>
          </Button>
          <p className="text-muted-foreground">Vetëm në demo: pagesën e verifikon Financa.</p>
        </div>
      ) : null}
    </section>
  );
}
