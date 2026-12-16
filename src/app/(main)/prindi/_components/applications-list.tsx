"use client";

import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { ApplicationStatusBadge } from "@/components/qyteza/application-status-badge";
import { CourseTile } from "@/components/qyteza/course-symbol";
import { Fact, Facts } from "@/components/qyteza/facts";
import { ScheduleText } from "@/components/qyteza/schedule-text";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formatDateTime, formatMoney } from "@/data/qyteza/format";
import { applicationsOf, getGroup, groupTitle, isActionAllowed } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Application, ApplicationStatus } from "@/data/qyteza/types";

import { ConfirmDialog } from "./confirm-dialog";
import { statusSentence } from "./family";
import { Section, SectionEmpty, SheetList } from "./section";

export const applicationRowId = (applicationId: string): string => `aplikimi-${applicationId}`;

type ApplicationsListProps = { childId: string; onDone: () => void };

export function ApplicationsList({ childId, onDone }: ApplicationsListProps) {
  const state = useQyteza();
  const applications = applicationsOf(state, childId);

  return (
    <Section title="Aplikimet">
      {applications.length > 0 ? (
        <SheetList>
          {applications.map((application) => (
            <ApplicationRow key={application.id} application={application} onDone={onDone} />
          ))}
        </SheetList>
      ) : (
        <SectionEmpty title="Ende nuk ka aplikime.">Aplikoni për një kurs me butonin në fund të faqes.</SectionEmpty>
      )}
    </Section>
  );
}

function cancelConsequence(status: ApplicationStatus): string {
  if (status === "waiting_list") return "Fëmija humbet radhën në listën e pritjes.";
  if (status === "awaiting_payment") return "Aplikimi mbyllet dhe vendi lirohet.";
  return "Aplikimi mbyllet.";
}

function ApplicationRow({ application, onDone }: { application: Application; onDone: () => void }) {
  const state = useQyteza();
  const group = getGroup(state, application.groupId);
  const title = groupTitle(state, group.id);

  function cancel() {
    if (!state.cancelApplication(application.id)) {
      toast.error("Aplikimi nuk u anulua. Provoni përsëri.");
      return;
    }
    toast.success("Aplikimi u anulua.");
    onDone();
  }

  return (
    <Collapsible asChild>
      <li
        id={applicationRowId(application.id)}
        className="focus:bg-tint outline-none first:rounded-t-2xl last:rounded-b-2xl"
      >
        <CollapsibleTrigger
          data-play=""
          className="group/row focus-visible:ring-ring active:bg-tint pointer-fine:hover:bg-tint flex w-full cursor-pointer items-start gap-3.5 px-4 py-4 text-left transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-inset sm:px-5"
        >
          <CourseTile courseId={group.courseId} />
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="text-lg leading-6 font-semibold">{title}</span>
            <ApplicationStatusBadge status={application.status} />
            <span className="text-muted-foreground max-w-full leading-5.5 wrap-break-word">
              {statusSentence(application)}
            </span>
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className="text-main-ink mt-0.5 size-5 shrink-0 transition-transform duration-200 ease-out group-data-[state=open]/row:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="flex flex-col gap-5 px-4 pt-2 pb-5 sm:px-5">
          <Facts>
            <Fact label="Orari" isWide>
              <ScheduleText text={group.scheduleText} />
            </Fact>
            <Fact label="Numri i aplikimit">{application.id}</Fact>
            <Fact label="Tarifa">{formatMoney(group.fee)}</Fact>
          </Facts>
          <div className="flex flex-col gap-2">
            <h3 className="text-lg leading-6 font-semibold">Historiku</h3>
            <History application={application} />
          </div>
          {isActionAllowed("cancelApplication", application.status) && (
            <ConfirmDialog
              trigger={
                <Button className={cn(actionLook.quiet, "-ml-3 self-start")} variant="ghost">
                  Anulo aplikimin
                </Button>
              }
              title="Doni ta anuloni aplikimin?"
              description={`${title}. ${cancelConsequence(application.status)}`}
              action="Anulo aplikimin"
              keep="Mbaje aplikimin"
              onConfirm={cancel}
            />
          )}
        </CollapsibleContent>
      </li>
    </Collapsible>
  );
}

/** Newest first. Events are only ever appended, so the distance from the start is a stable key. */
function History({ application }: { application: Application }) {
  const events = application.history.map((event, position) => ({ ...event, position })).reverse();

  return (
    <ol className="flex flex-col gap-3">
      {events.map((event) => (
        <li key={event.position} className="flex flex-col gap-0.5">
          <span className="font-medium wrap-break-word">{event.text}</span>
          <span className="text-muted-foreground">
            {formatDateTime(event.at)} · {event.by}
          </span>
        </li>
      ))}
    </ol>
  );
}
