"use client";

import { useRef } from "react";

import { cn } from "cn";

import { ApplicationStatusBadge } from "@/components/qyteza/application-status-badge";
import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
import { formatMoment } from "@/components/qyteza/moment";
import { PlaceMark, PlaceStrip } from "@/components/qyteza/place-strip";
import { ScheduleText } from "@/components/qyteza/schedule-text";
import { formatAge } from "@/data/qyteza/format";
import {
  activeOffers,
  canOfferPlace,
  childAge,
  freePlaces,
  getChild,
  getGuardian,
  groupsWithQueue,
  groupTitle,
  waitingQueue,
} from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Application, Group } from "@/data/qyteza/types";
import { useCloseGap } from "@/hooks/use-close-gap";

import { OfferPlace } from "./offer-place";
import { placeCounts } from "./queues";

type WaitingListProps = {
  /** Applications that match the search. Positions always count the whole queue. */
  visible: Application[];
  /** Changes with the search, the course and the filters, when the rows must answer at once. */
  filterKey: string;
  onOpen: (applicationId: string) => void;
};

/** One block per group: whose queue it is, then its places beside the families in order. */
export function WaitingList({ visible, filterKey, onOpen }: WaitingListProps) {
  const state = useQyteza();
  const groups = groupsWithQueue(state).filter((group) => visible.some(({ groupId }) => groupId === group.id));
  // Where a place can be offered now comes first.
  const ordered = [
    ...groups.filter((group) => canOfferPlace(state, group.id)),
    ...groups.filter((group) => !canOfferPlace(state, group.id)),
  ];

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted-foreground">
        Radha renditet sipas kohës së dorëzimit. Në rast barazimi vendos numri i aplikimit.
      </p>
      {ordered.map((group) => (
        <GroupQueue key={group.id} group={group} visible={visible} filterKey={filterKey} onOpen={onOpen} />
      ))}
    </div>
  );
}

function GroupQueue({ group, visible, filterKey, onOpen }: WaitingListProps & { group: Group }) {
  const state = useQyteza();
  // Families with an open offer are no longer waiting, so they have no number.
  const entries = [
    ...activeOffers(state, group.id).map((application) => ({ application, position: null })),
    ...waitingQueue(state, group.id).map((application, index) => ({ application, position: index + 1 })),
  ].filter(({ application }) => visible.some(({ id }) => id === application.id));
  const headingId = `radha-${group.id}`;
  const canOffer = canOfferPlace(state, group.id);
  const listRef = useRef<HTMLOListElement>(null);
  useCloseGap(listRef, filterKey);

  return (
    <section
      aria-labelledby={headingId}
      {...courseProps(group.courseId)}
      className="bg-card ring-border overflow-hidden rounded-2xl shadow-(--shadow-sheet) ring-1"
    >
      <header className="course-ground flex h-34 items-center justify-between gap-4 overflow-hidden px-5 sm:px-7">
        <div className="min-w-0">
          <h2
            id={headingId}
            tabIndex={-1}
            className="display rounded-sm text-[1.75rem] text-balance outline-none sm:text-(length:--record-title-size)"
          >
            {groupTitle(state, group.id)}
          </h2>
          <p className="text-muted-foreground mt-1 text-base">
            <ScheduleText text={group.scheduleText} />
          </p>
        </div>
        <CourseFigure courseId={group.courseId} className="self-end" />
      </header>

      <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="flex flex-col gap-5 p-5 sm:p-7">
          <PlaceStrip size="lg" {...placeCounts(state, group.id)} />
          {canOffer ? (
            <OfferPlace groupId={group.id} returnFocusTo={headingId} />
          ) : (
            <p className="text-base font-medium">
              {freePlaces(state, group.id) === 0 ? "Nuk ka vend të lirë." : "Askush tjetër nuk është në radhë."}
            </p>
          )}
        </div>

        <ol
          ref={listRef}
          aria-labelledby={headingId}
          className="@container flex flex-col gap-1 border-t p-2 sm:p-4 lg:border-t-0 lg:border-l"
        >
          {entries.map(({ application, position }) => (
            <li key={application.id} data-row={application.id}>
              <QueueRow
                application={application}
                position={position}
                isNext={canOffer && position === 1}
                onOpen={onOpen}
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The family that gets the place next stands on the tint of the course, taller and with a large number. */
function QueueRow({
  application,
  position,
  isNext,
  onOpen,
}: {
  application: Application;
  position: number | null;
  isNext: boolean;
  onOpen: (applicationId: string) => void;
}) {
  const state = useQyteza();
  const child = getChild(state, application.childId);

  return (
    <button
      type="button"
      data-application={application.id}
      onClick={() => onOpen(application.id)}
      className={cn(
        "focus-visible:ring-ring grid w-full cursor-pointer grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-xl px-3 py-2 text-left text-[0.9375rem] transition-colors duration-200 ease-out outline-none focus-visible:ring-2 @xl:grid-cols-[3rem_minmax(0,1.5fr)_minmax(0,1fr)_8rem]",
        isNext ? "course-ground min-h-24" : "active:bg-tint pointer-fine:hover:bg-tint min-h-17",
      )}
    >
      <span className={cn("display text-center", isNext ? "text-main-ink text-6xl" : "text-muted-foreground text-2xl")}>
        {position ?? (
          <span className="grid place-items-center">
            <PlaceMark place="held" size="lg" />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
        <span className={cn("font-semibold", isNext ? "text-[1.375rem] leading-7" : "text-[1.0625rem] leading-6")}>
          {child.name}
        </span>
        <span className="text-muted-foreground whitespace-nowrap">{formatAge(childAge(child))}</span>
        {position === null ? (
          <span className="mt-1 flex w-full flex-wrap gap-x-3 gap-y-1">
            <ApplicationStatusBadge status={application.status} />
            {application.offerDeadline ? (
              <span className="text-muted-foreground">Afati: {formatMoment(application.offerDeadline)}</span>
            ) : null}
          </span>
        ) : null}
      </span>
      <span className="text-muted-foreground hidden truncate @xl:block">
        <span className="sr-only">Prindi: </span>
        {getGuardian(state, child.guardianId).name}
      </span>
      <span className="flex flex-col items-end">
        <span className="font-medium">{formatMoment(application.submittedAt)}</span>
        <span className="text-muted-foreground">{application.id}</span>
      </span>
    </button>
  );
}
