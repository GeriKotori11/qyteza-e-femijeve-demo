import { type FormEvent, useState } from "react";

import { cn } from "cn";
import { X } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { sheetLook } from "@/components/qyteza/sheet-look";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { addMinutes, DEMO_TODAY, formatMoney, formatTimeRange } from "@/data/qyteza/format";
import {
  bookingPrice,
  DAY_END,
  findConflict,
  getPlace,
  isValidSlot,
  sportsPlaces,
  type TimeSlot,
} from "@/data/qyteza/selectors";
import type { QytezaState } from "@/data/qyteza/store";
import type { CalendarEntry, QytezaData } from "@/data/qyteza/types";

import { type BookingPrefill, isPast, START_TIMES } from "./calendar-utils";
import { DateField } from "./date-field";

const DURATIONS = [
  { minutes: 30, label: "30 minuta" },
  { minutes: 60, label: "1 orë" },
  { minutes: 90, label: "1 orë e 30 minuta" },
  { minutes: 120, label: "2 orë" },
  { minutes: 150, label: "2 orë e 30 minuta" },
  { minutes: 180, label: "3 orë" },
];

type NewBookingSheetProps = {
  state: QytezaState;
  /** What the form starts with. Kept while the sheet closes. */
  prefill: BookingPrefill | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (entry: CalendarEntry) => void;
  onCloseAutoFocus: (event: Event) => void;
};

export function NewBookingSheet({
  state,
  prefill,
  open,
  onOpenChange,
  onCreated,
  onCloseAutoFocus,
}: NewBookingSheetProps) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent className={sheetLook.content} onCloseAutoFocus={onCloseAutoFocus} showCloseButton={false}>
        <header className={cn(sheetLook.header, "bg-tint min-h-0")}>
          <div className="min-w-0 flex-1 pr-12">
            <SheetTitle className={sheetLook.title}>Rezervim i ri</SheetTitle>
            <SheetDescription
              className={cn(sheetLook.description, "mt-1.5 [--muted-foreground:var(--on-ground-muted)]")}
            >
              Orari mbahet menjëherë dhe rezervimi pret pagesën.
            </SheetDescription>
          </div>
          <SheetClose asChild>
            <Button aria-label="Mbyll" className={sheetLook.close} data-play="" size="icon-lg" variant="ghost">
              <X className="icon-nudge size-5" />
            </Button>
          </SheetClose>
        </header>
        {prefill ? <NewBookingForm onCreated={onCreated} prefill={prefill} state={state} /> : null}
      </SheetContent>
    </Sheet>
  );
}

const control =
  "bg-card dark:bg-card dark:hover:bg-card w-full rounded-lg text-base md:text-base data-[size=default]:h-11";
const label = "text-base font-medium";
const option = "min-h-10 text-base pointer-coarse:min-h-11";

/** Why the slot cannot be booked, in the order a person would fix it. */
function slotProblem(state: QytezaData, slot: TimeSlot): string | null {
  if (slot.date < DEMO_TODAY) return "Kjo ditë ka kaluar. Zgjidhni një ditë tjetër.";
  if (isPast(slot.date, slot.start)) return "Kjo orë ka kaluar. Zgjidhni një orë më vonë.";
  if (!isValidSlot(slot))
    return `Rezervimi duhet të mbarojë deri në orën ${DAY_END}. Zgjidhni një kohëzgjatje më të shkurtër.`;
  const conflict = findConflict(state, slot);
  if (!conflict) return null;
  return `Ky orar është i zënë: ora ${formatTimeRange(conflict.start, conflict.end)}, ${conflict.title}. Zgjidhni një orar tjetër.`;
}

const isPhone = (value: string): boolean => /^\+?[\d\s]*\d[\d\s]*$/.test(value.trim());

type NewBookingFormProps = Pick<NewBookingSheetProps, "state" | "onCreated"> & { prefill: BookingPrefill };

function NewBookingForm({ state, prefill, onCreated }: NewBookingFormProps) {
  const [placeId, setPlaceId] = useState(prefill.placeId);
  const [date, setDate] = useState(prefill.date);
  const [start, setStart] = useState(prefill.start);
  const [minutes, setMinutes] = useState(prefill.minutes);
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [wasSubmitted, setWasSubmitted] = useState(false);

  const end = addMinutes(start, minutes);
  const problem = slotProblem(state, { placeId, date, start, end });
  const isNameMissing = wasSubmitted && !contactName.trim();
  const isPhoneWrong = wasSubmitted && !isPhone(phone);
  const place = getPlace(state, placeId);

  function submit(event: FormEvent) {
    event.preventDefault();
    setWasSubmitted(true);
    if (problem || !contactName.trim() || !isPhone(phone)) return;

    const result = state.addBooking({ placeId, date, start, end, contactName, phone });
    if (!result.ok) {
      toast.error("Rezervimi nuk u krijua. Kontrolloni orarin dhe provoni përsëri.");
      return;
    }
    toast.success("Rezervimi u krijua. Tani pritet pagesa.");
    onCreated(result.entry);
  }

  return (
    <form className="flex min-h-0 flex-1 flex-col" noValidate onSubmit={submit}>
      <FieldGroup className="min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:px-7">
        <Field>
          <FieldLabel className={label} htmlFor="rezervim-ambienti">
            Ambienti
          </FieldLabel>
          <Select onValueChange={setPlaceId} value={placeId}>
            <SelectTrigger className={control} id="rezervim-ambienti">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectGroup>
                {sportsPlaces(state).map((item) => (
                  <SelectItem className={option} key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel className={label} htmlFor="rezervim-data">
            Data
          </FieldLabel>
          <DateField id="rezervim-data" isInvalid={date < DEMO_TODAY} onChange={setDate} value={date} />
        </Field>

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-3">
            <Field data-invalid={problem !== null}>
              <FieldLabel className={label} htmlFor="rezervim-fillimi">
                Fillimi
              </FieldLabel>
              <Select onValueChange={setStart} value={start}>
                <SelectTrigger
                  aria-describedby={problem ? "rezervim-problemi" : undefined}
                  aria-invalid={problem !== null}
                  className={control}
                  id="rezervim-fillimi"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-64" position="popper">
                  <SelectGroup>
                    {START_TIMES.map((time) => (
                      <SelectItem className={option} disabled={isPast(date, time)} key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field data-invalid={problem !== null}>
              <FieldLabel className={label} htmlFor="rezervim-kohezgjatja">
                Kohëzgjatja
              </FieldLabel>
              <Select onValueChange={(value) => setMinutes(Number(value))} value={String(minutes)}>
                <SelectTrigger
                  aria-describedby={problem ? "rezervim-problemi" : undefined}
                  aria-invalid={problem !== null}
                  className={control}
                  id="rezervim-kohezgjatja"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    {DURATIONS.map((duration) => (
                      <SelectItem className={option} key={duration.minutes} value={String(duration.minutes)}>
                        {duration.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>
          {problem ? <FieldError id="rezervim-problemi">{problem}</FieldError> : null}
        </div>

        <Field data-invalid={isNameMissing}>
          <FieldLabel className={label} htmlFor="rezervim-emri">
            Emri dhe mbiemri
          </FieldLabel>
          <Input
            aria-describedby={isNameMissing ? "rezervim-emri-gabim" : undefined}
            aria-invalid={isNameMissing}
            aria-required="true"
            autoComplete="off"
            className={cn(control, "h-11 px-3")}
            id="rezervim-emri"
            maxLength={60}
            onChange={(event) => setContactName(event.target.value)}
            value={contactName}
          />
          {isNameMissing ? <FieldError id="rezervim-emri-gabim">Shkruani emrin dhe mbiemrin.</FieldError> : null}
        </Field>

        <Field data-invalid={isPhoneWrong}>
          <FieldLabel className={label} htmlFor="rezervim-telefoni">
            Telefoni
          </FieldLabel>
          <Input
            aria-describedby={isPhoneWrong ? "rezervim-telefoni-gabim" : undefined}
            aria-invalid={isPhoneWrong}
            aria-required="true"
            autoComplete="off"
            className={cn(control, "h-11 px-3")}
            id="rezervim-telefoni"
            maxLength={20}
            onChange={(event) => setPhone(event.target.value)}
            type="tel"
            value={phone}
          />
          {isPhoneWrong ? <FieldError id="rezervim-telefoni-gabim">Shkruani numrin e telefonit.</FieldError> : null}
        </Field>
      </FieldGroup>

      {/* The price and the buttons stay in view while the form scrolls: the citizen asks for the price first. */}
      <footer className="flex flex-col gap-4 border-t p-5 sm:px-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-base leading-5.5 font-semibold">Çmimi demo</p>
            <p className="text-muted-foreground">
              Llogaritur me {formatMoney(place.pricePerHour ?? 0)} në orë, vetëm për demo.
            </p>
          </div>
          <p aria-live="polite" className="display text-2xl whitespace-nowrap">
            {formatMoney(bookingPrice(place, start, end))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button className={cn(actionLook.solid, "max-sm:flex-1")} disabled={problem !== null} size="lg" type="submit">
            Krijo rezervimin
          </Button>
          <SheetClose asChild>
            <Button className={actionLook.tinted} size="lg" type="button" variant="outline">
              Mbyll
            </Button>
          </SheetClose>
        </div>
      </footer>
    </form>
  );
}
