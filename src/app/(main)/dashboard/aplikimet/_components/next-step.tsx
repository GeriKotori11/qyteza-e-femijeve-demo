"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { actionLook } from "@/components/qyteza/action-look";
import { celebrate } from "@/components/qyteza/celebrate";
import { linkTo } from "@/components/qyteza/open-from-link";
import { PlaceStrip } from "@/components/qyteza/place-strip";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime, formatMoney } from "@/data/qyteza/format";
import {
  approvalStep,
  canOfferPlace,
  freePlaces,
  getChild,
  isActionAllowed,
  isOpenApplication,
  waitingQueue,
} from "@/data/qyteza/selectors";
import { type QytezaState, useQyteza } from "@/data/qyteza/store";
import type { Application } from "@/data/qyteza/types";

import { reportResult } from "./feedback";
import { OfferPlace } from "./offer-place";
import { placeCounts } from "./queues";
import { TextActionDialog } from "./text-action-dialog";

const SECTION_ID = "hapi-i-radhes";
const primary = `${actionLook.solid} max-sm:col-span-2`;

/** One sentence about what comes next, the one action that fits the status, and the secondary actions. */
export function NextStep({ application }: { application: Application }) {
  const state = useQyteza();
  const { id, status } = application;
  const childName = getChild(state, application.childId).name;

  /** The pressed button disappears with the status, so focus moves to the block that now shows the new step. */
  function run(succeeded: boolean, message: string, isGoodNews = false) {
    document.getElementById(SECTION_ID)?.focus();
    reportResult(succeeded, `${childName}: ${message}`);
    if (succeeded && isGoodNews) celebrate(SECTION_ID);
  }

  const canRequestInfo = isActionAllowed("requestInfo", status);
  const canRefuse = isActionAllowed("refuse", status);

  return (
    <section
      id={SECTION_ID}
      tabIndex={-1}
      aria-labelledby={`${SECTION_ID}-titulli`}
      className="flex flex-col gap-4 p-5 outline-none sm:px-7 sm:pt-4.5 sm:pb-5.5"
    >
      <div className="flex flex-col gap-1">
        <h3 id={`${SECTION_ID}-titulli`} className="text-lg leading-6 font-semibold">
          Hapi i radhës
        </h3>
        <p className="max-w-[65ch] text-base leading-5.5">{nextStepText(state, application)}</p>
      </div>

      {/* Every decision here is about a place, up to the moment the child gets it. */}
      {isOpenApplication(application) || status === "registered" ? (
        <PlaceStrip {...placeCounts(state, application.groupId)} />
      ) : null}

      {/* On a phone the main action takes the row and the other two share the next one. */}
      <div className="grid grid-cols-2 items-start gap-2.5 empty:hidden sm:flex sm:flex-wrap">
        <PrimaryAction application={application} run={run} />
        {canRequestInfo ? (
          <TextActionDialog
            trigger="Kërko plotësim"
            title="Çfarë duhet të plotësojë familja?"
            description="Aplikimi pret derisa familja të përgjigjet."
            fieldLabel="Kërkesa për familjen"
            requiredMessage="Shkruani çfarë duhet të plotësojë familja."
            confirmLabel="Dërgo kërkesën"
            cancelLabel="Mos e dërgo"
            returnFocusTo={SECTION_ID}
            onConfirm={(text) => run(state.requestInfo(id, text), "kërkesa iu dërgua familjes.")}
          />
        ) : null}
        {canRefuse ? (
          <TextActionDialog
            trigger="Refuzo aplikimin"
            title="Doni ta refuzoni aplikimin?"
            description={`${childName}: aplikimi mbyllet. Arsyeja ruhet në historik dhe e sheh edhe familja.`}
            fieldLabel="Arsyeja"
            requiredMessage="Shkruani arsyen e refuzimit."
            confirmLabel="Refuzo aplikimin"
            cancelLabel="Mos e refuzo"
            destructive
            returnFocusTo={SECTION_ID}
            onConfirm={(reason) => run(state.refuse(id, reason), "aplikimi u refuzua.")}
          />
        ) : null}
      </div>
    </section>
  );
}

function PrimaryAction({
  application: { id, groupId, status },
  run,
}: {
  application: Application;
  run: (succeeded: boolean, message: string, isGoodNews?: boolean) => void;
}): ReactNode {
  const state = useQyteza();

  switch (status) {
    case "submitted":
      return (
        <Button size="lg" className={primary} onClick={() => run(state.startReview(id), "shqyrtimi filloi.")}>
          Fillo shqyrtimin
        </Button>
      );
    case "under_review":
      return approvalStep(state, groupId) === "payment" ? (
        <Button
          size="lg"
          className={primary}
          onClick={() => run(state.approveForPayment(id), "aplikimi u miratua dhe pret pagesën.", true)}
        >
          Mirato për pagesë
        </Button>
      ) : (
        <Button
          size="lg"
          className={primary}
          onClick={() => run(state.addToWaitingList(id), "aplikimi kaloi në listën e pritjes.")}
        >
          Kaloje në listën e pritjes
        </Button>
      );
    case "waiting_list":
      return waitingQueue(state, groupId).at(0)?.id === id && canOfferPlace(state, groupId) ? (
        <OfferPlace groupId={groupId} returnFocusTo={SECTION_ID} />
      ) : null;
    case "payment_verification":
      return (
        <div className="col-span-2 flex flex-col gap-2 sm:items-start">
          <Button asChild size="lg" variant="outline" className={actionLook.tinted}>
            <Link href={linkTo("/dashboard/pagesat", { id })}>Hap pagesën te Financa</Link>
          </Button>
          <p className="text-muted-foreground">Vetëm në demo: pagesën e verifikon Financa.</p>
        </div>
      );
    case "paid_awaiting_staff":
      return (
        <Button
          size="lg"
          className={primary}
          onClick={() => run(state.confirmRegistration(id), "regjistrimi u konfirmua.", true)}
        >
          Konfirmo regjistrimin
        </Button>
      );
    default:
      return null;
  }
}

function nextStepText(state: QytezaState, application: Application): string {
  const { id, groupId, status, offerDeadline, payment, reason } = application;
  const free = freePlaces(state, groupId);
  const freeText = free === 1 ? "1 vend të lirë" : `${free} vende të lira`;

  switch (status) {
    case "submitted":
      return "Aplikimi duhet shqyrtuar para se të miratohet ose të kalojë në listën e pritjes.";
    case "under_review":
      if (approvalStep(state, groupId) === "payment") {
        return `Grupi ka ${freeText} dhe askush nuk është në radhë, prandaj aplikimi mund të miratohet për pagesë.`;
      }
      return free === 0
        ? "Grupi është i plotë, prandaj aplikimi kalon në listën e pritjes."
        : `Grupi ka ${freeText}, por ka radhë aktive, prandaj aplikimi kalon në listën e pritjes.`;
    case "needs_info":
      return "Familja duhet të plotësojë informacionin e kërkuar.";
    case "waiting_list": {
      const position = waitingQueue(state, groupId).findIndex((item) => item.id === id) + 1;
      if (position > 1) {
        return `Aplikimi ka numrin ${position} në radhë dhe vendi i lirë i ofrohet gjithmonë familjes së parë.`;
      }
      return free === 0
        ? "Aplikimi është i pari në radhë, por grupi nuk ka vend të lirë."
        : `Aplikimi është i pari në radhë dhe grupi ka ${freeText}.`;
    }
    case "offered":
      return offerDeadline
        ? `Familja duhet ta pranojë ose ta refuzojë ofertën deri më ${formatDateTime(offerDeadline)}.`
        : "Familja duhet ta pranojë ose ta refuzojë ofertën.";
    case "awaiting_payment":
      return payment
        ? `Familja duhet të paguajë ${formatMoney(payment.amount)} deri më ${formatDate(payment.due)}.`
        : "Familja duhet të kryejë pagesën.";
    case "payment_verification":
      return "Financa e QSK-së po verifikon pagesën.";
    case "paid_awaiting_staff":
      return "Pagesa është verifikuar dhe, pas konfirmimit tuaj, fëmija hyn në listën e grupit.";
    case "registered":
      return "Regjistrimi ka përfunduar dhe fëmija është në listën e grupit.";
    case "refused":
    case "expired":
    case "cancelled":
      return reason ? `Aplikimi është mbyllur. Arsyeja: ${reason}` : "Aplikimi është mbyllur.";
  }
}
