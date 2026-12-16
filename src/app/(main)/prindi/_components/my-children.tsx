"use client";

import { useRef, useState } from "react";

import { OpenFromLink } from "@/components/qyteza/open-from-link";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { NotificationTarget } from "@/data/qyteza/notifications";
import { DEMO_GUARDIAN_ID } from "@/data/qyteza/sample-data";
import { childrenOf } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";

import { actionCardId } from "./action-card";
import { ActionSection } from "./action-section";
import { ApplicationsList, applicationRowId } from "./applications-list";
import { ApplyDrawer } from "./apply-drawer";
import { AttendanceList, attendanceRowId } from "./attendance-list";
import { ChildSwitch } from "./child-switch";
import { UpcomingSessions } from "./upcoming-sessions";

export function MyChildren() {
  const state = useQyteza();
  const [childId, setChildId] = useState<string>();
  const panelRef = useRef<HTMLElement>(null);
  const items = childrenOf(state, DEMO_GUARDIAN_ID);
  const child = items.find((item) => item.id === childId) ?? items.at(0);

  if (!child) {
    return (
      <Empty className="bg-card ring-border rounded-2xl ring-1">
        <EmptyHeader>
          <EmptyTitle className="text-lg">Ende nuk ka fëmijë në llogarinë tuaj.</EmptyTitle>
          <EmptyDescription className="text-base">
            Fëmija shfaqet këtu pasi të verifikohet lidhja me llogarinë tuaj.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  // The button just pressed disappears with its card. Without this the keyboard focus would be lost.
  const focusPanel = () => requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));

  /** From a notification: the card that asks something, else the row of the application, or the session with the mark. */
  function openFromLink({ id, childId: sessionChildId }: NotificationTarget) {
    const ownerId = sessionChildId ?? state.applications.find((application) => application.id === id)?.childId;
    if (!items.some((item) => item.id === ownerId)) return;
    setChildId(ownerId);
    return sessionChildId ? [attendanceRowId(id)] : [actionCardId(id), applicationRowId(id)];
  }

  return (
    <>
      <OpenFromLink onOpen={openFromLink} />
      <ChildSwitch items={items} selectedId={child.id} onSelect={setChildId} />
      {/* The key drops half-written answers and open rows when the child changes. */}
      <section
        key={child.id}
        ref={panelRef}
        tabIndex={-1}
        aria-label={child.name}
        className="grid gap-x-12 gap-y-8 pt-2 outline-none lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start"
      >
        {/* What to do and what comes next. Beside it, on a wide screen, what has been. */}
        <div className="flex min-w-0 flex-col gap-8">
          <ActionSection childId={child.id} onDone={focusPanel} />
          <UpcomingSessions child={child} onDone={focusPanel} />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <ApplicationsList childId={child.id} onDone={focusPanel} />
          <AttendanceList child={child} />
          <ApplyDrawer child={child} />
        </div>
      </section>
    </>
  );
}
