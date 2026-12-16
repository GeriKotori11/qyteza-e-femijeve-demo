import { type FormEvent, useRef, useState } from "react";

import { cn } from "cn";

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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { FinancePayment } from "@/data/qyteza/payments";

import { matchWord } from "./payment-texts";

const FIELD_ID = "arsyeja-e-rastit";
const ERROR_ID = `${FIELD_ID}-gabim`;

type CaseDialogProps = {
  payment: FinancePayment | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
  onConfirm: (reason: string) => void;
};

/** One dialog for the rows and the details. An AlertDialog, so a click outside does not lose what was typed. */
export function CaseDialog({ payment, open, onOpenChange, onCloseAutoFocus, onConfirm }: CaseDialogProps) {
  if (!payment) return null;

  return (
    <AlertDialog onOpenChange={onOpenChange} open={open}>
      <AlertDialogContent
        className={dialogLook.content}
        onCloseAutoFocus={onCloseAutoFocus}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          document.getElementById(FIELD_ID)?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className={dialogLook.title}>Doni të hapni një rast?</AlertDialogTitle>
          <AlertDialogDescription className={dialogLook.description}>
            {payment.payer}, {payment.reference}: {matchWord(payment.match).toLowerCase()}. Rasti ruhet bashkë me
            arsyen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <CaseForm onConfirm={onConfirm} />
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Leaves the page with the dialog, so the next case starts with an empty field. */
function CaseForm({ onConfirm }: { onConfirm: (reason: string) => void }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [reason, setReason] = useState("");
  const [showError, setShowError] = useState(false);
  const isMissing = showError && !reason.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (reason.trim()) {
      onConfirm(reason);
      return;
    }
    setShowError(true);
    textareaRef.current?.focus();
  }

  return (
    <form className="contents" noValidate onSubmit={submit}>
      <Field data-invalid={isMissing}>
        <FieldLabel className="text-base font-medium" htmlFor={FIELD_ID}>
          Arsyeja
        </FieldLabel>
        <Textarea
          aria-describedby={isMissing ? ERROR_ID : undefined}
          aria-invalid={isMissing}
          aria-required="true"
          className="border-input max-h-48 min-h-24 rounded-lg text-base md:text-base"
          id={FIELD_ID}
          onChange={(event) => setReason(event.target.value)}
          ref={textareaRef}
          value={reason}
        />
        {isMissing ? <FieldError id={ERROR_ID}>Shkruani arsyen e rastit.</FieldError> : null}
      </Field>
      <AlertDialogFooter className={dialogLook.footer}>
        <AlertDialogCancel className={cn(actionLook.tinted, "text-base!")} size="lg">
          Mos e hap
        </AlertDialogCancel>
        <Button className={actionLook.solid} size="lg" type="submit">
          Hap rastin
        </Button>
      </AlertDialogFooter>
    </form>
  );
}
