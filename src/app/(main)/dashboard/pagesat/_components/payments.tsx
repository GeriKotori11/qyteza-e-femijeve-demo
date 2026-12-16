"use client";

import { type MouseEvent, type ReactNode, useRef, useState } from "react";

import { Landmark } from "lucide-react";
import { flushSync } from "react-dom";
import { toast } from "sonner";

import { actionLook } from "@/components/qyteza/action-look";
import { ChosenFilterLine, FilterMenu, type FilterProps } from "@/components/qyteza/filter-menu";
import { OpenFromLink } from "@/components/qyteza/open-from-link";
import { PageHeader } from "@/components/qyteza/page-header";
import { SearchField } from "@/components/qyteza/search-field";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { NotificationTarget } from "@/data/qyteza/notifications";
import { type FinancePayment, financePayments, verifiedToday } from "@/data/qyteza/payments";
import { useQyteza } from "@/data/qyteza/store";
import { useCloseGap } from "@/hooks/use-close-gap";
import { chosenValues, nothingChosen } from "@/lib/filters";
import { moveFocus } from "@/lib/move-focus";

import { CaseDialog } from "./case-dialog";
import { PaymentRow } from "./payment-row";
import { NEXT_STEP_ID, PaymentSheet } from "./payment-sheet";
import {
  groupHeadingId,
  groupPayments,
  matchesFilters,
  matchesSearch,
  paymentFilters,
  rowId,
  SEARCH_ID,
  VERIFIED_ID,
} from "./payment-texts";
import { VerifiedToday } from "./verified-today";

/** How long after a verified row the next one, which moves into its place, takes no click. A double click is shorter. */
const DOUBLE_CLICK_MS = 500;

/** The first of them that is on the page. The search always is, so the focus is never lost. */
function focusFirst(ids: string[]): void {
  const element = [...ids, SEARCH_ID].map((id) => document.getElementById(id)).find((item) => item !== null);
  element?.focus();
}

function reportFailure(): void {
  toast.error("Veprimi nuk u krye.", { description: "Gjendja e pagesës ka ndryshuar. Shikojeni përsëri." });
}

export function Payments() {
  const state = useQyteza();
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState(nothingChosen);
  // Kept as they were when they were opened, so that both stay filled while they leave, also when the payment is settled.
  const [opened, setOpened] = useState<FinancePayment | undefined>(undefined);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [caseFor, setCaseFor] = useState<FinancePayment | undefined>(undefined);
  const [isCaseOpen, setIsCaseOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const caseOpenerRef = useRef<HTMLElement | null>(null);
  /** Where the focus goes after an action, when the sheet or the dialog has left. */
  const nextFocusRef = useRef<string[]>([]);
  /** `timeStamp` of the click that last verified a row. */
  const verifiedAtRef = useRef(Number.NEGATIVE_INFINITY);
  useCloseGap(listRef, `${search}\n${JSON.stringify(chosen)}`);

  const payments = financePayments(state);
  const groups = groupPayments(
    payments.filter((payment) => matchesSearch(payment, search) && matchesFilters(payment, chosen)),
  );
  const verified = verifiedToday(state).filter(
    (payment) => matchesSearch(payment, search) && matchesFilters(payment, chosen),
  );
  const hasResult = groups.length > 0 || verified.length > 0;
  const hasChosen = chosenValues(paymentFilters, chosen).length > 0;
  const isNarrowed = search.trim() !== "" || hasChosen;
  const filterProps: FilterProps = {
    blocks: paymentFilters,
    chosen,
    onChange: setChosen,
    onClear: () => setChosen(nothingChosen),
  };

  /** The row after this one, else its group, else the group it goes to. */
  function focusAfter(paymentId: string, goesTo: string): string[] {
    const group = groups.find((item) => item.payments.some(({ id }) => id === paymentId));
    if (!group) return [goesTo];
    const next = group.payments.at(group.payments.findIndex(({ id }) => id === paymentId) + 1);
    return [...(next ? [rowId(next.id)] : []), groupHeadingId(group.id), goesTo];
  }

  function openDetails(payment: FinancePayment) {
    nextFocusRef.current = [];
    setOpened(payment);
    setIsSheetOpen(true);
  }

  function showEverything() {
    setSearch("");
    setChosen(nothingChosen);
  }

  /** What is settled has no details any more: its line takes the focus, or the list where it would stand. */
  function openFromLink({ id }: NotificationTarget) {
    const payment = payments.find((item) => item.id === id);
    showEverything();
    if (!payment) return [rowId(id), VERIFIED_ID, SEARCH_ID];
    openDetails(payment);
    return undefined;
  }

  function verify({ id, slot }: FinancePayment) {
    const focusIds = focusAfter(id, VERIFIED_ID);
    let succeeded = false;
    // Rendered at once, because the pressed button goes away and the focus needs what stands there afterwards.
    flushSync(() => {
      succeeded = slot ? state.verifyBookingPayment(id) : state.verifyPayment(id);
    });
    if (!succeeded) {
      reportFailure();
      return;
    }
    toast.success(
      slot
        ? "Pagesa u verifikua. Rezervimi kalon te Recepsioni."
        : "Pagesa u verifikua. Regjistrimi kalon te Stafi i Qytezës.",
    );
    if (isSheetOpen) {
      nextFocusRef.current = focusIds;
      setIsSheetOpen(false);
    } else focusFirst(focusIds);
  }

  /** There is no way back, so the second click of a double click must not verify the payment that moved up. */
  function verifyInRow(payment: FinancePayment, { timeStamp }: MouseEvent) {
    if (timeStamp - verifiedAtRef.current < DOUBLE_CLICK_MS) return;
    verifiedAtRef.current = timeStamp;
    verify(payment);
  }

  function askForCase(payment: FinancePayment, event: MouseEvent<HTMLButtonElement>) {
    caseOpenerRef.current = event.currentTarget;
    setCaseFor(payment);
    setIsCaseOpen(true);
  }

  function openCase(payment: FinancePayment, reason: string) {
    const focusIds = focusAfter(payment.id, groupHeadingId("case"));
    setIsCaseOpen(false);
    if (!state.openPaymentCase(payment.id, reason)) {
      reportFailure();
      return;
    }
    // In the sheet the person sees there what happened.
    if (!isSheetOpen) nextFocusRef.current = focusIds;
    toast.success("Rasti u hap.");
  }

  function leaveSheet(event: Event) {
    event.preventDefault();
    focusFirst([...nextFocusRef.current, ...(opened ? [rowId(opened.id)] : [])]);
    nextFocusRef.current = [];
  }

  function leaveDialog(event: Event) {
    event.preventDefault();
    const opener = caseOpenerRef.current;
    // After the case was opened its button is gone.
    if (opener?.isConnected) opener.focus();
    else focusFirst(isSheetOpen ? [NEXT_STEP_ID] : nextFocusRef.current);
  }

  const shown = payments.find(({ id }) => id === opened?.id) ?? opened;

  return (
    <div className="@container flex flex-col gap-5.5">
      <OpenFromLink onOpen={openFromLink} />
      <div className="flex flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-6">
        <PageHeader title="Pagesat" />
        <div className="flex gap-2">
          {/* Before the search where that one stands at the edge of the page, so that it keeps its place. */}
          <FilterMenu {...filterProps} className="hidden @2xl:flex @4xl:h-10 pointer-coarse:h-11" />
          <SearchField
            className="h-11 @2xl:w-72.5 @4xl:h-10 pointer-coarse:h-11"
            id={SEARCH_ID}
            label="Kërko sipas paguesit, fëmijës ose referencës"
            onChange={setSearch}
            placeholder="Paguesi, fëmija ose referenca"
            value={search}
          />
          <FilterMenu {...filterProps} className="gap-1.5 px-2.5 @2xl:hidden" />
        </div>
      </div>
      <ChosenFilterLine {...filterProps} />

      {payments.length === 0 && !isNarrowed ? (
        <EmptyPayments
          title="Asnjë pagesë nuk pret verifikim."
          text="Pagesat shfaqen këtu sapo dërgohet dokumenti i pagesës."
        />
      ) : null}
      {isNarrowed && !hasResult ? (
        <EmptyPayments
          title="Nuk u gjet asnjë pagesë."
          text={hasChosen ? "Ndryshoni kërkimin ose filtrat." : "Ndryshoni kërkimin ose pastrojeni."}
        >
          <EmptyContent>
            <Button
              className={actionLook.tinted}
              onClick={() => {
                showEverything();
                focusFirst([]);
              }}
              variant="outline"
            >
              {hasChosen ? "Pastro kërkimin dhe filtrat" : "Pastro kërkimin"}
            </Button>
          </EmptyContent>
        </EmptyPayments>
      ) : null}

      {hasResult ? (
        // biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys only add to the buttons inside
        <div
          className="flex min-w-0 flex-col gap-4.5"
          onKeyDown={(event) => moveFocus(event, "[data-payment]")}
          ref={listRef}
        >
          {groups.length > 0 ? (
            // Each side says in its own words for a screen reader which one it is.
            <div
              aria-hidden="true"
              className="text-main-ink -mb-1 hidden grid-cols-[minmax(0,1fr)_12rem] gap-x-5 text-xl leading-6 font-bold tracking-[-0.01em] @4xl:grid"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,0.5245fr)]">
                <span>Detyrimet</span>
                <span className="col-start-3 pl-4">Ekstrakti</span>
              </div>
            </div>
          ) : null}
          {groups.map((group) => (
            <section aria-labelledby={groupHeadingId(group.id)} key={group.id}>
              <h2
                className="pb-2 text-[0.9375rem] leading-5 font-semibold outline-none"
                data-row={groupHeadingId(group.id)}
                id={groupHeadingId(group.id)}
                tabIndex={-1}
              >
                {group.label}
                <span className="text-muted-foreground ml-2 font-normal">{group.payments.length}</span>
              </h2>
              <ul className="flex flex-col gap-2.5 @4xl:gap-1.5">
                {group.payments.map((payment) => (
                  <PaymentRow
                    groupId={group.id}
                    key={payment.id}
                    onOpen={() => openDetails(payment)}
                    onOpenCase={(event) => askForCase(payment, event)}
                    onVerify={(event) => verifyInRow(payment, event)}
                    payment={payment}
                  />
                ))}
              </ul>
            </section>
          ))}
          {verified.length > 0 ? <VerifiedToday payments={verified} /> : null}
        </div>
      ) : null}

      {/* Both can still be clicked while they leave. */}
      <PaymentSheet
        onCloseAutoFocus={leaveSheet}
        onOpenCase={(event) => isSheetOpen && shown && askForCase(shown, event)}
        onOpenChange={setIsSheetOpen}
        onVerify={() => isSheetOpen && shown && verify(shown)}
        open={isSheetOpen}
        payment={shown}
      />
      <CaseDialog
        onCloseAutoFocus={leaveDialog}
        onConfirm={(reason) => isCaseOpen && caseFor && openCase(caseFor, reason)}
        onOpenChange={setIsCaseOpen}
        open={isCaseOpen}
        payment={caseFor}
      />
    </div>
  );
}

function EmptyPayments({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <Empty className="gap-6 py-16">
      <EmptyHeader className="max-w-md gap-3">
        <span className="bg-tint text-main-ink mb-2 grid size-16 place-items-center rounded-(--radius-tile)">
          <Landmark aria-hidden="true" className="size-8" />
        </span>
        <EmptyTitle className="display text-2xl text-balance">{title}</EmptyTitle>
        <EmptyDescription className="text-base">{text}</EmptyDescription>
      </EmptyHeader>
      {children}
    </Empty>
  );
}
