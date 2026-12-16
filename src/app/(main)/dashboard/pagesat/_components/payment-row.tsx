import type { MouseEvent } from "react";

import { cn } from "cn";
import { FileText, Ticket } from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { CourseTile } from "@/components/qyteza/course-symbol";
import { Button } from "@/components/ui/button";
import { DEMO_TODAY, formatDayMonth, formatMoney } from "@/data/qyteza/format";
import type { FinancePayment, OwedPayment } from "@/data/qyteza/payments";

import { differenceLook, MatchMark, PairSign, Reference } from "./match-mark";
import { formatSlot, type GroupId, mismatchText, rowId } from "./payment-texts";

const onTint = "[--muted-foreground:var(--on-ground-muted)]";

/**
 * Narrow, the row is one card and `card` gives it its look. Wide, the two sides stand on their own: what matches is one
 * piece, what does not stands apart.
 */
const looks: Record<GroupId, { card: string; owed: string; seam?: string; statement: string }> = {
  mismatch: {
    card: "bg-card ring-main-ink ring-[1.5px] ring-inset",
    owed: "@4xl:min-h-26 @4xl:rounded-2xl @4xl:bg-card @4xl:ring-[1.5px] @4xl:ring-main-ink @4xl:ring-inset @4xl:pointer-fine:group-hover/row:bg-tint",
    statement:
      "@4xl:rounded-2xl @4xl:bg-card @4xl:ring-[1.5px] @4xl:ring-main-ink @4xl:ring-inset @4xl:pointer-fine:group-hover/row:bg-tint",
  },
  matches: {
    card: `bg-tint ${onTint}`,
    owed: "@4xl:min-h-18 @4xl:rounded-l-2xl @4xl:bg-tint @4xl:pointer-fine:group-hover/row:bg-tint-strong",
    seam: "@4xl:bg-tint @4xl:pointer-fine:group-hover/row:bg-tint-strong",
    statement: "@4xl:rounded-r-2xl @4xl:bg-tint @4xl:pointer-fine:group-hover/row:bg-tint-strong",
  },
  missing: {
    card: "bg-card ring-border ring-1 ring-inset",
    owed: "@4xl:min-h-18 @4xl:rounded-2xl @4xl:bg-card @4xl:ring-1 @4xl:ring-border @4xl:ring-inset @4xl:pointer-fine:group-hover/row:bg-tint",
    statement: "",
  },
  case: {
    card: "bg-card ring-border ring-1 ring-inset",
    owed: "@4xl:min-h-18 @4xl:rounded-2xl @4xl:bg-card @4xl:ring-1 @4xl:ring-border @4xl:ring-inset @4xl:pointer-fine:group-hover/row:bg-tint",
    statement:
      "@4xl:rounded-2xl @4xl:bg-card @4xl:ring-1 @4xl:ring-border @4xl:ring-inset @4xl:pointer-fine:group-hover/row:bg-tint",
  },
};
const halfMotion = "transition-colors duration-150 ease-out";

type PaymentRowProps = {
  payment: FinancePayment;
  groupId: GroupId;
  onOpen: () => void;
  onVerify: (event: MouseEvent<HTMLButtonElement>) => void;
  onOpenCase: (event: MouseEvent<HTMLButtonElement>) => void;
};

/** What is owed on the left, the line of the bank statement on the right, and what Finance can do with the two. */
export function PaymentRow({ payment, groupId, onOpen, onVerify, onOpenCase }: PaymentRowProps) {
  const { id, reference, amount, payer, due, sentAt, match, openCase } = payment;
  const { line } = match;
  const look = looks[groupId];
  const name = `${payer}, ${reference}`;
  const wrongAmount = cn((match.kind === "part" || match.kind === "excess") && differenceLook);

  return (
    <li
      // Another row in the eyes of `useCloseGap` once it has a case: it must not fly over the others to its new group.
      data-row={openCase ? `case-${id}` : id}
      className={cn(
        "grid gap-x-5 gap-y-3 rounded-2xl p-3",
        "@4xl:grid-cols-[minmax(0,1fr)_12rem] @4xl:items-center @4xl:bg-transparent @4xl:p-0 @4xl:ring-0",
        look.card,
      )}
    >
      <button
        type="button"
        id={rowId(id)}
        data-payment=""
        data-play=""
        aria-haspopup="dialog"
        onClick={onOpen}
        className={cn(
          "group/row focus-visible:outline-ring grid min-w-0 cursor-pointer grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 rounded-xl text-left text-[0.9375rem] leading-5.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid @4xl:focus-visible:outline-offset-2",
          "@4xl:h-full @4xl:grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,0.5245fr)] @4xl:gap-0 @4xl:rounded-2xl",
        )}
      >
        <span
          className={cn(
            "col-span-2 grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start gap-x-3",
            "@4xl:col-span-1 @4xl:items-center @4xl:gap-x-3.5 @4xl:py-2.5 @4xl:pr-4 @4xl:pl-3",
            halfMotion,
            look.owed,
          )}
        >
          <span className="sr-only">Detyrimi:</span>
          <PaymentTile courseId={payment.courseId} className={cn(groupId === "matches" && "not-data-course:bg-card")} />
          <span className="min-w-0">
            <span className="block text-[1.0625rem] leading-6 font-semibold">{payer}</span>
            <span className="text-muted-foreground block">
              <PaymentSubject payment={payment} />
              {due ? (
                <>
                  <span className="@max-4xl:hidden"> · </span>
                  <span className="whitespace-nowrap @max-4xl:block">
                    afati {due === DEMO_TODAY ? "sot" : formatDayMonth(due)}
                  </span>
                </>
              ) : null}
            </span>
          </span>
          {sentAt ? (
            <span title="Dokumenti i pagesës u dërgua">
              <FileText aria-hidden="true" className="text-main-ink mt-0.5 size-5 @4xl:mt-0" />
              <span className="sr-only">Dokumenti i pagesës u dërgua.</span>
            </span>
          ) : (
            <span />
          )}
          <span className="text-right whitespace-nowrap">
            <span className="block text-[1.0625rem] leading-6 font-semibold">
              <span className={cn(wrongAmount, wrongAmount && "-mr-1")}>{formatMoney(amount)}</span>
            </span>{" "}
            <span className="block has-[mark]:-mr-1">
              <Reference value={reference} other={line?.reference} />
            </span>
          </span>
        </span>

        {line ? (
          <>
            <span className={cn("grid place-items-center", halfMotion, look.seam)}>
              <PairSign isSame={match.state === "matches"} />
            </span>
            <span
              className={cn(
                "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] content-center items-start gap-x-3",
                "@4xl:grid-cols-[auto_minmax(0,1fr)] @4xl:items-center @4xl:gap-x-5 @4xl:px-4 @4xl:py-2.5",
                halfMotion,
                look.statement,
              )}
            >
              <span className="text-muted-foreground col-span-2 text-sm leading-5 @4xl:sr-only">Në ekstrakt</span>
              <span className="order-last text-right whitespace-nowrap @4xl:order-none @4xl:text-left">
                <span className="block text-[1.0625rem] leading-6 font-semibold">
                  <span className={cn(wrongAmount, wrongAmount && "@max-4xl:-mr-1 @4xl:-ml-1")}>
                    {formatMoney(line.amount)}
                  </span>
                </span>{" "}
                <span className="block @max-4xl:has-[mark]:-mr-1">
                  <Reference value={line.reference} other={reference} />
                </span>
              </span>{" "}
              <span className="min-w-0 @4xl:text-right">
                <span className="block leading-6 font-medium">{line.payer}</span>{" "}
                <span className="text-muted-foreground block">{formatDayMonth(line.date)}</span>
              </span>
            </span>
          </>
        ) : (
          <span className="border-input text-muted-foreground col-span-2 flex items-center rounded-2xl border-[1.5px] border-dashed px-4 py-2.5 @4xl:col-span-1 @4xl:col-start-3">
            Pagesa nuk është ende në ekstrakt.
          </span>
        )}
      </button>

      <div
        className={cn(
          "grid min-w-0 gap-x-5 gap-y-2.5 text-[0.9375rem] @4xl:grid-cols-1 @4xl:gap-y-2",
          groupId === "mismatch" && "@lg:grid-cols-[minmax(0,1fr)_12rem] @lg:items-center",
        )}
      >
        {groupId === "matches" ? (
          <Button
            size="lg"
            variant="outline"
            aria-label={`Verifiko pagesën: ${name}`}
            // On the tint of the narrow card the button is white.
            className={cn(
              actionLook.tinted,
              "@max-4xl:bg-card dark:@max-4xl:bg-card w-full px-3 @lg:w-48 @lg:justify-self-end @4xl:w-full",
            )}
            onClick={onVerify}
          >
            Verifiko pagesën
          </Button>
        ) : (
          <div className="min-w-0">
            <MatchMark match={match} />
            {openCase || groupId === "mismatch" ? (
              <p className="text-muted-foreground pl-9.25 text-sm leading-5 wrap-anywhere">
                {openCase ? openCase.reason : mismatchText(payment).note}
              </p>
            ) : null}
          </div>
        )}
        {groupId === "mismatch" ? (
          <Button
            size="lg"
            variant="outline"
            aria-haspopup="dialog"
            aria-label={`Hap rast: ${name}`}
            className={cn(actionLook.tinted, "w-full px-3")}
            onClick={onOpenCase}
          >
            Hap rast
          </Button>
        ) : null}
      </div>
    </li>
  );
}

/** The shape of the course. A booking has none, so it has its ticket on grey, as in the calendar. */
function PaymentTile({ courseId, className }: { courseId?: string; className?: string }) {
  if (courseId) return <CourseTile courseId={courseId} />;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-course-ground text-main-ink grid size-(--symbol-tile) shrink-0 place-items-center rounded-(--radius-tile)",
        className,
      )}
    >
      <Ticket className="icon-nudge size-5.5" />
    </span>
  );
}

/** "Enis Mema, Matematikë 8–10 vjeç" or "Fusha e Qytezës, sot 20:00–21:00". What takes place today has weight. */
export function PaymentSubject({ payment: { what, slot } }: { payment: OwedPayment }) {
  if (!slot) return what;
  return (
    <>
      {what},{" "}
      <span className={cn("whitespace-nowrap", slot.date === DEMO_TODAY && "text-foreground font-semibold")}>
        {formatSlot(slot)}
      </span>
    </>
  );
}
