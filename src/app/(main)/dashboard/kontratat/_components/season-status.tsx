import { cn } from "cn";
import { CalendarSearch, FileCheck, FilePenLine, type LucideIcon, Stamp } from "lucide-react";

import { contractConflicts, isEnding, RENEWAL_GHOST_TEXT } from "@/data/qyteza/contracts";
import {
  formatDayMonth,
  formatPeriod,
  formatTimeRange,
  formatWeekdaysShort,
  formatWeeklyPattern,
} from "@/data/qyteza/format";
import { CONTRACT_STATUS_LABELS, type Contract, type ContractStatus, type QytezaData } from "@/data/qyteza/types";

/** The state is the icon and the word, never a colour: the ground of a contract is the same in every status. */
export const CONTRACT_STATUS_ICONS: Record<ContractStatus, LucideIcon> = {
  preparation: FilePenLine,
  check: CalendarSearch,
  approved: Stamp,
  active: FileCheck,
};

const conflictCount = (count: number): string => (count === 1 ? "1 konflikt" : `${count} konflikte`);

/** The status with what matters most about it now (spec §1.2): "Në kontroll · 2 konflikte", "Aktive · mbaron më 31 dhjetor". */
export function contractStatusText(state: QytezaData, contract: Contract): string {
  const label = CONTRACT_STATUS_LABELS[contract.status];
  const conflicts = contractConflicts(state, contract).length;
  switch (contract.status) {
    case "preparation":
      if (contract.missingDocument) return `${label} · mungon 1 dokument`;
      return contract.renewalOf ? `${label} · rinovim` : label;
    case "check":
      return `${label} · ${conflicts > 0 ? conflictCount(conflicts) : "pa konflikte"}`;
    case "approved":
      return conflicts > 0 ? `${label} · ${conflictCount(conflicts)}` : label;
    case "active":
      return isEnding(contract) ? `${label} · mbaron më ${formatDayMonth(contract.to)}` : label;
  }
}

/** Icon and words in one line that wraps and never truncates. */
export function ContractStatusLine({
  state,
  contract,
  className,
  iconClassName,
}: {
  state: QytezaData;
  contract: Contract;
  className?: string;
  iconClassName?: string;
}) {
  const Icon = CONTRACT_STATUS_ICONS[contract.status];
  return (
    <span className={cn("flex items-start gap-1.5", className)}>
      <Icon aria-hidden="true" className={cn("text-main-ink mt-0.5 size-4 shrink-0", iconClassName)} />
      <span>{contractStatusText(state, contract)}</span>
    </span>
  );
}

/** "mër e die 10:00–11:30", the line under the name on a band. */
export const shortPattern = ({ weekdays, start, end }: Contract): string =>
  `${formatWeekdaysShort(weekdays)} ${formatTimeRange(start, end)}`;

const lowerFirst = (text: string): string => text.charAt(0).toLowerCase() + text.slice(1);

/** The accessible name of a band or a row: everything the band shows and the legend explains, in words. */
export function contractName(state: QytezaData, contract: Contract): string {
  const place = state.places.find(({ id }) => id === contract.placeId)?.name ?? "";
  return [
    contract.party.name,
    place,
    lowerFirst(formatWeeklyPattern(contract.weekdays, contract.start, contract.end)),
    formatPeriod(contract.from, contract.to),
    contractStatusText(state, contract),
  ].join(", ");
}

/** The ghost of a renewal that is not prepared yet. Pressing it opens the contract that ends. */
export const renewalName = (contract: Contract): string => `${RENEWAL_GHOST_TEXT}: ${contract.party.name}`;

/** "Rinovimi i volejbollit, ende pa u përgatitur" where the name allows it, else the plain ghost text. */
export function renewalRowText({ party }: Contract): string {
  const club = /^Klubi i (.+)$/.exec(party.name)?.[1];
  return club ? `Rinovimi i ${club}, ende pa u përgatitur` : RENEWAL_GHOST_TEXT;
}

/**
 * The material of a band and of a row, by status (spec §5): active is the full contract ground, check and approved a
 * soft ground with a ring, preparation white with a dashed ring. Hover (fine pointer) takes the ground one step deeper.
 * The frames are inset shadows, so that the focus ring (an outline) and the selected frame never take each other's place.
 */
export const BAND_MATERIALS: Record<ContractStatus, string> = {
  active:
    "[--muted-foreground:var(--on-ground-muted)] bg-[color-mix(in_oklab,var(--main)_24%,var(--card))] pointer-fine:hover:bg-[color-mix(in_oklab,var(--main)_30%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_62%,var(--card))] dark:pointer-fine:hover:bg-[color-mix(in_oklab,var(--main)_68%,var(--card))]",
  check: soft(),
  approved: soft(),
  preparation:
    "[--muted-foreground:var(--on-ground-muted)] bg-card border-[1.5px] border-dashed border-main-ink pointer-fine:hover:bg-[color-mix(in_oklab,var(--main)_5%,var(--card))] dark:pointer-fine:hover:bg-[color-mix(in_oklab,var(--main)_12%,var(--card))]",
};

function soft(): string {
  return "[--muted-foreground:var(--on-ground-muted)] bg-[color-mix(in_oklab,var(--main)_9%,var(--card))] shadow-[inset_0_0_0_1.5px_var(--main-ink)] pointer-fine:hover:bg-[color-mix(in_oklab,var(--main)_14%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))] dark:pointer-fine:hover:bg-[color-mix(in_oklab,var(--main)_28%,var(--card))]";
}

/** The ghost of a renewal: only a dashed outline, it holds nothing yet. */
export const GHOST_MATERIAL =
  "border-[1.5px] border-dashed border-input text-main-ink font-semibold pointer-fine:hover:bg-tint";

/** The open contract: a frame in ink inside the band, over its own ring. */
export const SELECTED_FRAME = "shadow-[inset_0_0_0_2.5px_var(--foreground)]";

/**
 * Focus is an outline outside the band, apart from the selected frame inside it. Colours change at once with a
 * filter (pale) and over 150ms on hover or when the status moves on.
 */
export const BAND_BASE =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid transition-[background-color,border-color,box-shadow] duration-150 ease-out";

/** A band that does not match the search or a filter: pale, still pressable, and whole again under the pointer or focus. */
export const PALE = "opacity-40 focus-visible:opacity-100 pointer-fine:hover:opacity-100";

/** "≠ 2" on the corner of a band or a row. Its meaning is in the accessible name. */
export function ConflictBadge({ count, className }: { count: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-foreground text-background absolute top-1.5 right-1.5 h-5 rounded-full px-1.75 text-xs leading-5 font-bold tabular-nums",
        className,
      )}
    >
      ≠ {count}
    </span>
  );
}
