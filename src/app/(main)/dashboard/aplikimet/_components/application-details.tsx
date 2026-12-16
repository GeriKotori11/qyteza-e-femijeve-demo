"use client";

import type { ElementType, ReactNode } from "react";

import { cn } from "cn";

import { ApplicationStatusBadge } from "@/components/qyteza/application-status-badge";
import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
import { Fact, Facts } from "@/components/qyteza/facts";
import { ScheduleText } from "@/components/qyteza/schedule-text";
import { formatAge, formatDate, formatDateTime, formatMoney, formatTime } from "@/data/qyteza/format";
import { childAge } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";

import { NextStep } from "./next-step";
import { applicationRow } from "./queues";

type ApplicationDetailsProps = {
  application: Application;
  /** The sheet passes its own title, which names the dialog. */
  Title?: ElementType<{ id?: string; className?: string; tabIndex?: number; children: ReactNode }>;
  /** Beside the list: the title takes the focus when the record is opened from the keyboard. */
  titleId?: string;
  /** The close button of the sheet. */
  action?: ReactNode;
};

/** Who, what happens next, the facts, the past. The same beside the list and over it. */
export function ApplicationDetails({ application, Title = "h2", titleId, action }: ApplicationDetailsProps) {
  const state = useQyteza();
  const { child, guardian, group, course, title } = applicationRow(state, application);

  return (
    <div {...courseProps(course.id)} className="flex flex-col text-[0.9375rem]">
      <header
        data-slot="application-header"
        className={cn(
          "course-ground relative flex min-h-34 items-start justify-between gap-3 overflow-hidden px-5 py-5 sm:px-7 sm:py-5.5",
          titleId && "bg-[color-mix(in_oklch,var(--course-ground)_55%,var(--card))]",
        )}
      >
        {/* Beside the list the colour runs in from the row that was chosen. The text is there at once. */}
        {titleId ? (
          <span
            aria-hidden="true"
            className="bg-course-ground absolute inset-0 origin-left transition-transform duration-240 ease-out motion-safe:starting:scale-x-0"
          />
        ) : null}
        <div className="relative min-w-0 flex-1">
          <Title
            id={titleId}
            tabIndex={titleId ? -1 : undefined}
            className="display text-foreground focus-visible:ring-ring w-fit rounded-sm text-[1.75rem] text-balance outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:text-(length:--record-title-size)"
          >
            {child.name}
          </Title>
          <p className="text-muted-foreground mt-0.5 text-base leading-5.5">
            <span className="whitespace-nowrap">{formatAge(childAge(child))} ·</span>{" "}
            <span className="whitespace-nowrap">Aplikimi {application.id}</span>
          </p>
          <ApplicationStatusBadge status={application.status} className="mt-2 max-w-72" />
        </div>
        <div
          className={cn(
            "relative -my-5 flex h-34 self-end sm:-my-5.5",
            titleId && "ease-settle transition-[translate] duration-300 motion-safe:starting:translate-y-8",
          )}
        >
          <CourseFigure courseId={course.id} className={cn(!titleId && "mr-8 h-27 w-20 self-end")} />
        </div>
        {action ? <div className="absolute top-3 right-3">{action}</div> : null}
      </header>

      <NextStep key={application.id} application={application} />

      <Facts className="border-t p-5 sm:px-7">
        <Fact label="Kursi dhe grupi">{title}</Fact>
        <Fact label="Tarifa">{formatMoney(group.fee)}</Fact>
        <Fact label="Orari">
          <ScheduleText text={group.scheduleText} />
        </Fact>
        <Fact label="Dorëzuar më">{formatDateTime(application.submittedAt)}</Fact>
        <Fact label="Prindi">{guardian.name}</Fact>
        <Fact label="Telefoni">{guardian.phone}</Fact>
        {application.payment ? <Fact label="Referenca">{application.payment.reference}</Fact> : null}
        {application.infoRequest ? <Fact label="Plotësimi i kërkuar">{application.infoRequest}</Fact> : null}
        {application.infoAnswer ? <Fact label="Përgjigjja">{application.infoAnswer}</Fact> : null}
      </Facts>

      <section aria-labelledby="historiku" className="@container border-t p-5 sm:px-7">
        <h3 id="historiku" className="pb-2 text-lg leading-6 font-semibold">
          Historiku
        </h3>
        <ol className="flex flex-col gap-2">
          {application.history
            .map((event, index) => ({ ...event, index }))
            .reverse()
            .map((event) => (
              <li key={event.index} className="grid gap-x-6 @md:grid-cols-[12rem_minmax(0,1fr)]">
                <p className="text-muted-foreground order-last @md:order-first">
                  {formatDate(event.at)}, ora {formatTime(event.at)}
                </p>
                <p className="min-w-0 break-words">
                  <span className="font-semibold">{event.text}</span>{" "}
                  <span className="text-muted-foreground">{event.by}</span>
                </p>
              </li>
            ))}
        </ol>
      </section>
    </div>
  );
}
