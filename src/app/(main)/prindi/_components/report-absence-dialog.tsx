"use client";

import { type FormEvent, useState } from "react";

import { cn } from "cn";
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
import { useQyteza } from "@/data/qyteza/store";

import { RequiredTextField } from "./required-text-field";

type ReportAbsenceDialogProps = {
  sessionId: string;
  childId: string;
  /** Child, course and time, so the parent sees which session this is. */
  summary: string;
  onDone: () => void;
};

export function ReportAbsenceDialog({ sessionId, childId, summary, onDone }: ReportAbsenceDialogProps) {
  const reportAbsence = useQyteza((state) => state.reportAbsence);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(false);

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) {
      setReason("");
      setChecked(false);
    }
  }

  function send(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (!reason.trim()) return;
    if (!reportAbsence(sessionId, childId, reason)) {
      toast.error("Njoftimi nuk u dërgua. Provoni përsëri.");
      return;
    }
    setOpen(false);
    toast.success("Njoftimi i mungesës u dërgua.");
    onDone();
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          className={cn(actionLook.quiet, "-ml-3 shrink-0 self-start sm:ml-0 sm:self-center")}
          variant="ghost"
          aria-label={`Njofto mungesën: ${summary}`}
        >
          Njofto mungesën
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={dialogLook.content}>
        <form className="grid gap-5" noValidate onSubmit={send}>
          <DialogHeader>
            <DialogTitle className={dialogLook.title}>Njoftimi i mungesës</DialogTitle>
            <DialogDescription className={dialogLook.description}>{summary}</DialogDescription>
          </DialogHeader>
          <RequiredTextField
            label="Arsyeja e mungesës"
            hint="Mjafton një shpjegim i shkurtër."
            error={checked && !reason.trim() ? "Shkruani arsyen e mungesës." : undefined}
            value={reason}
            onChange={setReason}
          />
          <DialogFooter className={dialogLook.footer}>
            <DialogClose asChild>
              <Button className={actionLook.tinted} type="button" variant="outline">
                Mos e dërgo
              </Button>
            </DialogClose>
            <Button className={actionLook.solid} type="submit">
              Dërgo njoftimin
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
