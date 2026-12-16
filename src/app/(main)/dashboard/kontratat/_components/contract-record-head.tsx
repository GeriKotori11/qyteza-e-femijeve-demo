"use client";

import { type ElementType, type ReactNode, useState } from "react";

import { cn } from "cn";
import { Check } from "lucide-react";

import { formatWeeklyPattern } from "@/data/qyteza/format";
import type { Contract, ContractStatus, QytezaData } from "@/data/qyteza/types";

// The same ground as in the calendar of places: the colour of a contract, never of a state.
import { KIND_GROUNDS } from "../../ambientet/_components/entry-look";
import { ContractStatusLine } from "./season-status";

/** The four steps of the client's document, in order. */
const STEPS = ["Përgatitje", "Kontroll dhe miratim", "Aktivizim", "Ndryshim ose mbyllje"] as const;

const STEP_OF: Record<ContractStatus, number> = { preparation: 0, check: 1, approved: 2, active: 3 };

type RecordHeadProps = {
  state: QytezaData;
  contract: Contract;
  titleId: string;
  Title: ElementType<{ id?: string; className?: string; tabIndex?: number; children: ReactNode }>;
  isDocked: boolean;
  closeButton?: ReactNode;
};

/** Number and status, the party, place and pattern, then the four steps (spec §1.1, §1.2). */
export function RecordHead({ state, contract, titleId, Title, isDocked, closeButton }: RecordHeadProps) {
  const place = state.places.find(({ id }) => id === contract.placeId)?.name ?? "";
  return (
    <header
      className={cn(
        "relative",
        isDocked ? "px-7 pt-5.5 pb-5" : "px-5 pt-4.5 pb-4 sm:px-7 sm:pt-5.5 sm:pb-5",
        KIND_GROUNDS.contract,
      )}
    >
      <p
        className={cn(
          "text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.9375rem] leading-5 font-medium",
          closeButton && "pr-12",
        )}
      >
        <span className="tabular-nums">{contract.number}</span>
        <ContractStatusLine state={state} contract={contract} iconClassName="size-4.25" />
      </p>
      <Title
        id={titleId}
        tabIndex={-1}
        className="display text-main-ink focus-visible:ring-ring mt-1.5 w-fit rounded-sm text-[1.75rem] leading-8 font-bold text-balance outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent sm:leading-8.5"
      >
        {contract.party.name}
      </Title>
      <p className="mt-1 text-[0.9375rem] leading-5.5">
        {place} · {formatWeeklyPattern(contract.weekdays, contract.start, contract.end)}
      </p>
      <ContractSteps key={contract.id} status={contract.status} />
      {closeButton}
    </header>
  );
}

/**
 * Done is a full disc with a check, now a ring with a dot and the word, later a dashed ring. When the contract moves on
 * while its record is open, the check of the step just done lands (spec §8); choosing another contract shows it at once.
 */
function ContractSteps({ status }: { status: ContractStatus }) {
  const current = STEP_OF[status];
  // The steps done before the record was opened are simply there.
  const [doneWhenOpened] = useState(current);

  return (
    <ol aria-label="Hapat e kontratës" className="mt-3.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
      {STEPS.map((step, index) => {
        const isDone = index < current;
        const isNow = index === current;
        const isNew = isDone && index >= doneWhenOpened;
        return (
          <li
            key={step}
            aria-current={isNow ? "step" : undefined}
            className="flex items-center gap-1.5 text-sm leading-5 font-semibold"
          >
            {index > 0 ? (
              <span aria-hidden="true" className="h-[1.5px] w-3 rounded-full bg-(--on-ground-muted)/60" />
            ) : null}
            {isDone ? (
              <span
                aria-hidden="true"
                className={cn(
                  "bg-main-ink text-card grid size-4.5 place-items-center rounded-full",
                  isNew &&
                    "ease-settle transition-[scale,opacity] duration-300 starting:opacity-0 motion-safe:starting:scale-50",
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
            ) : isNow ? (
              <span
                aria-hidden="true"
                className="ring-main-ink grid size-4.5 place-items-center rounded-full ring-[1.5px] ring-inset"
              >
                <span className="bg-main-ink size-2 rounded-full" />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="size-4.5 rounded-full border-[1.5px] border-dashed border-(--on-ground-muted)"
              />
            )}
            {isNow ? (
              <span>{step}</span>
            ) : (
              <span className="sr-only">{`${step}, ${isDone ? "kryer" : "në vijim"}`}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
