"use client";

import { cn } from "cn";
import { Plus } from "lucide-react";

import { RENEWAL_GHOST_TEXT, type SeasonBand } from "@/data/qyteza/contracts";
import { formatPeriod } from "@/data/qyteza/format";
import { moveFocus } from "@/lib/move-focus";

import {
  BAND_BASE,
  BAND_MATERIALS,
  ConflictBadge,
  ContractStatusLine,
  contractName,
  GHOST_MATERIAL,
  renewalName,
  renewalRowText,
  SELECTED_FRAME,
  shortPattern,
} from "./season-status";
import type { SeasonViewProps } from "./season-timeline";

/** The contracts by start, each renewal ghost right after the contract it renews. */
function rowsInOrder(bands: readonly SeasonBand[]): SeasonBand[] {
  const contracts = bands
    .filter((band) => band.kind === "contract")
    .sort((a, b) => (a.contract.from < b.contract.from ? -1 : a.contract.from > b.contract.from ? 1 : 0));
  return contracts.flatMap((band) => [
    band,
    ...bands.filter((other) => other.kind === "renewal" && other.contract.id === band.contract.id),
  ]);
}

const plural = (count: number) => (count === 1 ? "1 kontratë" : `${count} kontrata`);

/**
 * The season under 40rem: one block per place, a row per contract on the same material as its band (spec §4.1). Rows
 * that do not match are left out, and so is a place without a match. Every row says its state in words, so there is no
 * legend and no line of today.
 */
export function SeasonBlocks({
  state,
  places,
  isMatch,
  isNarrowed,
  selectedId,
  onSelect,
}: SeasonViewProps & { isNarrowed: boolean }) {
  const blocks = places
    .map((row) => ({ ...row, rows: rowsInOrder(row.bands).filter(isMatch) }))
    .filter(({ rows }) => !isNarrowed || rows.length > 0);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys only add to the buttons inside
    <div className="mt-4 flex flex-col gap-5.5" onKeyDown={(event) => moveFocus(event, "[data-contract]")}>
      {blocks.map(({ place, contracts, rows }) => {
        const nameId = `blloku-${place.id}`;
        return (
          <section key={place.id} aria-labelledby={nameId}>
            <h3 className="flex items-baseline justify-between gap-3 px-0.5 pb-2 leading-5">
              <span id={nameId} className="font-semibold">
                {place.name}
              </span>
              {contracts > 0 ? (
                <span className="text-muted-foreground text-sm font-normal">{plural(contracts)}</span>
              ) : null}
            </h3>
            {rows.length === 0 ? (
              <p className="text-muted-foreground px-0.5">Pa kontrata</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {rows.map((band) => (
                  <li key={`${band.kind}-${band.contract.id}`}>
                    {band.kind === "renewal" ? (
                      <RenewalRow band={band} onSelect={onSelect} />
                    ) : (
                      <ContractRow
                        band={band}
                        state={state}
                        isSelected={band.contract.id === selectedId}
                        onSelect={onSelect}
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

const ROW = "relative flex w-full flex-col rounded-xl px-3 py-2.5 text-left leading-5";

function ContractRow({
  band,
  state,
  isSelected,
  onSelect,
}: {
  band: Extract<SeasonBand, { kind: "contract" }>;
  state: SeasonViewProps["state"];
  isSelected: boolean;
  onSelect: SeasonViewProps["onSelect"];
}) {
  const { contract, conflicts } = band;
  return (
    <button
      type="button"
      data-contract={contract.id}
      aria-label={contractName(state, contract)}
      aria-pressed={isSelected}
      onClick={(event) => onSelect(contract.id, { isFromKeyboard: event.detail === 0, isRenewal: false })}
      className={cn(BAND_BASE, ROW, "min-h-16", BAND_MATERIALS[contract.status], isSelected && SELECTED_FRAME)}
    >
      <span className={cn("text-[0.9375rem] font-semibold", conflicts > 0 && "pr-11")}>{contract.party.name}</span>
      <span className="text-muted-foreground text-sm">
        {shortPattern(contract)} · {formatPeriod(contract.from, contract.to)}
      </span>
      <ContractStatusLine
        state={state}
        contract={contract}
        className="mt-1 text-sm font-medium"
        iconClassName="size-3.75"
      />
      {conflicts > 0 ? <ConflictBadge count={conflicts} className="top-2.5 right-2.5" /> : null}
    </button>
  );
}

function RenewalRow({
  band,
  onSelect,
}: {
  band: Extract<SeasonBand, { kind: "renewal" }>;
  onSelect: SeasonViewProps["onSelect"];
}) {
  const { contract } = band;
  const text = renewalRowText(contract);
  return (
    <button
      type="button"
      data-contract={contract.id}
      data-renewal=""
      aria-label={renewalName(contract)}
      onClick={(event) => onSelect(contract.id, { isFromKeyboard: event.detail === 0, isRenewal: true })}
      className={cn(BAND_BASE, ROW, GHOST_MATERIAL, "min-h-13 flex-row items-center gap-2 text-[0.9375rem]")}
    >
      <Plus aria-hidden="true" className="size-4.25 shrink-0" strokeWidth={2.4} />
      <span>
        {text}
        {/* Where the name does not shorten, it stands under the words. */}
        {text === RENEWAL_GHOST_TEXT ? (
          <span className="text-muted-foreground block text-sm font-normal">{contract.party.name}</span>
        ) : null}
      </span>
    </button>
  );
}
