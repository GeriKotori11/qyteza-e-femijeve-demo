"use client";

import { type ElementType, type KeyboardEvent, type ReactNode, useRef, useState } from "react";

import { cn } from "cn";
import { Plus, X } from "lucide-react";
import { flushSync } from "react-dom";

import { actionLook } from "@/components/qyteza/action-look";
import { ChosenFilterLine, FilterMenu, type FilterProps } from "@/components/qyteza/filter-menu";
import { OpenFromLink } from "@/components/qyteza/open-from-link";
import { PageHeader } from "@/components/qyteza/page-header";
import { SearchField } from "@/components/qyteza/search-field";
import { sheetLook } from "@/components/qyteza/sheet-look";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { waitingLines } from "@/data/qyteza/contracts";
import type { NotificationTarget } from "@/data/qyteza/notifications";
import { type QytezaState, useQyteza } from "@/data/qyteza/store";
import type { Contract } from "@/data/qyteza/types";
import { nothingChosen } from "@/lib/filters";

// Docks at the same width as the record of an application.
import { isDockedNow, useIsDocked } from "../../aplikimet/_components/use-is-docked";
import { type ContractFilters, contractFilterBlocks, noContractFilters, SEARCH_ID } from "./contract-filters";
import { ContractRecord } from "./contract-record";
import { NewContractSheet } from "./new-contract-sheet";
import { RECORD_ID, RECORD_TITLE_ID, RENEWAL_BUTTON_ID } from "./record-ids";
import { Season } from "./season";
import { WaitingLines } from "./waiting-lines";
import { WeekView } from "./week-view";

/** The band or row of a contract that is in view: the timeline and the blocks are both on the page, one hidden. */
function contractElement(contractId: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(`[data-contract="${contractId}"]:not([data-renewal])`)].find(
    (element) => element.getClientRects().length > 0,
  );
}

/** The first of the ids that is on the page takes the focus. */
function focusFirst(ids: readonly string[]): void {
  ids
    .map((id) => document.getElementById(id))
    .find((element) => element !== null)
    ?.focus();
}

/** QSK staff: what waits for whom, the season of the sports places, and the record of the open contract beside it. */
export function Kontratat() {
  const state = useQyteza();
  const [filters, setFilters] = useState<ContractFilters>(noContractFilters);
  // Kept by id, so the record stays when a filter hides its band. From 1280px the first contract that waits for the QSK
  // staff is open from the start; narrower nothing opens by itself.
  const [selectedId, setSelectedId] = useState(() => waitingLines(state)[0]?.items[0]?.contract.id);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isNewOpen, setIsNewOpen] = useState(false);
  /** The contract just saved in "Kontratë e re": the focus goes to it when the sheet has closed. */
  const savedIdRef = useRef<string | undefined>(undefined);
  const isDocked = useIsDocked();

  const selected = state.contracts.find(({ id }) => id === selectedId);
  const blocks = contractFilterBlocks(state);
  const filterProps: FilterProps = {
    blocks,
    chosen: filters.chosen,
    onChange: (chosen) => setFilters({ ...filters, chosen }),
    onClear: () => setFilters({ ...filters, chosen: nothingChosen }),
  };

  /** The empty season goes away with its button, so the search takes the focus. */
  function clearFromEmptySeason() {
    flushSync(() => setFilters(noContractFilters));
    document.getElementById(SEARCH_ID)?.focus();
  }

  /** Docked, the record changes at once and keeps its place; narrower, it opens over the page. */
  function open(contractId: string, { isFromKeyboard, isRenewal }: { isFromKeyboard: boolean; isRenewal: boolean }) {
    // Rendered at once, because the title of the new record must exist before it takes the focus.
    flushSync(() => {
      setSelectedId(contractId);
      setIsSheetOpen(!isDocked);
    });
    if (!isDocked) return;
    // The ghost asks for the renewal, so it leads to its button. A click keeps the place in the season.
    if (isRenewal) focusFirst([RENEWAL_BUTTON_ID, RECORD_TITLE_ID]);
    else if (isFromKeyboard) focusFirst([RECORD_TITLE_ID]);
  }

  /** From the waiting lines and the bell. */
  function openFromLink({ id }: NotificationTarget) {
    if (!state.contracts.some((contract) => contract.id === id)) return;
    const isBeside = isDockedNow();
    setSelectedId(id);
    setIsSheetOpen(!isBeside);
    // The sheet takes the focus by itself.
    return isBeside ? [RECORD_TITLE_ID] : undefined;
  }

  /** A contract made in the record (a renewal) becomes the open one, and its title takes the focus. */
  function openPrepared(contractId: string) {
    flushSync(() => setSelectedId(contractId));
    focusFirst([RECORD_TITLE_ID]);
  }

  function backToBand(event: Event) {
    event.preventDefault();
    if (selectedId) contractElement(selectedId)?.focus();
  }

  /** A saved contract becomes the open one. The sheet closes first; the focus follows in `afterNewContract`. */
  function selectSaved(contract: Contract) {
    savedIdRef.current = contract.id;
    setSelectedId(contract.id);
    setIsNewOpen(false);
  }

  /** Docked, the record title takes the focus; narrower, the new band (no second sheet opens by itself). */
  function afterNewContract(event: Event) {
    const savedId = savedIdRef.current;
    savedIdRef.current = undefined;
    if (!savedId) return;
    event.preventDefault();
    if (isDockedNow()) focusFirst([RECORD_TITLE_ID]);
    else contractElement(savedId)?.focus();
  }

  const newButton = (
    <Button variant="outline" className={cn(actionLook.tinted, "gap-2 px-4")} onClick={() => setIsNewOpen(true)}>
      <Plus aria-hidden="true" className="size-4.5" />
      Kontratë e re
    </Button>
  );
  // The week of the place, for the contract the record shows, while its dates are checked (spec §4.2).
  const shownId = isDocked || isSheetOpen ? selectedId : undefined;
  const isChecked = selected?.status === "check" || selected?.status === "approved";
  const weekContract = shownId && isChecked ? selected : undefined;

  return (
    <div className="@container flex flex-col gap-5">
      <OpenFromLink onOpen={openFromLink} />
      <div className="flex flex-col gap-4 @[64rem]:flex-row @[64rem]:items-center @[64rem]:justify-between @[64rem]:gap-6">
        <PageHeader title="Kontratat" aside={<div className="shrink-0 @[64rem]:hidden">{newButton}</div>} />
        <div className="flex gap-2">
          <SearchField
            id={SEARCH_ID}
            className="h-11 min-w-0 flex-1 @[64rem]:w-72.5 @[64rem]:flex-none"
            label="Kërko sipas palës, ambientit ose numrit të kontratës"
            placeholder="Pala, ambienti ose numri"
            value={filters.search}
            onChange={(search) => setFilters({ ...filters, search })}
          />
          <FilterMenu {...filterProps} className="max-sm:px-2.75" labelClassName="hidden sm:inline" />
          <div className="hidden @[64rem]:flex">{newButton}</div>
        </div>
      </div>

      <WaitingLines state={state} />

      <div
        className={cn("grid items-start gap-6 pt-1", isDocked && selected && "xl:grid-cols-[minmax(0,1fr)_28.75rem]")}
      >
        <div className="flex min-w-0 flex-col gap-4">
          <ChosenFilterLine {...filterProps} />
          <Season
            state={state}
            filters={filters}
            selectedId={shownId}
            onSelect={open}
            onClearFilters={clearFromEmptySeason}
          />
          {weekContract ? <WeekView key={weekContract.id} state={state} contract={weekContract} /> : null}
        </div>
        {isDocked && selected ? (
          <aside
            // A new record starts at its top, not where the last one was scrolled to.
            key={selected.id}
            id={RECORD_ID}
            aria-labelledby={RECORD_TITLE_ID}
            onKeyDown={(event) => backToBandOnEscape(event, selected.id)}
            className="bg-card ring-border sticky top-[calc(var(--top-bar-height)+--spacing(5))] hidden max-h-[calc(100dvh-var(--top-bar-height)-(--spacing(10)))] overflow-x-clip overflow-y-auto rounded-2xl shadow-(--shadow-sheet) ring-1 xl:block"
          >
            <ContractRecord
              state={state}
              contract={selected}
              titleId={RECORD_TITLE_ID}
              isDocked
              onSelectContract={openPrepared}
            />
          </aside>
        ) : null}
      </div>

      {selected && !isDocked ? (
        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
          <SheetContent
            showCloseButton={false}
            aria-describedby={undefined}
            className={cn(sheetLook.content, "overflow-y-auto")}
            onCloseAutoFocus={backToBand}
          >
            <ContractRecord
              state={state}
              contract={selected}
              titleId={RECORD_TITLE_ID}
              Title={SheetTitle}
              isDocked={false}
              onSelectContract={openPrepared}
              closeButton={
                <SheetClose asChild>
                  <Button aria-label="Mbyll" className={sheetLook.close} data-play="" size="icon-lg" variant="ghost">
                    <X className="icon-nudge size-5" />
                  </Button>
                </SheetClose>
              }
            />
          </SheetContent>
        </Sheet>
      ) : null}

      <NewContractSheet
        state={state}
        open={isNewOpen}
        onOpenChange={setIsNewOpen}
        onSaved={selectSaved}
        onCloseAutoFocus={afterNewContract}
      />
    </div>
  );
}

/** Escape leads from the docked record back to its band, as closing the sheet does. */
function backToBandOnEscape(event: KeyboardEvent<HTMLElement>, contractId: string) {
  // The dialogs of the record send their keys here too, although they stand outside it in the page.
  if (event.key !== "Escape" || !event.currentTarget.contains(event.target as Node)) return;
  contractElement(contractId)?.focus();
}

/** What the record area gives to the record. */
export type ContractRecordProps = {
  state: QytezaState;
  contract: Contract;
  /** The id of the title: the docked record is labelled by it, and a choice from the keyboard or a link focuses it. */
  titleId: string;
  /** `SheetTitle` in the sheet, so the dialog has its name; an `h2` when docked. */
  Title?: ElementType<{ id?: string; className?: string; tabIndex?: number; children: ReactNode }>;
  /** True beside the season (from 1280px), false in the sheet over the page. */
  isDocked: boolean;
  /** Only in the sheet: its close button, at the top right of the head. */
  closeButton?: ReactNode;
  /** Opens another contract in the record: a renewal prepared there becomes the open one. */
  onSelectContract: (contractId: string) => void;
};
