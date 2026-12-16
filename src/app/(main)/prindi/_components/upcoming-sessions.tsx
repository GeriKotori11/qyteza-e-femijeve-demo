"use client";

import { cn } from "cn";
import { CalendarX2, Clock, MessageSquareText } from "lucide-react";

import { CourseTile, courseProps } from "@/components/qyteza/course-symbol";
import { StatusMark } from "@/components/qyteza/status-mark";
import { DEMO_TODAY, formatDayMonth, formatTimeRange, formatWeekday } from "@/data/qyteza/format";
import {
  applicationsOf,
  getGroup,
  getPlace,
  groupTitle,
  isOpenApplication,
  sessionPhase,
  upcomingSessions,
} from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Child, Session } from "@/data/qyteza/types";

import { ReportAbsenceDialog } from "./report-absence-dialog";
import { Section, SectionEmpty, SheetList } from "./section";

const SHOWN = 3;

type UpcomingSessionsProps = { child: Child; onDone: () => void };

export function UpcomingSessions({ child, onDone }: UpcomingSessionsProps) {
  const state = useQyteza();
  const sessions = upcomingSessions(state, child.id).slice(0, SHOWN);
  const hasOpenApplication = applicationsOf(state, child.id).some(isOpenApplication);

  return (
    <Section title="Seancat e ardhshme">
      {sessions.length > 0 ? (
        <SheetList>
          {sessions.map((session) => (
            <SessionRow key={session.id} session={session} child={child} onDone={onDone} />
          ))}
        </SheetList>
      ) : (
        <SectionEmpty title="Ende nuk ka seanca.">
          {hasOpenApplication
            ? "Seancat shfaqen këtu pasi stafi i Qytezës të konfirmojë regjistrimin."
            : "Aplikoni për një kurs. Seancat shfaqen këtu pas regjistrimit."}
        </SectionEmpty>
      )}
    </Section>
  );
}

function SessionRow({ session, child, onDone }: { session: Session; child: Child; onDone: () => void }) {
  const state = useQyteza();
  const phase = sessionPhase(session);
  const notice = session.notices[child.id];
  const title = groupTitle(state, session.groupId);
  const { courseId } = getGroup(state, session.groupId);
  const day = session.date === DEMO_TODAY ? "Sot" : formatWeekday(session.date);
  const when = `${day}, ${formatDayMonth(session.date)}`;
  const time = formatTimeRange(session.start, session.end);

  return (
    <li
      {...courseProps(courseId)}
      data-play=""
      className={cn("flex items-start gap-3.5 px-4 py-4 sm:px-5", phase === "running" && "course-ground")}
    >
      <CourseTile courseId={courseId} className={cn(phase === "running" && "bg-card")} />
      <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-lg leading-6 font-semibold">{when}</p>
          <p className="font-medium">{time}</p>
          <p className="text-muted-foreground">
            {title} · {getPlace(state, session.placeId).name}
          </p>
          {phase === "running" && (
            <StatusMark tone="institution" icon={Clock} className="mt-2">
              Po zhvillohet tani
            </StatusMark>
          )}
          {phase === "cancelled" && (
            <StatusMark tone="refused" icon={CalendarX2} className="mt-2">
              Seancë e anuluar
              <span className="block font-normal wrap-break-word">{session.cancelledReason}</span>
            </StatusMark>
          )}
          {phase !== "cancelled" && notice && (
            <StatusMark tone="family" icon={MessageSquareText} className="mt-2">
              E njoftuat mungesën
              <span className="block font-normal wrap-break-word">{notice}</span>
            </StatusMark>
          )}
        </div>
        {phase === "upcoming" && !notice && (
          <ReportAbsenceDialog
            sessionId={session.id}
            childId={child.id}
            summary={`${child.name} · ${title} · ${when}, ${time}`}
            onDone={onDone}
          />
        )}
      </div>
    </li>
  );
}
