"use client";

import { type ReactNode, useId } from "react";

import Link from "next/link";

import { cn } from "cn";
import {
  CalendarSearch,
  Check,
  FileCheck,
  FlaskConical,
  History,
  Info,
  Lock,
  type LucideIcon,
  RefreshCw,
  Stamp,
} from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { linkTo } from "@/components/qyteza/open-from-link";
import { Button } from "@/components/ui/button";
import { type ContractStepAction, contractConflicts, contractTotals, nextStep } from "@/data/qyteza/contracts";
import { type QytezaState, useQyteza } from "@/data/qyteza/store";
import type { Contract } from "@/data/qyteza/types";

import { ActDialog } from "./act-dialog";
import { ContractMenu } from "./contract-menu";
import { documentReceivedText, toastDone, toastFailed, toastRenewal } from "./contract-toasts";
import { RENEWAL_BUTTON_ID } from "./record-ids";
import { CONTRACTS_PAGE } from "./waiting-lines";

/** The heading of "Hapi i radhës": after a status action the focus comes here, so the new state is read out. */
export const NEXT_STEP_TITLE_ID = "kontrata-hapi-i-radhes";

export function focusNextStep(): void {
  document.getElementById(NEXT_STEP_TITLE_ID)?.focus();
}

const STEP_BUTTONS: Record<ContractStepAction, { label: string; icon: LucideIcon }> = {
  sendContractToCheck: { label: "Dërgo në kontroll", icon: CalendarSearch },
  approveContract: { label: "Mirato kontratën", icon: Check },
  activateContract: { label: "Regjistro aktin", icon: Stamp },
  prepareRenewal: { label: "Përgatit rinovimin", icon: RefreshCw },
};

/** On a phone each button takes the whole width (spec §4.3). */
const fullOnPhone = "gap-2 max-sm:w-full";
/**
 * Locked is locked, tinted or solid (spec §1.3): no hover change and no press, and it stays in the Tab order with
 * `aria-disabled`, so a screen reader reaches it and its reason.
 */
const LOCKED =
  "h-11 gap-2 rounded-lg border-transparent bg-(--no-course-ground) px-5 text-base font-semibold text-muted-foreground hover:bg-(--no-course-ground) hover:text-muted-foreground cursor-not-allowed max-sm:w-full";

type RecordNextStepProps = {
  state: QytezaState;
  contract: Contract;
  isDocked: boolean;
  /** A renewal prepared here becomes the open contract. */
  onSelectContract: (contractId: string) => void;
};

/** The sentence, the buttons of `nextStep`, then the locked reason, the demo note and the renewal line (spec §1.3). */
export function RecordNextStep({ state, contract, isDocked, onSelectContract }: RecordNextStepProps) {
  const reasonId = useId();
  const step = nextStep(state, contract);

  /** The pressed button leaves with the status, so the focus goes to the heading that now tells the new step. */
  function report(succeeded: boolean, done: string, failed: string) {
    if (!succeeded) {
      toastFailed(failed);
      return;
    }
    requestAnimationFrame(focusNextStep);
    toastDone(done);
  }

  function receiveDocument() {
    const document = contract.missingDocument ?? "";
    report(state.receiveContractDocument(contract.id), documentReceivedText(document), "Veprimi nuk u krye.");
  }

  function sendToCheck() {
    const succeeded = state.sendContractToCheck(contract.id);
    const after = useQyteza.getState();
    const checked = after.contracts.find(({ id }) => id === contract.id) ?? contract;
    const generated = contractTotals(checked, after.holidays).generated;
    const conflicts = contractConflicts(after, checked).length;
    const datesText = generated === 1 ? "1 datë" : `${generated} data`;
    report(
      succeeded,
      `Kontrata u dërgua në kontroll: ${datesText}, ${conflicts > 0 ? `${conflicts} me konflikt` : "pa konflikte"}.`,
      "Veprimi nuk u krye.",
    );
  }

  function approve() {
    report(
      state.approveContract(contract.id),
      "Kontrata u miratua. Tani pret aktin e nënshkruar.",
      "Kontrata nuk u miratua.",
    );
  }

  function prepareRenewal() {
    const renewal = state.prepareRenewal(contract.id);
    if (!renewal) {
      toastFailed("Veprimi nuk u krye.");
      return;
    }
    toastRenewal(renewal);
    onSelectContract(renewal.id);
  }

  const RUN: Record<Exclude<ContractStepAction, "activateContract">, () => void> = {
    sendContractToCheck: sendToCheck,
    approveContract: approve,
    prepareRenewal,
  };

  function actionButton(action: ContractStepAction): ReactNode {
    const { label, icon: Icon } = STEP_BUTTONS[action];
    if (step.disabledReason) {
      return (
        <Button
          size="lg"
          aria-disabled="true"
          aria-describedby={reasonId}
          className={LOCKED}
          onClick={(event) => event.preventDefault()}
        >
          <Lock aria-hidden="true" className="size-4.25" />
          {label}
        </Button>
      );
    }
    const look = cn(step.primary ? actionLook.solid : actionLook.tinted, fullOnPhone);
    const content = (
      <>
        <Icon aria-hidden="true" className="size-4.5" />
        {label}
      </>
    );
    if (action === "activateContract") {
      return (
        <ActDialog
          state={state}
          contract={contract}
          focusAfter={focusNextStep}
          trigger={
            <Button size="lg" variant="outline" className={look}>
              {content}
            </Button>
          }
        />
      );
    }
    return (
      <Button
        id={action === "prepareRenewal" ? RENEWAL_BUTTON_ID : undefined}
        size="lg"
        variant={step.primary ? "default" : "outline"}
        className={look}
        onClick={RUN[action]}
      >
        {content}
      </Button>
    );
  }

  const hasButtons = step.action !== null || step.secondary !== undefined;
  const RelatedIcon = contract.status === "preparation" ? History : RefreshCw;

  return (
    <section
      aria-labelledby={NEXT_STEP_TITLE_ID}
      className={cn("flex flex-col", isDocked ? "px-7 pt-5 pb-5.5" : "px-5 pt-4.5 pb-5 sm:px-7 sm:pt-5")}
    >
      <h3
        id={NEXT_STEP_TITLE_ID}
        tabIndex={-1}
        className="focus-visible:ring-ring w-fit rounded-sm text-[1.0625rem] leading-6 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        Hapi i radhës
      </h3>
      <p className="mt-1 max-w-[62ch] text-[0.9375rem] leading-5.5">{step.sentence}</p>

      {hasButtons ? (
        <div className="mt-3.5 flex flex-wrap gap-2">
          {step.action ? actionButton(step.action) : null}
          {step.secondary === "receiveContractDocument" ? (
            <Button
              size="lg"
              variant="outline"
              className={cn(actionLook.tinted, fullOnPhone)}
              onClick={receiveDocument}
            >
              <FileCheck aria-hidden="true" className="size-4.5" />
              Shëno dokumentin të marrë
            </Button>
          ) : null}
          {step.secondary === "addContractException" ? (
            <ContractMenu state={state} contract={contract} className="max-sm:w-full" />
          ) : null}
        </div>
      ) : null}

      {step.disabledReason || step.demoNote || step.related ? (
        <div className="mt-3 flex flex-col gap-2 text-[0.9375rem] leading-5.5">
          {step.disabledReason ? (
            <p id={reasonId} className="flex items-start gap-2.5 font-medium">
              <Info aria-hidden="true" className="text-main-ink mt-0.5 size-4.5 shrink-0" />
              <span>{step.disabledReason}</span>
            </p>
          ) : null}
          {step.demoNote ? (
            <p className="text-muted-foreground flex items-start gap-2.5">
              <FlaskConical aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
              <span>{step.demoNote}</span>
            </p>
          ) : null}
          {step.related ? (
            <p className="flex items-start gap-2.5">
              <RelatedIcon aria-hidden="true" className="text-main-ink mt-0.5 size-4.5 shrink-0" />
              <span>
                {step.related.before}
                <Link
                  prefetch={false}
                  replace
                  scroll={false}
                  href={linkTo(CONTRACTS_PAGE, { id: step.related.contract.id })}
                  className="text-main-ink decoration-main-ink/35 hover:decoration-main-ink focus-visible:ring-ring rounded-sm font-semibold tabular-nums underline decoration-[1.5px] underline-offset-4 transition-[text-decoration-color] duration-150 ease-out outline-none focus-visible:ring-2"
                >
                  {step.related.contract.number}
                </Link>
                {step.related.after}
              </span>
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
