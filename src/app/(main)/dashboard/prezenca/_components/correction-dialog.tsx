"use client";

import { type FormEvent, useState } from "react";

import { cn } from "cn";
import { PenLine } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { dialogLook } from "@/components/qyteza/dialog-look";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useQyteza } from "@/data/qyteza/store";
import { type AttendanceMark, type Child, markLabel, type Session } from "@/data/qyteza/types";

import { MarkToggle } from "./mark-toggle";
import { MARKS } from "./marks";

/** Only for a submitted session. The button that opens it belongs to the row of the child. */
export function CorrectionDialog({ child, session }: { child: Child; session: Session }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          data-play=""
          className={cn(actionLook.quiet, "@2xl:-mr-3")}
          aria-label={`Korrigjo prezencën: ${child.name}`}
        >
          <PenLine aria-hidden="true" className="icon-nudge" data-icon="inline-start" />
          Korrigjo
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={dialogLook.content}>
        <CorrectionForm child={child} session={session} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CorrectionForm({ child, session, onSaved }: { child: Child; session: Session; onSaved: () => void }) {
  const correctMark = useQyteza((state) => state.correctMark);
  const [mark, setMark] = useState<AttendanceMark | null>(null);
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(false);

  const current = session.marks[child.id] ?? null;
  const markMissing = checked && !mark;
  const reasonMissing = checked && !reason.trim();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecked(true);
    if (!mark || !reason.trim()) return;
    if (!correctMark(session.id, child.id, mark, reason)) {
      toast.error("Korrigjimi nuk u ruajt. Provoni përsëri.", { position: "top-center" });
      return;
    }
    toast.success("Korrigjimi u ruajt.", { position: "top-center" });
    onSaved();
  }

  return (
    <form noValidate onSubmit={save} className="@container flex min-w-0 flex-col gap-5">
      <DialogHeader>
        <DialogTitle className={dialogLook.title}>Korrigjimi i prezencës</DialogTitle>
        <DialogDescription className={dialogLook.description}>
          {child.name}. Shënimi i tanishëm: {markLabel(current, child.gender)}.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field data-invalid={markMissing}>
          <FieldTitle id="correction-mark" className="text-base font-medium">
            Shënimi i saktë
          </FieldTitle>
          <MarkToggle
            value={mark}
            onChange={setMark}
            gender={child.gender}
            options={MARKS.filter((option) => option !== current)}
            aria-labelledby="correction-mark"
          />
          {markMissing && <FieldError>Zgjidhni shënimin e saktë.</FieldError>}
        </Field>

        <Field data-invalid={reasonMissing}>
          <FieldLabel htmlFor="correction-reason" className="text-base font-medium">
            Arsyeja e korrigjimit
          </FieldLabel>
          <Textarea
            id="correction-reason"
            className="border-input bg-card dark:bg-background min-h-24 rounded-lg text-base md:text-base"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            required
            aria-invalid={reasonMissing}
            aria-describedby={reasonMissing ? "correction-error correction-hint" : "correction-hint"}
          />
          {reasonMissing && <FieldError id="correction-error">Shkruani arsyen e korrigjimit.</FieldError>}
          <FieldDescription id="correction-hint">
            Arsyeja ruhet në historikun e prezencës. Nëse familja ka marrë njoftim mungese, do të marrë përditësimin.
          </FieldDescription>
        </Field>
      </FieldGroup>

      <DialogFooter className={dialogLook.footer}>
        <DialogClose asChild>
          <Button type="button" variant="outline" className={actionLook.tinted}>
            Mbaje siç është
          </Button>
        </DialogClose>
        <Button type="submit" className={actionLook.solid}>
          Ruaj korrigjimin
        </Button>
      </DialogFooter>
    </form>
  );
}
