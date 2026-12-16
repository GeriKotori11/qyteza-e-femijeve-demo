"use client";

import { cn } from "cn";
import { FileTextIcon } from "lucide-react";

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

/** Simulated: there is no file input on purpose, so no real document can be chosen by mistake. */
export function PaymentDocumentDialog({ isPrimary, onSend }: { isPrimary: boolean; onSend: () => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={cn(isPrimary ? actionLook.solid : actionLook.tinted, "h-12.5 sm:self-start sm:px-8")}>
          Dërgo dokumentin e pagesës
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={dialogLook.content}>
        <DialogHeader>
          <DialogTitle className={dialogLook.title}>Dokumenti i pagesës</DialogTitle>
          <DialogDescription className={dialogLook.description}>
            Kjo është demo: nuk zgjidhni skedar dhe asgjë nuk dërgohet. Aplikimi vetëm kalon te verifikimi i pagesës.
          </DialogDescription>
        </DialogHeader>
        <div className="border-input flex items-center gap-3 rounded-lg border border-dashed p-3.5">
          <FileTextIcon aria-hidden="true" className="text-main-ink size-5 shrink-0" />
          <div>
            <p className="font-semibold">Dokument demo</p>
            <p className="text-muted-foreground">Zëvendëson dokumentin që ju jep banka.</p>
          </div>
        </div>
        <DialogFooter className={dialogLook.footer}>
          <DialogClose asChild>
            <Button className={actionLook.tinted} variant="outline">
              Mos e dërgo
            </Button>
          </DialogClose>
          <Button className={actionLook.solid} onClick={onSend}>
            Dërgo dokumentin demo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
