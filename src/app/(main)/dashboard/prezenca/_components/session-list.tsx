"use client";

import { cn } from "cn";
import { CalendarX2, Check, Clock, PenLine, Users } from "lucide-react";

import { courseProps } from "@/components/qyteza/course-symbol";
import { StatusMark } from "@/components/qyteza/status-mark";
import { formatTimeRange } from "@/data/qyteza/format";
import { countMarks, getGroup, getPlace, groupTitle, sessionPhase } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Session } from "@/data/qyteza/types";

type SessionListProps = {
  sessions: Session[];
  selectedId: string;
  onSelect: (sessionId: string) => void;
};

/** The whole day at once, so nothing has to be scrolled into view: a grid over the panel, a column beside it. */
export function SessionList({ sessions, selectedId, onSelect }: SessionListProps) {
  const state = useQyteza();

  return (
    <nav
      aria-label="Seancat e ditës"
      className="@container xl:sticky xl:top-[calc(var(--top-bar-height)+--spacing(5))]"
    >
      <ul className="grid grid-cols-2 gap-2 xl:grid-cols-1 @2xl:grid-cols-4">
        {sessions.map((session) => {
          const isSelected = session.id === selectedId;
          return (
            <li key={session.id}>
              <button
                type="button"
                aria-current={isSelected}
                onClick={() => onSelect(session.id)}
                {...courseProps(getGroup(state, session.groupId).courseId)}
                className={cn(
                  "focus-visible:ring-ring focus-visible:ring-offset-background flex size-full min-h-21 cursor-pointer flex-col items-start gap-1 rounded-2xl px-2.5 py-3 text-left text-[0.9375rem] leading-5 inset-ring-1 transition-[scale,background-color] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:active:scale-100 @2xl:px-4",
                  isSelected
                    ? "course-ground inset-ring-main-ink inset-ring-2"
                    : "bg-card inset-ring-border pointer-fine:hover:bg-tint",
                )}
              >
                <span className="text-lg leading-6 font-bold">{formatTimeRange(session.start, session.end)}</span>
                <span className="font-medium">{groupTitle(state, session.groupId)}</span>
                {/* On a phone the head of the open session says it, and the list stays short. */}
                <span className="text-muted-foreground @max-md:sr-only">{getPlace(state, session.placeId).name}</span>
                <SessionState session={session} />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The pen only while the attendance is waiting for the instructor. */
function SessionState({ session }: { session: Session }) {
  const state = useQyteza();
  const { total, unmarked } = countMarks(state, session);
  const phase = sessionPhase(session);
  const className = "mt-auto pt-1 text-sm leading-5 @max-md:gap-1.5 @max-md:text-[0.8125rem]";

  if (phase === "cancelled") {
    return (
      <StatusMark tone="refused" icon={CalendarX2} className={className}>
        Seancë e anuluar
      </StatusMark>
    );
  }
  if (phase === "submitted") {
    return (
      <StatusMark tone="done" icon={Check} className={className}>
        Prezenca u dorëzua
      </StatusMark>
    );
  }
  if (total === 0) {
    return (
      <StatusMark tone="closed" icon={Users} className={className}>
        Nuk ka fëmijë
      </StatusMark>
    );
  }
  return (
    <StatusMark
      tone={phase === "upcoming" ? "closed" : "institution"}
      icon={phase === "upcoming" ? Clock : PenLine}
      className={className}
    >
      {total - unmarked} nga {total} të shënuar
    </StatusMark>
  );
}
