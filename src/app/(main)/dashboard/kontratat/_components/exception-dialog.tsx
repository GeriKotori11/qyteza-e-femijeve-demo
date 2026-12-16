"use client";

import { type FormEvent, useId, useRef, useState } from "react";

import { cn } from "cn";
import { FlaskConical } from "lucide-react";
import { sq } from "react-day-picker/locale";

import { actionLook } from "@/components/qyteza/action-look";
import { dialogLook } from "@/components/qyteza/dialog-look";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { contractDates, formatDayMonthSubject, type GeneratedDate, isFutureSlot } from "@/data/qyteza/contracts";
import { DEMO_TODAY, formatDayMonth, formatLongDate, formatWeekday } from "@/data/qyteza/format";
import type { QytezaState } from "@/data/qyteza/store";
import type { Contract } from "@/data/qyteza/types";

import { slotTime, toastDone, toastFailed } from "./contract-toasts";

/** The dates still in the calendar that have not begun: only those can be taken out. */
export const comingDates = (state: QytezaState, contract: Contract): GeneratedDate[] =>
  contractDates(contract, state.holidays).filter(({ slot }) => isFutureSlot(slot));

type ExceptionDialogProps = {
  state: QytezaState;
  contract: Contract;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Back to "Ndrysho kontratën", which opened the dialog through its menu. */
  onCloseFocus: () => void;
};

/**
 * "Shto përjashtim për një datë" (spec §2.2): no date is chosen at the start, because an exception is deliberate. The
 * menu gives it a new `key` at every opening, so it always starts empty.
 */
export function ExceptionDialog({ state, contract, open, onOpenChange, onCloseFocus }: ExceptionDialogProps) {
  const ids = { date: useId(), dateHint: useId(), dateError: useId(), reason: useId(), reasonError: useId() };
  const calendarRef = useRef<HTMLFieldSetElement>(null);
  const reasonRef = useRef<HTMLTextAreaElement>(null);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [isPressed, setIsPressed] = useState(false);

  const dates = comingDates(state, contract);
  // The calendar shows each date on the day it takes place, which is the slot's day once a date was moved.
  const byDay = new Map(dates.map((item) => [item.slot.date, item] as const));
  const first = dates[0]?.slot.date;
  const last = dates.at(-1)?.slot.date;
  const chosen = dates.find((item) => item.date === date);
  const place = state.places.find(({ id }) => id === contract.placeId)?.name ?? "";
  const isDateMissing = isPressed && !chosen;
  const isReasonMissing = isPressed && !reason.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPressed(true);
    if (!chosen) {
      focusDay(calendarRef.current);
      return;
    }
    if (!reason.trim()) {
      reasonRef.current?.focus();
      return;
    }
    onOpenChange(false);
    if (!state.addContractException(contract.id, chosen.date, reason)) {
      toastFailed("Përjashtimi nuk u shtua.");
      return;
    }
    toastDone(`Përjashtimi u shtua: ${formatDayMonthSubject(chosen.slot.date)} u hoq nga kalendari.`);
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        // As wide as a Dialog on a phone, so seven days of 44px fit in the calendar.
        className={cn(dialogLook.content, "data-[size=default]:max-w-[calc(100%-2rem)]")}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          focusDay(calendarRef.current);
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onCloseFocus();
        }}
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <AlertDialogHeader>
            <AlertDialogTitle className={dialogLook.title}>Shto përjashtim për një datë</AlertDialogTitle>
            <AlertDialogDescription className={dialogLook.description}>
              Data hiqet nga kalendari dhe {place} lirohet për atë orë. Datat e tjera të kontratës nuk ndryshojnë.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Field data-invalid={isDateMissing}>
            <FieldLabel id={ids.date} className="text-base font-medium">
              Data
            </FieldLabel>
            <fieldset
              ref={calendarRef}
              tabIndex={-1}
              aria-labelledby={ids.date}
              aria-describedby={isDateMissing ? `${ids.dateHint} ${ids.dateError}` : ids.dateHint}
              aria-invalid={isDateMissing}
              className="border-input bg-card text-foreground aria-invalid:border-destructive rounded-lg border outline-none"
            >
              <Calendar
                mode="single"
                required
                locale={sq}
                showOutsideDays={false}
                today={toDate(DEMO_TODAY)}
                defaultMonth={first ? toDate(first) : undefined}
                startMonth={first ? toDate(first) : undefined}
                endMonth={last ? toDate(last) : undefined}
                selected={chosen ? toDate(chosen.slot.date) : undefined}
                onSelect={(day) => {
                  const item = byDay.get(toIso(day));
                  if (item) setDate(item.date);
                }}
                disabled={(day) => !byDay.has(toIso(day))}
                labels={{
                  labelDayButton: (day) => {
                    const item = byDay.get(toIso(day));
                    const long = formatLongDate(toIso(day));
                    return item ? `${long}, ora ${slotTime(item.slot)}` : long;
                  },
                }}
                className="mx-auto bg-transparent [--cell-size:--spacing(10)] pointer-coarse:p-0 pointer-coarse:[--cell-size:--spacing(11)]"
              />
            </fieldset>
            <p id={ids.dateHint} className={chosen ? "text-foreground font-semibold" : "text-muted-foreground"}>
              {chosen
                ? `${formatWeekday(chosen.slot.date)}, ${formatDayMonth(chosen.slot.date)}, ${slotTime(chosen.slot)}`
                : "Zgjidhni një nga datat e kontratës."}
            </p>
            {isDateMissing ? <FieldError id={ids.dateError}>Zgjidhni datën që hiqet.</FieldError> : null}
          </Field>
          <Field data-invalid={isReasonMissing}>
            <FieldLabel htmlFor={ids.reason} className="text-base font-medium">
              Arsyeja
            </FieldLabel>
            <Textarea
              ref={reasonRef}
              id={ids.reason}
              required
              className="bg-card dark:bg-card max-h-48 min-h-24 rounded-lg px-3 text-base md:text-base"
              aria-invalid={isReasonMissing}
              aria-describedby={isReasonMissing ? ids.reasonError : undefined}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            {isReasonMissing ? <FieldError id={ids.reasonError}>Shkruani arsyen e përjashtimit.</FieldError> : null}
          </Field>
          <p className="text-muted-foreground flex items-start gap-2.5 leading-5.5">
            <FlaskConical aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
            <span>Vetëm në demo: pala nuk njoftohet.</span>
          </p>
          <AlertDialogFooter className={dialogLook.footer}>
            <AlertDialogCancel size="lg" className={actionLook.tinted}>
              Mos e shto
            </AlertDialogCancel>
            <Button type="submit" size="lg" className={actionLook.solid}>
              Shto përjashtimin
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// The calendar works with Date objects at local midnight. Both directions read local parts, so no time zone gets in.
function toDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIso(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The day the calendar lets the keyboard land on: the chosen one, else the first date that can be taken out. */
function focusDay(root: HTMLElement | null) {
  const day =
    root?.querySelector<HTMLButtonElement>("button[data-day][tabindex='0']:not(:disabled)") ??
    root?.querySelector<HTMLButtonElement>("button[data-day]:not(:disabled)");
  (day ?? root)?.focus();
}
