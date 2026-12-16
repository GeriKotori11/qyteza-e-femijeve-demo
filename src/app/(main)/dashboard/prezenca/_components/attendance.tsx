"use client";

import { useState } from "react";

import { CalendarDays } from "lucide-react";

import { OpenFromLink } from "@/components/qyteza/open-from-link";
import { PageHeader } from "@/components/qyteza/page-header";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { DEMO_TODAY } from "@/data/qyteza/format";
import type { NotificationTarget } from "@/data/qyteza/notifications";
import { DEMO_INSTRUCTOR } from "@/data/qyteza/sample-data";
import { getGroup, instructorSessions, sessionDay, sessionPhase } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Session } from "@/data/qyteza/types";

import { childRowId } from "./child-row";
import { DaySteps } from "./day-steps";
import { SessionList } from "./session-list";
import { SESSION_TITLE_ID, SessionPanel } from "./session-panel";

/** The running session, else the first one that still needs attendance. */
function sessionToOpen(sessions: Session[]): Session | undefined {
  return (
    sessions.find((session) => sessionPhase(session) === "running") ??
    sessions.find((session) => !session.cancelledReason && !session.submittedAt) ??
    sessions[0]
  );
}

export function Attendance() {
  const state = useQyteza();
  const [date, setDate] = useState(DEMO_TODAY);
  const sessions = instructorSessions(state, DEMO_INSTRUCTOR, date);
  // Chosen once, so the panel stays on a session after its attendance is submitted.
  const [selectedId, setSelectedId] = useState(() => sessionToOpen(sessions)?.id);
  const selected = sessions.find((session) => session.id === selectedId);

  function openFromLink({ id, childId }: NotificationTarget) {
    const session = state.sessions.find((item) => item.id === id);
    if (!session || getGroup(state, session.groupId).instructor !== DEMO_INSTRUCTOR) return;
    setDate(session.date);
    setSelectedId(id);
    return childId ? [childRowId(childId), SESSION_TITLE_ID] : [SESSION_TITLE_ID];
  }

  function changeDate(next: string) {
    if (next === date) return;
    setDate(next);
    setSelectedId(sessionToOpen(instructorSessions(state, DEMO_INSTRUCTOR, next))?.id);
  }

  return (
    <div className="flex flex-col gap-5">
      <OpenFromLink onOpen={openFromLink} />
      <PageHeader title="Prezenca">
        <DaySteps
          date={date}
          next={sessionDay(state, DEMO_INSTRUCTOR, date, 1)}
          onChange={changeDate}
          previous={sessionDay(state, DEMO_INSTRUCTOR, date, -1)}
        />
      </PageHeader>

      {selected ? (
        // Beside the panel only when the names and the marks still share one line there.
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-6">
          <SessionList sessions={sessions} selectedId={selected.id} onSelect={setSelectedId} />
          <SessionPanel key={selected.id} session={selected} />
        </div>
      ) : (
        <Empty className="bg-card ring-border rounded-2xl ring-1">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarDays aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-lg">Sot nuk keni seanca.</EmptyTitle>
            <EmptyDescription className="text-base">Seancat shfaqen këtu ditën kur zhvillohen.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
