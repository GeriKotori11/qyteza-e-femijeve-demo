import type { ReactNode } from "react";

import { CalendarArrowRight, CalendarX2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { type ContractClash, formatDayMonthSubject } from "@/data/qyteza/contracts";
import { formatDayMonth, formatPeriod, formatTimeRange, WEEKDAYS, weekdayIndex } from "@/data/qyteza/format";
import type { BookingStatus, Contract, ContractSlot, IsoDate } from "@/data/qyteza/types";

// The words of the record that more than one part needs, and every toast of the record (spec §2.5).

/** A weekday after "te": "te e enjtja". */
const WEEKDAYS_DEFINITE = ["e hëna", "e marta", "e mërkura", "e enjtja", "e premtja", "e shtuna", "e diela"] as const;

export const slotTime = ({ start, end }: Pick<ContractSlot, "start" | "end">): string => formatTimeRange(start, end);

/** Where a moved date went: "te e enjtja, 17 dhjetor, 10:00–11:30", or "në 11:00–12:30, po atë ditë". */
export function movedTo(date: IsoDate, to: ContractSlot): string {
  if (to.date === date) return `në ${slotTime(to)}, po atë ditë`;
  return `te ${WEEKDAYS_DEFINITE[weekdayIndex(to.date)]}, ${formatDayMonth(to.date)}, ${slotTime(to)}`;
}

/** The free time under a conflict card, or why there is none. `day` is where the date takes place now. */
export function freeHint(day: IsoDate, suggestion: ContractSlot | null): string {
  if (!suggestion) return "Nuk u gjet kohë e lirë këtë javë.";
  if (suggestion.date === day) return `I lirë po atë ditë: ${slotTime(suggestion)}`;
  return `I lirë: ${WEEKDAYS[weekdayIndex(suggestion.date)]}, ${formatDayMonth(suggestion.date)}, ${slotTime(suggestion)}`;
}

const BOOKING_WORDS: Record<BookingStatus, string> = {
  confirmed: "të konfirmuar",
  awaiting_payment: "në pritje pagese",
  payment_verification: "me pagesë në verifikim",
  awaiting_reception: "që pret Recepsionin",
};

/**
 * What a date clashes with, after "Përplaset me" (spec §1.7). `title` is set in bold and `name` muted by the card; the
 * reason of a date left out joins the three.
 */
export function clashWords(clash: ContractClash): { before: string; title?: string; after: string; name?: string } {
  const time = slotTime(clash);
  switch (clash.kind) {
    case "maintenance":
      return { before: "mirëmbajtjen ", title: `“${clash.title}”`, after: `, ${time}` };
    case "booking": {
      const words = clash.bookingStatus ? ` ${BOOKING_WORDS[clash.bookingStatus]}` : "";
      return {
        before: `një rezervim${words}, ${time}`,
        after: "",
        ...(clash.contactName ? { name: clash.contactName } : {}),
      };
    }
    case "course":
      return { before: `kursin ${clash.title}, ${time}`, after: "" };
    case "school":
      return { before: `orarin e shkollës: ${clash.title}, ${time}`, after: "" };
    case "event":
      return { before: "aktivitetin publik ", title: `“${clash.title}”`, after: `, ${time}` };
    case "contract":
      return { before: `kontratën: ${clash.title}, ${time}`, after: "" };
  }
}

/** The reason kept in the history when a date is left out from its conflict card. */
export function leaveOutReason(clash: ContractClash): string {
  const { before, title = "", after, name } = clashWords(clash);
  return `përplasje me ${before}${title}${after}${name ? ` (${name})` : ""}`;
}

/** "Palestrës 1": a place after "kalendarin e". */
const PLACE_GENITIVE: Record<string, string> = {
  "palestra-1": "Palestrës 1",
  "palestra-2": "Palestrës 2",
  "sporti-i-vogel": "Sportit të Vogël",
  "fusha-2": "Fushës 2",
  "fusha-qytezes": "Fushës së Qytezës",
};

export const placeGenitive = (placeId: string, name: string): string => PLACE_GENITIVE[placeId] ?? name;

/** "1 muaji" / "6 muajve", after "detyrimet e". */
export const monthsOwed = (count: number): string => (count === 1 ? "1 muaji" : `${count} muajve`);

// Toasts

/** As long as the undo stays (spec §2.4). */
const UNDO_DURATION = 8000;
/** The size of the action button, as in Prezenca. */
const ACTION_BUTTON = { actionButton: "h-11! px-3! text-sm!" };
const icon = (Icon: typeof RefreshCw): ReactNode => <Icon aria-hidden="true" className="text-main-ink size-4.5" />;

export function toastDone(message: string): void {
  toast.success(message);
}

/** An action the store refused: the state changed meanwhile. */
export function toastFailed(what: string): void {
  toast.error(`${what} Shikoni hapin e radhës dhe provoni përsëri.`);
}

export function toastMoved(date: IsoDate, to: ContractSlot, onUndo: () => void): void {
  toast.success(`${formatDayMonthSubject(date)} u zhvendos ${movedTo(date, to)}.`, {
    duration: UNDO_DURATION,
    icon: icon(CalendarArrowRight),
    action: { label: "Kthe mbrapsht", onClick: onUndo },
    classNames: ACTION_BUTTON,
  });
}

export function toastLeftOut(date: IsoDate, onUndo: () => void): void {
  toast.success(`${formatDayMonthSubject(date)} u la jashtë kontratës.`, {
    duration: UNDO_DURATION,
    icon: icon(CalendarX2),
    action: { label: "Kthe mbrapsht", onClick: onUndo },
    classNames: ACTION_BUTTON,
  });
}

export function toastRenewal(renewal: Contract): void {
  toast.success(`Rinovimi u përgatit: ${renewal.number}, ${formatPeriod(renewal.from, renewal.to)}.`, {
    icon: icon(RefreshCw),
  });
}

/** "Autorizimi u shënua i marrë.": the first word of the document, with the ending of its gender. */
export function documentReceivedText(document: string): string {
  const [word = document] = document.split(" ");
  return `${word} u shënua ${/a$/.test(word) ? "e" : "i"} marrë.`;
}
