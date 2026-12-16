"use client";

import { useId, useRef } from "react";

import { actionLook } from "@/components/qyteza/action-look";
import { celebrate } from "@/components/qyteza/celebrate";
import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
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
import { formatDateTime } from "@/data/qyteza/format";
import { getChild, getGroup, groupTitle, waitingQueue } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";

import { reportResult, returnFocus } from "./feedback";

/** Render only when `canOfferPlace` is true. The store picks the family: always the first in the queue. */
export function OfferPlace({ groupId, returnFocusTo }: { groupId: string; returnFocusTo: string }) {
  const state = useQyteza();
  const noteId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const first = waitingQueue(state, groupId).at(0);
  if (!first) return null;
  const childName = getChild(state, first.childId).name;

  const { courseId } = getGroup(state, groupId);

  function offer() {
    const offered = state.offerNextPlace(groupId);
    const deadline = offered ? offered.offerDeadline : undefined;
    reportResult(
      offered !== false,
      `${childName}: vendi iu ofrua familjes.`,
      deadline ? `Afati i ofertës: ${formatDateTime(deadline)}.` : undefined,
    );
    if (offered) celebrate(returnFocusTo);
  }

  return (
    <div className="col-span-2 flex flex-col gap-2 sm:items-start">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button ref={triggerRef} size="lg" aria-describedby={noteId} className={actionLook.solid}>
            Ofro vendin e lirë
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent
          {...courseProps(courseId)}
          className={dialogLook.content}
          onCloseAutoFocus={(event) => returnFocus(event, triggerRef.current, returnFocusTo)}
        >
          <div className="course-ground -mx-6 -mt-6 flex h-34 justify-center">
            <CourseFigure courseId={courseId} />
          </div>
          <AlertDialogHeader>
            <AlertDialogTitle className={dialogLook.title}>Doni ta ofroni vendin e lirë?</AlertDialogTitle>
            <AlertDialogDescription className={dialogLook.description}>
              {childName}: familja merr ofertën për grupin {groupTitle(state, groupId)}. Vendi mbahet deri në afatin e
              ofertës.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className={dialogLook.footer}>
            <AlertDialogCancel size="lg" className={actionLook.tinted}>
              Mos e ofro
            </AlertDialogCancel>
            <AlertDialogAction size="lg" className={actionLook.solid} onClick={offer}>
              Ofro vendin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p id={noteId} className="text-muted-foreground text-[0.9375rem]">
        {childName}: vendi i ofrohet gjithmonë familjes së parë në radhë.
      </p>
    </div>
  );
}
