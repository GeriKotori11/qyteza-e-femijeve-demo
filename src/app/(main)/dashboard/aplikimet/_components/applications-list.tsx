"use client";

import { useId, useRef } from "react";

import { cn } from "cn";

import { ApplicationStatusBadge } from "@/components/qyteza/application-status-badge";
import { CourseTile, courseProps } from "@/components/qyteza/course-symbol";
import { formatMoment } from "@/components/qyteza/moment";
import { formatAge } from "@/data/qyteza/format";
import { childAge } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";
import { useCloseGap } from "@/hooks/use-close-gap";
import { moveFocus } from "@/lib/move-focus";

import { applicationRow, type Section } from "./queues";

export function ApplicationsList({
  sections,
  selectedId,
  showGuardian,
  filterKey,
  onOpen,
}: {
  sections: Section[];
  /** The row whose details stand beside the list. */
  selectedId?: string;
  /** While searching, because the search also matches the parent. */
  showGuardian: boolean;
  /** Changes with the search, the course and the filters, when the rows must answer at once. */
  filterKey: string;
  onOpen: (applicationId: string, isFromKeyboard: boolean) => void;
}) {
  const headingId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  useCloseGap(listRef, filterKey);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys only add to the buttons inside
    <div
      ref={listRef}
      className="@container -mx-3 flex min-w-0 flex-col gap-6"
      onKeyDown={(event) => moveFocus(event, "[data-application]")}
    >
      {sections.map(({ label, applications }) => (
        <section key={label ?? "all"} aria-labelledby={label ? `${headingId}-${label}` : undefined}>
          {label ? (
            <h2
              id={`${headingId}-${label}`}
              data-row={`heading-${label}`}
              className="px-3 pb-2 text-[1.0625rem] leading-5 font-semibold"
            >
              {label}
              <span className="text-muted-foreground ml-2 font-normal">{applications.length}</span>
            </h2>
          ) : null}
          <ul className="flex flex-col gap-1">
            {applications.map((application) => (
              <li key={application.id} data-row={application.id}>
                <Row
                  application={application}
                  isSelected={application.id === selectedId}
                  showGuardian={showGuardian}
                  onOpen={onOpen}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Two lines in a narrow list. In a wide one the same pieces spread over three columns: child and group, parent and time,
 * state. The inner groups dissolve with `contents`.
 */
function Row({
  application,
  isSelected,
  showGuardian,
  onOpen,
}: {
  application: Application;
  isSelected: boolean;
  showGuardian: boolean;
  onOpen: (applicationId: string, isFromKeyboard: boolean) => void;
}) {
  const state = useQyteza();
  const { child, guardian, course, title } = applicationRow(state, application);

  return (
    <button
      type="button"
      data-application={application.id}
      data-play=""
      {...courseProps(course.id)}
      aria-current={isSelected ? "true" : undefined}
      // A click made by Enter or Space has no mouse detail.
      onClick={(event) => onOpen(application.id, event.detail === 0)}
      className={cn(
        "grid min-h-17 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 rounded-xl py-1.5 pr-3.5 pl-3 text-left text-[0.9375rem] transition-colors duration-150 ease-out outline-none",
        "@2xl:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)] @2xl:gap-x-6",
        "focus-visible:ring-ring focus-visible:ring-2",
        isSelected ? "course-ground" : "active:bg-tint pointer-fine:hover:bg-tint",
      )}
    >
      <CourseTile courseId={course.id} className={cn("@2xl:row-span-2", isSelected && "bg-card")} />
      <span className="flex min-w-0 flex-col gap-0.5 @2xl:contents">
        <span className="flex items-baseline justify-between gap-3 @2xl:contents">
          <span className="min-w-0 truncate @2xl:col-start-2 @2xl:row-start-1">
            <span className="text-[1.0625rem] leading-6 font-semibold">{child.name}</span>{" "}
            <span className="text-muted-foreground ml-1">{formatAge(childAge(child))}</span>
          </span>
          <span className="text-muted-foreground shrink-0 @2xl:col-start-3 @2xl:row-start-2">
            {formatMoment(application.submittedAt)}
          </span>
        </span>
        <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 @2xl:contents">
          <span className="text-muted-foreground @2xl:col-start-2 @2xl:row-start-2">{title}</span>
          <ApplicationStatusBadge
            status={application.status}
            className="ml-auto @2xl:col-start-4 @2xl:row-span-2 @2xl:row-start-1 @2xl:ml-0 @2xl:self-center"
          />
        </span>
        <span
          className={cn(
            "text-muted-foreground truncate text-sm @2xl:col-start-3 @2xl:row-start-1 @2xl:block",
            !showGuardian && "hidden",
          )}
        >
          <span className="@2xl:sr-only">Prindi: </span>
          {guardian.name}
        </span>
      </span>
    </button>
  );
}
