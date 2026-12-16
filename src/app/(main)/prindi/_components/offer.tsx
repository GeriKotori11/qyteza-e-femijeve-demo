"use client";

import { cn } from "cn";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { Fact, Facts } from "@/components/qyteza/facts";
import { ScheduleText } from "@/components/qyteza/schedule-text";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatMoney } from "@/data/qyteza/format";
import { getGroup, getPlace, groupTitle } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";

import { Deadline } from "./action-card";
import { ConfirmDialog } from "./confirm-dialog";

type OfferProps = { application: Application; isFirst: boolean; onDone: () => void; onAccepted: () => void };

export function Offer({ application, isFirst, onDone, onAccepted }: OfferProps) {
  const state = useQyteza();
  const group = getGroup(state, application.groupId);
  const title = groupTitle(state, group.id);

  function accept() {
    if (!state.acceptOffer(application.id)) {
      toast.error("Oferta nuk u pranua. Provoni përsëri.");
      return;
    }
    toast.success("E pranuat ofertën. Tani mund të paguani.");
    onAccepted();
  }

  function refuse() {
    if (!state.refuseOffer(application.id)) {
      toast.error("Oferta nuk u refuzua. Provoni përsëri.");
      return;
    }
    toast.success("E refuzuat ofertën.");
    onDone();
  }

  return (
    <>
      <p>Ka një vend të lirë për fëmijën tuaj.</p>
      <Facts>
        <Fact label="Orari" isWide>
          <ScheduleText text={group.scheduleText} />
        </Fact>
        <Fact label="Vendi">{getPlace(state, group.placeId).name}</Fact>
        <Fact label="Tarifa">{formatMoney(group.fee)}</Fact>
      </Facts>
      {application.offerDeadline ? (
        <Deadline label="Përgjigjuni deri më">{formatDateTime(application.offerDeadline)}</Deadline>
      ) : null}
      <div className="flex flex-col gap-1 sm:flex-row sm:gap-3">
        <Button
          className={cn(isFirst ? actionLook.solid : actionLook.tinted, "h-12.5 text-lg sm:px-8")}
          onClick={accept}
        >
          Prano ofertën
        </Button>
        <ConfirmDialog
          trigger={
            <Button className={cn(actionLook.quiet, "h-12.5")} variant="ghost">
              Refuzo ofertën
            </Button>
          }
          title="Doni ta refuzoni ofertën?"
          description={`${title}. Vendi lirohet dhe mund t’i ofrohet një familjeje tjetër.`}
          action="Refuzo ofertën"
          keep="Mbaje ofertën"
          onConfirm={refuse}
        />
      </div>
    </>
  );
}
