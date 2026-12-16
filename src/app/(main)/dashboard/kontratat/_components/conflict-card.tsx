"use client";

import { useId, useLayoutEffect, useRef } from "react";

import { cn } from "cn";
import { CalendarArrowRight, CalendarX2 } from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { Button } from "@/components/ui/button";
import { type ContractClash, type ContractConflict, contractConflicts, freeSuggestion } from "@/data/qyteza/contracts";
import { formatDayMonth, formatWeekday, minutesOf } from "@/data/qyteza/format";
import { type QytezaState, useQyteza } from "@/data/qyteza/store";
import type { Contract, ContractSlot, EntryKind, IsoDate } from "@/data/qyteza/types";
import { useCloseGap } from "@/hooks/use-close-gap";

import { KIND_GROUNDS } from "../../ambientet/_components/entry-look";
import { KIND_ICONS } from "../../ambientet/_components/entry-marks";
import { focusNextStep } from "./contract-record-next";
import {
  clashWords,
  freeHint,
  leaveOutReason,
  movedTo,
  slotTime,
  toastDone,
  toastFailed,
  toastLeftOut,
  toastMoved,
} from "./contract-toasts";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const reducedMotion = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cards put back by "Kthe mbrapsht": they come in instead of appearing (`contractId/date`). */
const comingBack = new Set<string>();

/** The other lane of the hour strip: its word and its material, as in the calendar of places. */
const LANES: Record<EntryKind, { word: string; ground: string }> = {
  maintenance: { word: "Mirëmbajtja", ground: KIND_GROUNDS.maintenance },
  booking: { word: "Rezervimi", ground: "bg-tint" },
  course: { word: "Kursi", ground: "bg-(--no-course-ground)" },
  school: { word: "Shkolla", ground: KIND_GROUNDS.school },
  event: { word: "Aktiviteti", ground: KIND_GROUNDS.event },
  contract: { word: "Kontrata tjetër", ground: KIND_GROUNDS.contract },
};

/** The date of this contract, in the strip and on its swatch. */
const OWN_LANE =
  "bg-[color-mix(in_oklab,var(--main)_9%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))] shadow-[inset_0_0_0_1.5px_var(--main-ink)]";

type ConflictsProps = { state: QytezaState; contract: Contract; isDocked: boolean; className?: string };

/**
 * "Konfliktet" (spec §1.7): one card per open conflict, each solved in one press with an undo in the toast, then the
 * solved ones. Shown in check and approved while something is open or was solved.
 */
export function ContractConflicts({ state, contract, isDocked, className }: ConflictsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  // Another contract is the person's own change: nothing flies in from the last one.
  useCloseGap(listRef, contract.id);

  const isChecked = contract.status === "check" || contract.status === "approved";
  const conflicts = isChecked ? contractConflicts(state, contract) : [];
  const solved = [
    ...contract.moves.map((move) => ({ ...move, isMove: true as const })),
    ...(contract.leftOut ?? []).map((item) => ({ ...item, isMove: false as const })),
  ].sort((a, b) => (a.at !== b.at ? (a.at < b.at ? -1 : 1) : (a.order ?? 0) - (b.order ?? 0)));

  if (!isChecked || (conflicts.length === 0 && solved.length === 0)) return null;

  const open = conflicts.length;
  const count = open === 0 ? "asnjë i hapur" : open === 1 ? "1 i hapur" : `${open} të hapura`;

  /** The card goes, the store changes, the toast keeps the way back for 8 seconds. */
  async function solve(conflict: ContractConflict, card: HTMLElement, to: ContractSlot | null) {
    const index = conflicts.findIndex(({ date }) => date === conflict.date);
    const next = conflicts[index + 1] ?? conflicts[index - 1];
    const exit = card.animate(
      reducedMotion()
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "scale(0.98)" },
          ],
      { duration: 150, easing: EASE_OUT, fill: "forwards" },
    );
    await exit.finished.catch(() => undefined);

    const { id } = contract;
    const succeeded = to
      ? state.moveContractDate(id, conflict.date, to)
      : state.leaveOutContractDate(id, conflict.date, leaveOutReason(conflict.clash));
    if (!succeeded) {
      exit.cancel();
      toastFailed(to ? "Data nuk u zhvendos: koha nuk është më e lirë." : "Veprimi nuk u krye.");
      return;
    }
    const undo = () => restore(id, conflict.date);
    if (to) toastMoved(conflict.date, to, undo);
    else toastLeftOut(conflict.date, undo);

    // The next open card, or "Hapi i radhës" when none is left: approving is unlocked there now.
    requestAnimationFrame(() => {
      const button = next ? document.querySelector<HTMLElement>(`[data-conflict="${next.date}"] button`) : null;
      if (button) button.focus();
      else focusNextStep();
    });
  }

  return (
    <section aria-labelledby="kontrata-konfliktet" className={className}>
      <h3 id="kontrata-konfliktet" className="text-[1.0625rem] leading-6 font-semibold">
        Konfliktet <span className="text-muted-foreground ml-1.5 font-normal">{count}</span>
      </h3>
      <div ref={listRef} className="mt-3 flex flex-col gap-3">
        {open > 0 ? (
          <ul className="flex flex-col gap-3">
            {conflicts.map((conflict) => (
              <ConflictCard
                key={conflict.date}
                state={state}
                contract={contract}
                conflict={conflict}
                hasStrip={!isDocked}
                onSolve={solve}
              />
            ))}
          </ul>
        ) : null}
        {solved.length > 0 ? (
          <div data-row="te-zgjidhura" className={cn(open > 0 && "mt-1")}>
            <h4 className="text-muted-foreground text-[0.9375rem] leading-5.5 font-semibold">Të zgjidhura</h4>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {solved.map((item) => {
                const Icon = item.isMove ? CalendarArrowRight : CalendarX2;
                return (
                  <li key={`${item.date}-${item.isMove}`} className="flex items-start gap-2.5 leading-5.5">
                    <Icon aria-hidden="true" className="text-main-ink mt-0.5 size-4.25 shrink-0" />
                    <span>
                      {formatDayMonth(item.date)},{" "}
                      {item.isMove ? `zhvendosur ${movedTo(item.date, item.to)}` : "lënë jashtë kontratës"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** "Kthe mbrapsht": the date as it was, and its card comes back if it still clashes. */
function restore(contractId: string, date: IsoDate) {
  const key = `${contractId}/${date}`;
  comingBack.add(key);
  if (!useQyteza.getState().restoreContractDate(contractId, date)) {
    comingBack.delete(key);
    toastFailed("Veprimi nuk u krye.");
    return;
  }
  toastDone("Data u kthye si ishte.");
}

type ConflictCardProps = {
  state: QytezaState;
  contract: Contract;
  conflict: ContractConflict;
  hasStrip: boolean;
  onSolve: (conflict: ContractConflict, card: HTMLElement, to: ContractSlot | null) => void;
};

function ConflictCard({ state, contract, conflict, hasStrip, onSolve }: ConflictCardProps) {
  const cardRef = useRef<HTMLLIElement>(null);
  const hintId = useId();
  const { slot, clash } = conflict;
  const suggestion = freeSuggestion(state, contract, conflict.date);
  const words = clashWords(clash);
  const Icon = KIND_ICONS[clash.kind];
  const key = `${contract.id}/${conflict.date}`;

  // Back from an undo: it comes in where it was, and the others make room (useCloseGap).
  useLayoutEffect(() => {
    if (!comingBack.delete(key) || !cardRef.current) return;
    cardRef.current.animate(
      reducedMotion()
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "scale(0.98)" },
            { opacity: 1, transform: "none" },
          ],
      { duration: 200, easing: EASE_OUT },
    );
  }, [key]);

  const solve = (to: ContractSlot | null) => {
    if (cardRef.current) onSolve(conflict, cardRef.current, to);
  };
  const small = cn(actionLook.tinted, "h-11 gap-2 px-3.5 text-[0.9375rem] pointer-fine:h-9 max-sm:w-full");

  return (
    <li
      ref={cardRef}
      data-row={conflict.date}
      data-conflict={conflict.date}
      className="bg-card border-foreground rounded-[14px] border-[1.5px] px-4 pt-3.5 pb-4"
    >
      <p className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="text-base leading-6 font-semibold">
          {formatWeekday(slot.date)}, {formatDayMonth(slot.date)}
        </span>
        <span className="text-muted-foreground tabular-nums">{slotTime(slot)}</span>
      </p>
      <p className="mt-1.5 flex items-start gap-2.5 leading-5.5">
        <Icon aria-hidden="true" className="text-main-ink mt-0.5 size-4.25 shrink-0" />
        <span>
          Përplaset me {words.before}
          {words.title ? <strong className="font-semibold">{words.title}</strong> : null}
          {words.after}
          {words.name ? <span className="text-muted-foreground"> ({words.name})</span> : null}.
        </span>
      </p>
      {hasStrip ? <HourStrip clash={clash} slot={slot} /> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {suggestion ? (
          <Button
            size="lg"
            variant="outline"
            className={small}
            aria-describedby={hintId}
            onClick={() => solve(suggestion)}
          >
            <CalendarArrowRight aria-hidden="true" className="size-4.25" />
            Zhvendos datën
          </Button>
        ) : null}
        <Button size="lg" variant="outline" className={small} onClick={() => solve(null)}>
          <CalendarX2 aria-hidden="true" className="size-4.25" />
          Lëre jashtë kontratës
        </Button>
      </div>
      <p id={hintId} className="text-muted-foreground mt-2 text-sm leading-5">
        {freeHint(slot.date, suggestion)}
      </p>
    </li>
  );
}

/**
 * Two lanes on one hour line (`strip()` of the drawings): above what is already there, below this date, the overlap
 * shaded and framed in ink. Only in the sheet and on a phone, where the week view is not beside it. Line 2 of the card
 * says the same in words.
 */
function HourStrip({ clash, slot }: { clash: ContractClash; slot: ContractSlot }) {
  const hours = [clash.start, clash.end, slot.start, slot.end].map((time) => minutesOf(time) / 60);
  const lo = Math.max(0, Math.floor(Math.min(...hours)) - 1);
  const hi = Math.min(24, Math.ceil(Math.max(...hours)) + 1);
  const x = (time: string) => ((minutesOf(time) / 60 - lo) / (hi - lo)) * 100;
  const place = (start: string, end: string) => ({ left: `${x(start)}%`, width: `${x(end) - x(start)}%` });
  const overlapStart = clash.start > slot.start ? clash.start : slot.start;
  const overlapEnd = clash.end < slot.end ? clash.end : slot.end;
  const lane = LANES[clash.kind];
  const ticks = Array.from({ length: hi - lo - 1 }, (_, index) => lo + index + 1);

  return (
    <div aria-hidden="true" className="mt-3">
      <div className="text-muted-foreground flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] leading-5 font-medium">
        <span className="flex items-center gap-1.5">
          <span className={cn("h-2.5 w-4 rounded-[3px]", lane.ground)} />
          {lane.word}
        </span>
        <span className="flex items-center gap-1.5">
          <span className={cn("h-2.5 w-4 rounded-[3px]", OWN_LANE)} />
          Kontrata
        </span>
      </div>
      <div className="bg-card ring-border relative mt-1.5 h-15 overflow-hidden rounded-lg ring-1 ring-inset">
        <span className={cn("absolute top-1.25 h-5.5 rounded-md", lane.ground)} style={place(clash.start, clash.end)} />
        <span className={cn("absolute top-8.25 h-5.5 rounded-md", OWN_LANE)} style={place(slot.start, slot.end)} />
        <span
          className="bg-foreground/13 border-foreground absolute inset-y-0 border-x-2"
          style={place(overlapStart, overlapEnd)}
        />
      </div>
      <div className="text-muted-foreground relative mt-1 h-5 text-xs tabular-nums">
        {ticks.map((hour) => (
          <span
            key={hour}
            className="absolute -translate-x-1/2"
            style={{ left: `${((hour - lo) / (hi - lo)) * 100}%` }}
          >
            {String(hour).padStart(2, "0")}:00
          </span>
        ))}
      </div>
    </div>
  );
}
