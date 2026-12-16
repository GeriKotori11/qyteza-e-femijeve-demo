"use client";

import type { ReactNode } from "react";

import { FilePenLine } from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SEASON_FROM, SEASON_TO, type SeasonBand, seasonPlaces } from "@/data/qyteza/contracts";
import { formatMonthYear } from "@/data/qyteza/format";
import type { QytezaData } from "@/data/qyteza/types";

import { type ContractFilters, isPlaceShown, matchesContract, narrowing, noMatchTexts } from "./contract-filters";
import { SeasonBlocks } from "./season-blocks";
import { SeasonTimeline, type SeasonViewProps } from "./season-timeline";

export const SEASON_TITLE_ID = "sezoni";

type SeasonProps = {
  state: QytezaData;
  filters: ContractFilters;
  selectedId?: string;
  onSelect: SeasonViewProps["onSelect"];
  /** The button of the empty season: clears what narrows it. */
  onClearFilters: () => void;
};

/**
 * "Sezoni shtator 2026 – qershor 2027". From 40rem of its own width the timeline of drawing C, narrower one block per
 * place. Only "Ambienti" takes places away; the search and "Gjendja" make the bands pale in the timeline and leave the
 * rows out in the blocks.
 */
export function Season({ state, filters, selectedId, onSelect, onClearFilters }: SeasonProps) {
  // In the order of the calendar of places, a place without contracts after the others: there is nothing to do there.
  const places = seasonPlaces(state)
    .filter(({ place }) => isPlaceShown(filters, place.id))
    .sort((a, b) => Number(a.contracts === 0) - Number(b.contracts === 0));
  const { hasSearch, hasChosen } = narrowing(state, filters);
  const isNarrowed = hasSearch || hasChosen;
  const isMatch = (band: SeasonBand) => matchesContract(state, band.contract, filters);
  const hasMatch = places.some(({ bands }) => bands.some(isMatch));
  const view = { state, places, isMatch, selectedId, onSelect };

  return (
    <section aria-labelledby={SEASON_TITLE_ID} className="@container/season min-w-0">
      <h2 id={SEASON_TITLE_ID} className="px-1 text-[1.0625rem] leading-6 font-semibold">
        Sezoni
        <span className="text-muted-foreground ml-2 font-normal">
          {formatMonthYear(SEASON_FROM)} – {formatMonthYear(SEASON_TO)}
        </span>
      </h2>

      {state.contracts.length === 0 ? (
        <SeasonEmpty title="Ende nuk ka kontrata." text="Krijoni të parën me “Kontratë e re”." />
      ) : !hasMatch ? (
        <SeasonEmpty
          title={noMatchTexts(hasSearch, hasChosen).title}
          text="Kërkohet te pala, përfaqësuesi, ambienti dhe numri i kontratës."
        >
          <EmptyContent>
            <Button variant="outline" className={actionLook.tinted} onClick={onClearFilters}>
              {noMatchTexts(hasSearch, hasChosen).button}
            </Button>
          </EmptyContent>
        </SeasonEmpty>
      ) : (
        <>
          <div className="hidden @[40rem]/season:block">
            <SeasonTimeline {...view} />
          </div>
          <div className="@[40rem]/season:hidden">
            <SeasonBlocks {...view} isNarrowed={isNarrowed} />
          </div>
        </>
      )}
    </section>
  );
}

function SeasonEmpty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <Empty className="gap-6 py-16">
      <EmptyHeader className="max-w-md gap-3">
        <span className="bg-tint text-main-ink mb-2 grid size-16 place-items-center rounded-(--radius-tile)">
          <FilePenLine aria-hidden="true" className="size-8" />
        </span>
        <EmptyTitle className="display text-2xl text-balance">{title}</EmptyTitle>
        <EmptyDescription className="text-base">{text}</EmptyDescription>
      </EmptyHeader>
      {children}
    </Empty>
  );
}
