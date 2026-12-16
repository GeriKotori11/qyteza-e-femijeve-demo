import { useRef, useState } from "react";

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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

export function CancelBookingDialog({ onConfirm }: { onConfirm: (reason: string) => void }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [reason, setReason] = useState("");
  const [showError, setShowError] = useState(false);
  const isMissing = showError && !reason.trim();

  return (
    <AlertDialog
      onOpenChange={(open) => {
        if (!open) return;
        setReason("");
        setShowError(false);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button className={actionLook.quiet} size="lg" variant="ghost">
          Anulo rezervimin
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className={dialogLook.content}>
        <AlertDialogHeader>
          <AlertDialogTitle className={dialogLook.title}>Doni ta anuloni rezervimin?</AlertDialogTitle>
          <AlertDialogDescription className={dialogLook.description}>
            Orari lirohet dhe mund të rezervohet përsëri.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          className="contents"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (reason.trim()) onConfirm(reason);
            else {
              setShowError(true);
              textareaRef.current?.focus();
            }
          }}
        >
          <Field data-invalid={isMissing}>
            <FieldLabel className="text-base font-medium" htmlFor="arsyeja-anulimit">
              Arsyeja e anulimit
            </FieldLabel>
            <Textarea
              aria-describedby={isMissing ? "arsyeja-anulimit-gabim" : undefined}
              aria-invalid={isMissing}
              aria-required="true"
              className="border-input max-h-48 min-h-24 rounded-lg text-base md:text-base"
              id="arsyeja-anulimit"
              onChange={(event) => setReason(event.target.value)}
              ref={textareaRef}
              value={reason}
            />
            {isMissing ? <FieldError id="arsyeja-anulimit-gabim">Shkruani arsyen e anulimit.</FieldError> : null}
          </Field>
          <AlertDialogFooter className={dialogLook.footer}>
            <AlertDialogCancel className={cn(actionLook.tinted, "text-base!")} size="lg">
              Mbaje rezervimin
            </AlertDialogCancel>
            <Button className={actionLook.refuse} size="lg" type="submit" variant="destructive">
              Anulo rezervimin
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
