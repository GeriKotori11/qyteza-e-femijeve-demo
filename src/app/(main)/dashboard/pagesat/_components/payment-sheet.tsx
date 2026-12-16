import type { MouseEvent } from "react";

import { cn } from "cn";
import { Ticket, X } from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { CourseFigure, courseProps } from "@/components/qyteza/course-symbol";
import { sheetLook } from "@/components/qyteza/sheet-look";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { FinancePayment } from "@/data/qyteza/payments";

import { ComparisonTable } from "./comparison-table";
import { MatchMark } from "./match-mark";
import { PaymentSubject } from "./payment-row";
import { matchWord, mismatchText, momentInText, sameFieldsText } from "./payment-texts";

export const NEXT_STEP_ID = "hapi-i-pageses";

type PaymentSheetProps = {
  payment: FinancePayment | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
  onVerify: () => void;
  onOpenCase: (event: MouseEvent<HTMLButtonElement>) => void;
};

/** One payment: who, what is owed beside what arrived, what Finance can do, and the document. */
export function PaymentSheet({ payment, open, onOpenChange, onCloseAutoFocus, ...actions }: PaymentSheetProps) {
  if (!payment) return null;
  const { courseId, sentAt } = payment;

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent
        className={cn(sheetLook.content, "overflow-y-auto")}
        onCloseAutoFocus={onCloseAutoFocus}
        showCloseButton={false}
      >
        <header {...(courseId ? courseProps(courseId) : undefined)} className={cn(sheetLook.header, "course-ground")}>
          <div className="relative min-w-0 flex-1">
            <SheetTitle className={sheetLook.title}>{payment.payer}</SheetTitle>
            <SheetDescription className={sheetLook.description}>
              {payment.slot ? "Rezervimi" : "Regjistrimi"}: <PaymentSubject payment={payment} />
            </SheetDescription>
            <MatchMark className="mt-2 text-base" match={payment.match} />
          </div>
          {courseId ? (
            <CourseFigure className="relative mr-10 -mb-5 h-27 w-20 self-end sm:-mb-5.5" courseId={courseId} />
          ) : (
            <span
              aria-hidden="true"
              className="bg-card text-main-ink relative mr-10 grid size-14 shrink-0 place-items-center self-end rounded-(--radius-tile) sm:size-16"
            >
              <Ticket className="size-7" />
            </span>
          )}
          <SheetClose asChild>
            <Button aria-label="Mbyll" className={sheetLook.close} data-play="" size="icon-lg" variant="ghost">
              <X className="icon-nudge size-5" />
            </Button>
          </SheetClose>
        </header>

        <div className="px-5 py-3.5 sm:px-7">
          <ComparisonTable payment={payment} />
        </div>

        <NextStep payment={payment} {...actions} />

        {sentAt ? (
          <section aria-labelledby="dokumenti-i-pageses" className="border-t px-5 pt-4 pb-5 sm:px-7">
            <h3 id="dokumenti-i-pageses" className="text-base leading-5.5 font-semibold">
              Dokumenti i pagesës
            </h3>
            <p className="text-muted-foreground leading-5.5">
              Dërguar {momentInText(sentAt)}. Shërben vetëm si evidencë.
            </p>
          </section>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

/** With an open case there is only the reason: what comes after it is not decided, so nothing is said about it. */
function NextStep({
  payment,
  onVerify,
  onOpenCase,
}: { payment: FinancePayment } & Pick<PaymentSheetProps, "onVerify" | "onOpenCase">) {
  const { slot, match, openCase } = payment;
  const titleId = `${NEXT_STEP_ID}-titulli`;

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 border-t px-5 pt-4.5 pb-5.5 outline-none sm:px-7"
      id={NEXT_STEP_ID}
      tabIndex={-1}
    >
      <div className="flex flex-col gap-1">
        <h3 id={titleId} className="text-lg leading-6 font-semibold">
          {openCase ? "Rast i hapur" : "Hapi i radhës"}
        </h3>
        {openCase ? (
          <>
            <p className="text-base leading-5.5 wrap-anywhere whitespace-pre-line">{openCase.reason}</p>
            <p className="text-muted-foreground leading-5.5">Hapur {momentInText(openCase.at)}.</p>
          </>
        ) : (
          <p className="max-w-[65ch] text-base leading-5.5">{nextStepText(payment)}</p>
        )}
      </div>
      {openCase || match.state === "missing" ? null : (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          {match.state === "matches" ? (
            <Button className={actionLook.solid} onClick={onVerify} size="lg">
              Verifiko pagesën
            </Button>
          ) : null}
          <Button aria-haspopup="dialog" className={actionLook.tinted} onClick={onOpenCase} size="lg" variant="outline">
            {match.kind ? `Hap rast: ${matchWord(match).toLowerCase()}` : "Hap rast"}
          </Button>
        </div>
      )}
    </section>
  );

  function nextStepText(shown: FinancePayment): string {
    if (match.state === "missing") return "Pagesa mund të verifikohet pasi të shfaqet në ekstrakt.";
    const last =
      match.state === "mismatch"
        ? mismatchText(shown).sentence
        : `Pas verifikimit, ${slot ? "rezervimi kalon te Recepsioni" : "regjistrimi kalon te Stafi i Qytezës"}.`;
    return `${sameFieldsText(shown)} ${last}`.trim();
  }
}
