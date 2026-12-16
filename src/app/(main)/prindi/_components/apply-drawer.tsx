"use client";

import { type FormEvent, useId, useState } from "react";

import { cn } from "cn";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { CourseTile } from "@/components/qyteza/course-symbol";
import { dialogLook } from "@/components/qyteza/dialog-look";
import { ScheduleText } from "@/components/qyteza/schedule-text";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldContent, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatAge, formatMoney } from "@/data/qyteza/format";
import {
  approvalStep,
  childAge,
  freePlaces,
  getPlace,
  groupsForChild,
  groupTitle,
  isEnrolled,
  openApplicationFor,
} from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import { APPLICATION_STATUS_LABELS, type Child, type Group, type QytezaData } from "@/data/qyteza/types";

/** Why the child cannot apply to the group, or null. */
function blockedText(state: QytezaData, childId: string, groupId: string): string | null {
  if (isEnrolled(state, childId, groupId)) return "Fëmija është në këtë grup.";
  const application = openApplicationFor(state, childId, groupId);
  return application ? `Keni aplikuar. Gjendja: ${APPLICATION_STATUS_LABELS[application.status]}.` : null;
}

function placesText(state: QytezaData, groupId: string): string {
  const free = freePlaces(state, groupId);
  if (free === 0) return "Grupi është i plotë. Aplikimi hyn në listën e pritjes.";
  // A free place goes to the queue first, so the number alone would promise too much.
  if (approvalStep(state, groupId) === "waiting_list") return "Grupi ka radhë. Aplikimi hyn në listën e pritjes.";
  return free === 1 ? "1 vend i lirë" : `${free} vende të lira`;
}

export function ApplyDrawer({ child }: { child: Child }) {
  const state = useQyteza();
  const formId = useId();
  const errorId = useId();
  const [open, setOpen] = useState(false);
  const [groupId, setGroupId] = useState("");
  const [checked, setChecked] = useState(false);
  const groups = groupsForChild(state, child);
  const canApply = groups.some((group) => blockedText(state, child.id, group.id) === null);
  const error = checked && !groupId ? "Zgjidhni një grup." : undefined;

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) {
      setGroupId("");
      setChecked(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (!groupId) return;
    const application = state.apply(child.id, groupId);
    if (!application) {
      toast.error("Aplikimi nuk u dorëzua. Provoni përsëri.");
      return;
    }
    setOpen(false);
    toast.success(`Aplikimi u dorëzua. Numri: ${application.id}.`);
  }

  return (
    <Drawer open={open} onOpenChange={changeOpen}>
      <DrawerTrigger asChild>
        <Button data-play="" className={cn(actionLook.tinted, "h-12.5 w-full")} variant="outline">
          <Plus data-icon="inline-start" className="icon-nudge" />
          Apliko për një kurs
        </Button>
      </DrawerTrigger>
      <DrawerContent className="bg-card mx-auto max-w-lg rounded-t-2xl! text-base data-[vaul-drawer-direction=bottom]:max-h-[88vh]">
        <DrawerHeader className="gap-1 px-5 text-left!">
          <DrawerTitle className={dialogLook.title}>Apliko për një kurs</DrawerTitle>
          <DrawerDescription className={dialogLook.description}>
            Grupet për moshën e fëmijës: {child.name}, {formatAge(childAge(child))}
          </DrawerDescription>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-5">
          {groups.length > 0 ? (
            <form id={formId} onSubmit={submit}>
              <RadioGroup
                aria-label="Grupi"
                aria-invalid={error !== undefined}
                aria-describedby={error ? errorId : undefined}
                value={groupId}
                onValueChange={setGroupId}
              >
                {groups.map((group) => (
                  <GroupOption key={group.id} group={group} childId={child.id} />
                ))}
              </RadioGroup>
            </form>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>Ende nuk ka grupe për këtë moshë.</EmptyTitle>
                <EmptyDescription>Pyesni stafin e Qytezës për kurset e tjera.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
        <DrawerFooter className="border-t px-5">
          {error && <FieldError id={errorId}>{error}</FieldError>}
          {canApply && (
            <Button className={cn(actionLook.solid, "h-12.5")} type="submit" form={formId}>
              Dorëzo aplikimin
            </Button>
          )}
          <DrawerClose asChild>
            <Button className={actionLook.quiet} variant="ghost">
              Mbyll
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function GroupOption({ group, childId }: { group: Group; childId: string }) {
  const state = useQyteza();
  const id = useId();
  const blocked = blockedText(state, childId, group.id);

  return (
    <FieldLabel
      htmlFor={id}
      data-play={blocked ? undefined : ""}
      className="has-data-checked:border-main-ink! has-data-checked:bg-tint! has-[>[data-slot=field]]:rounded-xl *:data-[slot=field]:p-3.5"
    >
      <Field orientation="horizontal" data-disabled={blocked !== null || undefined} className="items-start gap-3.5">
        <CourseTile courseId={group.courseId} />
        <FieldContent className="gap-0.5 text-base font-normal">
          <FieldTitle className="text-lg leading-6 font-semibold group-data-[disabled=true]/field:opacity-100">
            {groupTitle(state, group.id)}
          </FieldTitle>
          <span className="text-muted-foreground">
            <ScheduleText text={group.scheduleText} /> · {getPlace(state, group.placeId).name}
          </span>
          <span className={cn(blocked ? "text-muted-foreground" : "font-medium")}>{formatMoney(group.fee)}</span>
          <span className="mt-1 font-medium">{blocked ?? placesText(state, group.id)}</span>
        </FieldContent>
        <RadioGroupItem id={id} value={group.id} disabled={blocked !== null} className="border-input mt-1 size-5" />
      </Field>
    </FieldLabel>
  );
}
