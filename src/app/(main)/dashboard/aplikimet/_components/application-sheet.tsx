"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { Application } from "@/data/qyteza/types";

import { ApplicationDetails } from "./application-details";

type ApplicationSheetProps = {
  application: Application;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Back to the row, or to the open tab when the application has moved to another one. */
function focusRow(event: Event, applicationId: string) {
  event.preventDefault();
  const row =
    document.querySelector<HTMLElement>(`[data-application="${applicationId}"]`) ??
    document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
  row?.focus();
}

export function ApplicationSheet({ application, open, onOpenChange }: ApplicationSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="bg-card gap-0 overflow-y-auto ease-out data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-lg"
        onCloseAutoFocus={(event) => focusRow(event, application.id)}
      >
        <ApplicationDetails
          application={application}
          Title={SheetTitle}
          action={
            <SheetClose asChild>
              <Button
                size="icon-lg"
                variant="ghost"
                aria-label="Mbyll"
                data-play=""
                className="text-main-ink hover:bg-foreground/8 size-11 rounded-lg transition-[scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100"
              >
                <X className="icon-nudge size-5" />
              </Button>
            </SheetClose>
          }
        />
      </SheetContent>
    </Sheet>
  );
}
