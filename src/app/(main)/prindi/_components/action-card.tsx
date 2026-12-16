"use client";

import type { ReactNode } from "react";

import { cn } from "cn";
import { Clock } from "lucide-react";

import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
import { GroupTitle } from "@/components/qyteza/group-title";
import { Card } from "@/components/ui/card";
import { getGroup, groupTitle } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";

export const actionCardId = (applicationId: string) => `veprimi-${applicationId}`;

function kindOf({ status }: Application): string {
  if (status === "offered") return "Ofertë";
  return status === "needs_info" ? "Plotësim" : "Pagesa";
}

type ActionCardProps = {
  application: Application;
  /** The first one is the moment of the page: large, with its course standing in it. */
  isFirst: boolean;
  /** The family has just accepted the offer: the sun of the opening screen comes up behind the course and stays. */
  isAccepted: boolean;
  children: ReactNode;
};

/** One card per application, from the offer to the payment. The head stays while what is asked for changes under it. */
export function ActionCard({ application, isFirst, isAccepted, children }: ActionCardProps) {
  const state = useQyteza();
  const { courseId } = getGroup(state, application.groupId);

  return (
    <Card
      id={actionCardId(application.id)}
      data-status={application.status}
      {...courseProps(courseId)}
      className="ring-border focus:ring-main-ink scroll-my-4 gap-0 rounded-2xl py-0 text-base shadow-(--shadow-sheet) outline-none focus:ring-2"
    >
      <header
        className={cn(
          "course-ground relative flex items-end justify-between gap-3 overflow-hidden pl-5 sm:pl-7",
          isFirst ? "min-h-36 pr-5 sm:pr-8" : "min-h-21 pr-6 sm:pr-10",
        )}
      >
        {/* It stays clear of the title, whose light ink would sink in it at night. */}
        {isAccepted ? (
          <span
            aria-hidden="true"
            className="ease-rise absolute -right-10 -bottom-10 size-44 rounded-full bg-(--sun) transition-[translate] duration-700 sm:-bottom-16 sm:size-52 motion-safe:starting:translate-y-full"
          />
        ) : null}
        <h3
          className={cn(
            "display relative min-w-0 text-balance",
            isFirst
              ? "max-w-72 pt-6 pb-5 text-[1.75rem] sm:text-3xl"
              : "max-w-60 self-center py-4 text-xl sm:max-w-none",
          )}
        >
          {kindOf(application)}: <GroupTitle text={groupTitle(state, application.groupId)} />
        </h3>
        <CourseFigure courseId={courseId} className={cn("relative", !isFirst && "h-18 w-13")} />
      </header>
      <div key={application.status} className="flex flex-col gap-4 p-5 sm:px-7 sm:pb-6">
        {children}
      </div>
    </Card>
  );
}

/** The date the answer is due, right above the button that gives it. */
export function Deadline({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="bg-tint flex items-center gap-3 rounded-lg px-3.5 py-2.5">
      <Clock aria-hidden="true" className="text-main-ink size-5 shrink-0" strokeWidth={2.25} />
      <span className="flex flex-col text-[0.9375rem] leading-5">
        {label}
        <span className="text-base leading-5.5 font-semibold">{children}</span>
      </span>
    </p>
  );
}
