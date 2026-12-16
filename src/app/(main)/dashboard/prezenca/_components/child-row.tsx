"use client";

import { cn } from "cn";
import { ArrowRight, MessageSquareText } from "lucide-react";

import { AttendanceMarkLabel } from "@/components/qyteza/attendance-mark";
import { PersonAvatar } from "@/components/qyteza/person-avatar";
import { StatusMark } from "@/components/qyteza/status-mark";
import { formatTime } from "@/data/qyteza/format";
import { useQyteza } from "@/data/qyteza/store";
import { type Child, markLabel, type Session } from "@/data/qyteza/types";

import { CorrectionDialog } from "./correction-dialog";
import { MarkToggle } from "./mark-toggle";

export const childRowId = (childId: string): string => `femija-${childId}`;

/** Name and marks share a line on the tablet. What the family or a correction adds runs under both. */
export function ChildRow({ child, session }: { child: Child; session: Session }) {
  const setMark = useQyteza((state) => state.setMark);
  const mark = session.marks[child.id] ?? null;
  const notice = session.notices[child.id];
  const corrections = session.corrections.filter((correction) => correction.childId === child.id);
  const hasNotes = notice !== undefined || corrections.length > 0;

  return (
    <li
      id={childRowId(child.id)}
      className={cn(
        // The focus comes from a notification: this is the child it is about.
        "focus:bg-tint outline-none",
        "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 px-4 py-3.5 @lg:grid-cols-[auto_minmax(0,1fr)_auto] @2xl:px-6",
        session.submittedAt ? "gap-y-1" : "gap-y-3",
      )}
    >
      <PersonAvatar name={child.name} />
      <p className="text-lg leading-6 font-semibold">{child.name}</p>

      {session.submittedAt ? (
        <div className="flex items-center justify-between gap-2 @max-lg:col-start-2 @lg:justify-end">
          <AttendanceMarkLabel mark={mark} gender={child.gender} />
          <CorrectionDialog child={child} session={session} />
        </div>
      ) : (
        <MarkToggle
          value={mark}
          onChange={(next) => setMark(session.id, child.id, next)}
          gender={child.gender}
          aria-label={`Prezenca: ${child.name}`}
          className="@max-lg:col-span-2 @lg:w-81 @2xl:w-112"
        />
      )}

      {hasNotes ? (
        <div className="flex flex-col gap-1 text-[0.9375rem] @max-lg:col-span-full @lg:col-start-2 @lg:-col-end-1 @lg:pb-1">
          {notice !== undefined && (
            <StatusMark tone="family" icon={MessageSquareText} className="font-normal">
              Familja ka njoftuar mungesën: {notice}
            </StatusMark>
          )}
          {corrections.map((correction, index) => (
            <p
              // Corrections are only ever added at the end, so the index is stable.
              // biome-ignore lint/suspicious/noArrayIndexKey: two corrections can be equal in every field
              key={index}
              className="text-muted-foreground"
            >
              Korrigjuar në orën {formatTime(correction.at)}: {markLabel(correction.from, child.gender)}{" "}
              <ArrowRight aria-hidden="true" className="inline size-3.5" />
              <span className="sr-only">u bë</span> {markLabel(correction.to, child.gender)}. Arsyeja:{" "}
              {correction.reason}
            </p>
          ))}
        </div>
      ) : null}
    </li>
  );
}
