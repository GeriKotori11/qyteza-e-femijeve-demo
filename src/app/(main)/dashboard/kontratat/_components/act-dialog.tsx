"use client";

import { type FormEvent, type ReactElement, useId, useRef, useState } from "react";

import { CalendarCheck, FlaskConical } from "lucide-react";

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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { contractDates, contractMonths } from "@/data/qyteza/contracts";
import { DEMO_TODAY, formatDate } from "@/data/qyteza/format";
import type { QytezaState } from "@/data/qyteza/store";
import type { Contract } from "@/data/qyteza/types";

import { monthsOwed, placeGenitive, toastDone, toastFailed } from "./contract-toasts";

type ActDialogProps = {
  state: QytezaState;
  contract: Contract;
  /** The tinted "Regjistro aktin" button. */
  trigger: ReactElement;
  /** Where the focus goes once the contract is active: the button that opened the dialog is gone. */
  focusAfter: () => void;
};

/** "Regjistro aktin e nënshkruar" (spec §2.1): the one step that blocks the calendar and creates what is owed. */
export function ActDialog({ state, contract, trigger, focusAfter }: ActDialogProps) {
  const fieldId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [reference, setReference] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const dates = contractDates(contract, state.holidays).length;
  const months = contractMonths(contract, state.holidays).filter(({ kept }) => kept > 0).length;
  const place = state.places.find(({ id }) => id === contract.placeId);
  const datesTake = dates === 1 ? "1 datë zë vend" : `${dates} data zënë vend`;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) return;
    setReference("");
    setIsMissing(false);
    setIsDone(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reference.trim()) {
      setIsMissing(true);
      inputRef.current?.focus();
      return;
    }
    if (!state.activateContract(contract.id, reference)) {
      setOpen(false);
      toastFailed("Akti nuk u regjistrua.");
      return;
    }
    setIsDone(true);
    setOpen(false);
    // The record moves on to "Aktive" and this dialog leaves with the button that opened it.
    requestAnimationFrame(focusAfter);
    toastDone(`Kontrata u aktivizua: ${dates === 1 ? "1 datë u shtua" : `${dates} data u shtuan`} në kalendar.`);
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent
        className={dialogLook.content}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          if (!isDone) return;
          event.preventDefault();
          focusAfter();
        }}
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <AlertDialogHeader>
            <AlertDialogTitle className={dialogLook.title}>Regjistro aktin e nënshkruar</AlertDialogTitle>
            <AlertDialogDescription className={dialogLook.description}>
              {contract.party.name} bëhet kontratë aktive: {datesTake} në kalendarin e{" "}
              {placeGenitive(contract.placeId, place?.name ?? "")} dhe krijohen detyrimet e {monthsOwed(months)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Field data-invalid={isMissing}>
            <FieldLabel htmlFor={fieldId} className="text-base font-medium">
              Numri i aktit ose referenca zyrtare
            </FieldLabel>
            <Input
              ref={inputRef}
              id={fieldId}
              required
              maxLength={60}
              autoComplete="off"
              placeholder="p.sh. Nr. prot. 1207"
              className="bg-card dark:bg-card h-11 rounded-lg text-base md:text-base"
              aria-invalid={isMissing}
              aria-describedby={isMissing ? errorId : undefined}
              value={reference}
              onChange={(event) => {
                setReference(event.target.value);
                setIsMissing(false);
              }}
            />
            {isMissing ? <FieldError id={errorId}>Shkruani numrin e aktit ose referencën zyrtare.</FieldError> : null}
          </Field>
          <p className="bg-tint flex items-start gap-2.5 rounded-lg px-3.5 py-3 leading-5.5">
            <CalendarCheck aria-hidden="true" className="text-main-ink mt-0.5 size-4.5 shrink-0" />
            <span>Data e aktit: sot, {formatDate(DEMO_TODAY)}</span>
          </p>
          <p className="text-muted-foreground flex items-start gap-2.5 leading-5.5">
            <FlaskConical aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
            <span>Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar. Data është ajo e demos.</span>
          </p>
          <AlertDialogFooter className={dialogLook.footer}>
            <AlertDialogCancel size="lg" className={actionLook.tinted}>
              Mos e regjistro
            </AlertDialogCancel>
            <Button type="submit" size="lg" className={actionLook.solid}>
              Regjistro aktin
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
