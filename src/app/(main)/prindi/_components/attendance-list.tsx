"use client";

import { CalendarX2, Clock } from "lucide-react";

import { AttendanceMarkLabel } from "@/components/qyteza/attendance-mark";
import { StatusMark } from "@/components/qyteza/status-mark";
import { formatDayMonth, formatWeekday } from "@/data/qyteza/format";
import { groupTitle, pastSessions, sessionPhase } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Child, Session } from "@/data/qyteza/types";

import { Section, SectionEmpty, SheetList } from "./section";

const SHOWN = 5;

export const attendanceRowId = (sessionId: string): string => `prezenca-${sessionId}`;

export function AttendanceList({ child }: { child: Child }) {
  const state = useQyteza();
  const sessions = pastSessions(state, child.id).slice(0, SHOWN);

  return (
    <Section title="Prezenca">
      {sessions.length > 0 ? (
        <SheetList>
          {sessions.map((session) => (
            <li
              key={session.id}
              id={attendanceRowId(session.id)}
              className="focus:bg-tint flex items-center justify-between gap-3 px-4 py-3 outline-none first:rounded-t-2xl last:rounded-b-2xl sm:px-5"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {formatWeekday(session.date)}, {formatDayMonth(session.date)}
                </p>
                <p className="text-muted-foreground text-[0.9375rem]">{groupTitle(state, session.groupId)}</p>
              </div>
              <SessionMark session={session} child={child} />
            </li>
          ))}
        </SheetList>
      ) : (
        <SectionEmpty title="Ende nuk ka prezencë.">
          Shfaqet këtu pasi instruktori ta dorëzojë prezencën e seancës së parë.
        </SectionEmpty>
      )}
    </Section>
  );
}

/** The family sees a mark only after the instructor submitted the attendance. */
function SessionMark({ session, child }: { session: Session; child: Child }) {
  const phase = sessionPhase(session);
  // The mark goes last, so the marks form a column at the edge.
  const className = "max-w-1/2 shrink-0 flex-row-reverse text-right";

  if (phase === "cancelled") {
    return (
      <StatusMark tone="refused" icon={CalendarX2} className={className}>
        Seancë e anuluar
      </StatusMark>
    );
  }
  if (phase !== "submitted") {
    return (
      <StatusMark tone="closed" icon={Clock} className={className}>
        Prezencë e padorëzuar
      </StatusMark>
    );
  }
  return <AttendanceMarkLabel mark={session.marks[child.id] ?? null} gender={child.gender} className={className} />;
}
