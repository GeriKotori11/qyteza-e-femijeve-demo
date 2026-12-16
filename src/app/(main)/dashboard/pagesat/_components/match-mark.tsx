import { cn } from "cn";
import { Check, EqualNot } from "lucide-react";

import type { PaymentMatch } from "@/data/qyteza/payments";

import { commonStart, matchWord } from "./payment-texts";

const owedHalf = <path d="M13 1V19H6A5 5 0 0 1 1 14V6A5 5 0 0 1 6 1Z" fill="currentColor" />;
const emptyHalf = "M17.9 1.9H26A4.1 4.1 0 0 1 30.1 6V14A4.1 4.1 0 0 1 26 18.1H17.9Z";

/**
 * What is owed is the left half, what arrived is the right one. Joined: they match. Apart: both are there, but they do
 * not meet. Half full: a part is missing. Dashed: nothing has arrived. The word always stands beside it.
 */
function PairShape({ match: { state, kind } }: { match: PaymentMatch }) {
  if (state === "matches") {
    return (
      <>
        <rect x="1" y="1" width="30" height="18" rx="5" fill="currentColor" />
        <path
          d="M10.5 10.2L14.4 14L21.5 6.5"
          fill="none"
          stroke="var(--card)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    );
  }
  if (state === "missing") {
    return (
      <>
        {owedHalf}
        <path d={emptyHalf} fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3.2 2.6" />
      </>
    );
  }
  if (kind === "part") {
    return (
      <>
        {owedHalf}
        <path d="M17 11H31V14A5 5 0 0 1 26 19H17Z" fill="currentColor" />
        <path d={emptyHalf} fill="none" stroke="currentColor" strokeWidth="1.8" />
      </>
    );
  }
  return (
    <>
      <path d="M13 1V14H6A5 5 0 0 1 1 9V6A5 5 0 0 1 6 1Z" fill="currentColor" />
      <path d="M19 6H26A5 5 0 0 1 31 11V14A5 5 0 0 1 26 19H19Z" fill="currentColor" />
    </>
  );
}

export function MatchMark({ match, className }: { match: PaymentMatch; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 leading-5 font-medium", className)}>
      <svg viewBox="0 0 32 20" aria-hidden="true" className="text-main-ink h-4.5 w-7.25 shrink-0">
        <PairShape match={match} />
      </svg>
      {matchWord(match)}
    </span>
  );
}

/** Between two values. The words are for who does not see the sign. */
export function PairSign({ isSame, className }: { isSame: boolean; className?: string }) {
  const Icon = isSame ? Check : EqualNot;
  return (
    <>
      <Icon aria-hidden="true" className={cn("text-main-ink size-5.5 shrink-0", className)} strokeWidth={2.5} />
      <span className="sr-only">{isSame ? "përputhet me" : "nuk përputhet me"}</span>
    </>
  );
}

export const differenceLook = "rounded-sm bg-tint-strong px-1 py-px font-bold text-foreground";

/** The reference with the part that is different from the other one on a ground of its own. */
export function Reference({ value, other }: { value: string; other?: string }) {
  if (other === undefined || other === value) return value;
  const start = commonStart(value, other);
  return (
    <>
      {value.slice(0, start)}
      {start < value.length ? <mark className={cn(differenceLook, "ml-0.5")}>{value.slice(start)}</mark> : null}
    </>
  );
}
