"use client";

import { useRef } from "react";

import { cn } from "cn";
import { CalendarX2, Check, CheckCheck, Users } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { celebrate } from "@/components/qyteza/celebrate";
import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
import { GroupTitle } from "@/components/qyteza/group-title";
import { StatusMark } from "@/components/qyteza/status-mark";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { formatTime, formatTimeRange } from "@/data/qyteza/format";
import { countMarks, getGroup, getPlace, groupTitle, sessionChildren, sessionPhase } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Session } from "@/data/qyteza/types";

import { ChildRow } from "./child-row";
import { MarkCounters } from "./mark-counters";
import { MarkStrip } from "./mark-strip";
import { plural } from "./marks";
import { SubmitAttendance } from "./submit-attendance";

export const SESSION_TITLE_ID = "session-title";

export function SessionPanel({ session }: { session: Session }) {
  const state = useQyteza();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const children = sessionChildren(state, session);
  const counts = countMarks(state, session);
  const hasList = !session.cancelledReason && children.length > 0;
  const canMarkRemaining = children.some((child) => !session.marks[child.id] && !session.notices[child.id]);
  const phase = sessionPhase(session);
  const canSubmit = phase === "running" || phase === "ended";
  const undoToastId = `shenimi-${session.id}`;

  function markRemaining() {
    const ids = state.markRemainingPresent(session.id);
    if (ids.length === 0) return;
    // The button is disabled now, which would drop the keyboard focus.
    titleRef.current?.focus();
    const skipped = children.filter((child) => !session.marks[child.id] && session.notices[child.id]).length;

    toast.success(plural(ids.length, "fëmijë u shënua i pranishëm.", "fëmijë u shënuan të pranishëm."), {
      id: undoToastId,
      // The default corner would cover the submit button.
      position: "top-center",
      description:
        skipped > 0
          ? plural(
              skipped,
              "fëmijë me njoftim mungese mbeti pa shënuar.",
              "fëmijë me njoftim mungese mbetën pa shënuar.",
            )
          : undefined,
      action: { label: "Kthe mbrapsht", onClick: () => undoMarkRemaining(ids) },
      classNames: { actionButton: "h-11! px-3! text-sm!" },
    });
  }

  /** Keeps the marks the instructor changed by hand in the meantime. */
  function undoMarkRemaining(ids: string[]) {
    const current = useQyteza.getState().sessions.find((item) => item.id === session.id);
    state.clearMarks(
      session.id,
      ids.filter((id) => current?.marks[id] === "present"),
    );
  }

  function submit() {
    if (!state.submitSession(session.id)) {
      toast.error("Prezenca nuk u dorëzua. Provoni përsëri.", { position: "top-center" });
      return;
    }
    // Submitted marks change only by correction, so the undo must go.
    toast.dismiss(undoToastId);
    toast.success("Prezenca u dorëzua.", { position: "top-center" });
  }

  /** The head comes back into view, the symbol jumps and the wave goes through the group. */
  function finish() {
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.scrollIntoView({ block: "nearest" });
    celebrate(SESSION_TITLE_ID);
  }

  return (
    <section
      aria-labelledby={SESSION_TITLE_ID}
      {...courseProps(getGroup(state, session.groupId).courseId)}
      className="bg-card ring-border @container min-w-0 rounded-2xl text-base shadow-(--shadow-sheet) ring-1"
    >
      <header>
        <div className="course-ground flex min-h-36 items-end justify-between gap-3 overflow-hidden rounded-t-2xl px-4 @2xl:px-6">
          <div className="min-w-0 self-center py-5">
            <h2
              ref={titleRef}
              id={SESSION_TITLE_ID}
              tabIndex={-1}
              className="display scroll-mt-10 text-[1.75rem] text-balance outline-none @lg:text-4xl"
            >
              <GroupTitle text={groupTitle(state, session.groupId)} />
            </h2>
            <p className="mt-1.5 font-medium">
              {formatTimeRange(session.start, session.end)} · {getPlace(state, session.placeId).name}
            </p>
            {session.submittedAt && (
              <StatusMark tone="done" icon={Check} className="mt-1.5">
                Prezenca u dorëzua në orën {formatTime(session.submittedAt)}.
              </StatusMark>
            )}
          </div>
          <CourseFigure courseId={getGroup(state, session.groupId).courseId} className="@2xl:mr-4" />
        </div>
        {hasList && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 py-4 @2xl:px-6">
            <MarkStrip items={children} marks={session.marks} />
            {!session.submittedAt && (
              <Button
                variant="outline"
                data-play=""
                className={cn(actionLook.tinted, "h-12 @max-lg:w-full")}
                disabled={!canMarkRemaining}
                onClick={markRemaining}
              >
                <CheckCheck aria-hidden="true" data-icon="inline-start" className="icon-nudge" />
                Shëno të tjerët të pranishëm
              </Button>
            )}
          </div>
        )}
      </header>

      {hasList ? (
        <>
          <ul aria-label="Fëmijët e grupit" className="divide-y border-t">
            {children.map((child) => (
              <ChildRow key={child.id} child={child} session={session} />
            ))}
          </ul>
          <footer
            className={cn(
              "bg-card flex min-h-19 items-center justify-between gap-4 rounded-b-2xl border-t px-4 py-3 @2xl:px-6",
              canSubmit && "sticky bottom-0 z-10",
            )}
          >
            <MarkCounters counts={counts} />
            {phase === "upcoming" && (
              <p className="text-muted-foreground text-right">Prezenca dorëzohet pasi të fillojë seanca.</p>
            )}
            {canSubmit && <SubmitAttendance counts={counts} onSubmit={submit} onSubmitted={finish} />}
          </footer>
        </>
      ) : (
        <div className="border-t py-8">
          <EmptySession cancelledReason={session.cancelledReason} />
        </div>
      )}
    </section>
  );
}

function EmptySession({ cancelledReason }: { cancelledReason?: string }) {
  const Icon = cancelledReason ? CalendarX2 : Users;
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-lg">
          {cancelledReason ? "Seanca është anuluar." : "Ende nuk ka fëmijë në këtë grup."}
        </EmptyTitle>
        <EmptyDescription className="text-base">
          {cancelledReason
            ? `${cancelledReason} Për këtë seancë nuk shënohet prezencë.`
            : "Emrat shfaqen këtu pasi stafi i Qytezës të konfirmojë regjistrimin."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
