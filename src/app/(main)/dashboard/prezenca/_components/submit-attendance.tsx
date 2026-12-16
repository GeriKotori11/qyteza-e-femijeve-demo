"use client";

import { useRef } from "react";

import { cn } from "cn";

import { actionLook } from "@/components/qyteza/action-look";
import { dialogLook } from "@/components/qyteza/dialog-look";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { MarkCounts } from "@/data/qyteza/selectors";

import { plural } from "./marks";

type SubmitAttendanceProps = {
  counts: MarkCounts;
  onSubmit: () => void;
  /** Called when the dialog closes after submitting. Its trigger is gone then, so focus needs a new place. */
  onSubmitted: () => void;
};

export function SubmitAttendance({ counts, onSubmit, onSubmitted }: SubmitAttendanceProps) {
  const confirmed = useRef<boolean>(false);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className={cn(actionLook.solid, "h-12.5 shrink-0")}>Dorëzo prezencën</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        className={dialogLook.content}
        onCloseAutoFocus={(event) => {
          if (!confirmed.current) return;
          event.preventDefault();
          onSubmitted();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className={dialogLook.title}>Doni ta dorëzoni prezencën?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="flex flex-col gap-2 text-base leading-6">
              <p className="text-foreground font-medium">
                {counts.unmarked === 0
                  ? "Të gjithë fëmijët janë shënuar."
                  : plural(counts.unmarked, "fëmijë mbetet pa shënuar.", "fëmijë mbeten pa shënuar.")}
              </p>
              {counts.absent > 0 && <p>Familjet e fëmijëve me mungesë do të marrin njoftim.</p>}
              <p>Pas dorëzimit, prezenca ndryshohet vetëm me korrigjim.</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className={dialogLook.footer}>
          <AlertDialogCancel className={actionLook.tinted}>Kthehu te lista</AlertDialogCancel>
          <AlertDialogAction
            className={actionLook.solid}
            onClick={() => {
              confirmed.current = true;
              onSubmit();
            }}
          >
            Dorëzo prezencën
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
