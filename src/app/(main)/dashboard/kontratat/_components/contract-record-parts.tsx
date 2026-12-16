"use client";

import { type ReactNode, useState } from "react";

import { cn } from "cn";
import { ChevronDown, FileCheck, FilePenLine, FileQuestion, FileText, type LucideIcon } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CONTRACT_HISTORY_TEXT, formatActReference, tariffPerHour } from "@/data/qyteza/contracts";
import {
  DEMO_TODAY,
  formatDate,
  formatMoney,
  formatPeriod,
  formatTime,
  formatWeeklyPattern,
} from "@/data/qyteza/format";
import type {
  Contract,
  ContractDocument,
  ContractDocumentKind,
  ContractHistoryAction,
  ContractHistoryEvent,
  QytezaData,
} from "@/data/qyteza/types";

// Documents, facts and history of the record, and the folds that hold them (spec §1.1, §1.5).

/** Open or closed per part, kept while the person moves between contracts. A reload starts again. */
const foldMemory = new Map<string, boolean>();

type FoldProps = {
  /** The key of its memory. */
  name: string;
  title: string;
  /** One muted line beside the title, cut when it is too long. */
  summary: string;
  children: ReactNode;
};

/** A folded part: a full-width row of at least 48px with the title, a summary and a chevron. Its content is not animated. */
export function Fold({ name, title, summary, children }: FoldProps) {
  const [open, setOpen] = useState(() => foldMemory.get(name) ?? false);
  return (
    <Collapsible
      open={open}
      onOpenChange={(next) => {
        foldMemory.set(name, next);
        setOpen(next);
      }}
    >
      <h3>
        <CollapsibleTrigger className="group/fold focus-visible:ring-ring -mx-2 flex min-h-12 w-[calc(100%+--spacing(4))] cursor-pointer items-center gap-3 rounded-lg px-2 text-left outline-none focus-visible:ring-2">
          <span className="shrink-0 text-[1.0625rem] leading-6 font-semibold">{title}</span>
          <span className="text-muted-foreground min-w-0 flex-1 truncate text-[0.9375rem]">{summary}</span>
          <ChevronDown
            aria-hidden="true"
            className="text-main-ink size-4.5 shrink-0 transition-transform duration-200 ease-out group-data-[state=open]/fold:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
      </h3>
      <CollapsibleContent className="pt-1 pb-3">{children}</CollapsibleContent>
    </Collapsible>
  );
}

/** A part that is open from the start: its title with a muted count. */
export function PartTitle({ title, count }: { title: string; count?: string }) {
  return (
    <h3 className="text-[1.0625rem] leading-6 font-semibold">
      {title}
      {count ? (
        <>
          {" "}
          <span className="text-muted-foreground ml-1.5 font-normal">{count}</span>
        </>
      ) : null}
    </h3>
  );
}

// Documents

const DOCUMENT_ICONS: Record<ContractDocumentKind | "party", LucideIcon> = {
  signed: FileCheck,
  draft: FilePenLine,
  party: FileText,
};

/** "3", or "1 nga 2" while one is missing. */
export function documentCount(contract: Contract): string {
  const count = contract.documents.length;
  return contract.missingDocument ? `${count} nga ${count + 1}` : String(count);
}

/** "sot, 16:40" for today, else "9 dhjetor 2026". */
function when(at: string, withTime = false): string {
  if (at.slice(0, 10) === DEMO_TODAY) return `sot, ${formatTime(at)}`;
  return withTime ? `${formatDate(at)}, ${formatTime(at)}` : formatDate(at);
}

/** Where a document comes from: "PDF · 9 dhjetor 2026", or "Shënuar sot, 16:40" when it was marked received here. */
function documentSource(contract: Contract, document: ContractDocument): string {
  const marked = contract.history.findLast(
    ({ action, text }) =>
      action === "document_received" && text === CONTRACT_HISTORY_TEXT.documentReceived(document.name),
  );
  if (marked) return `Shënuar ${when(marked.at, true)}`;
  return `PDF · ${formatDate(document.date)}`;
}

/** Newest first; a missing one is a dashed row at the end. */
export function ContractDocuments({ contract }: { contract: Contract }) {
  if (contract.documents.length === 0 && !contract.missingDocument) {
    return <p className="text-muted-foreground">Ende nuk ka dokumente.</p>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {[...contract.documents].reverse().map((document) => {
        const Icon = DOCUMENT_ICONS[document.kind ?? "party"];
        return (
          <li key={`${document.name}-${document.date}`} className="flex min-h-10 items-center gap-2.5">
            <Icon aria-hidden="true" className="text-main-ink size-4.5 shrink-0" />
            <span className="min-w-0 flex-1">{document.name}</span>
            <span className="text-muted-foreground shrink-0 text-sm">{documentSource(contract, document)}</span>
          </li>
        );
      })}
      {contract.missingDocument ? (
        <li className="border-input text-muted-foreground mt-1 flex min-h-10 items-center gap-2.5 rounded-lg border-[1.5px] border-dashed px-3">
          <FileQuestion aria-hidden="true" className="size-4.5 shrink-0" />
          <span className="min-w-0 flex-1">{contract.missingDocument}</span>
          <span className="shrink-0 text-sm">Mungon</span>
        </li>
      ) : null}
    </ul>
  );
}

// Facts

/** The muted line of the folded facts: "Ilir Tona, 069 000 00 81 · 1 800 lekë në orë". */
export const factsSummary = (contract: Contract): string =>
  `${contract.representative.name}, ${contract.representative.phone} · ${formatMoney(tariffPerHour(contract))} në orë`;

/** Label beside value where there is room, label over value on a phone. */
export function ContractFacts({ state, contract }: { state: QytezaData; contract: Contract }) {
  const place = state.places.find(({ id }) => id === contract.placeId)?.name ?? "";
  const rows: [string, string][] = [
    ["Pala", `${contract.party.name} · ${contract.party.kind}`],
    ["Përfaqësuesi", `${contract.representative.name}, ${contract.representative.phone}`],
    ["Ambienti", place],
    ["Periudha", formatPeriod(contract.from, contract.to)],
    ["Modeli javor", formatWeeklyPattern(contract.weekdays, contract.start, contract.end)],
    ["Tarifa", `${formatMoney(tariffPerHour(contract))} në orë · ${formatMoney(contract.tariffPerDate)} për datë`],
    ["Plani i pagesave", contract.paymentPlan],
  ];
  if (contract.act) {
    rows.push(["Akti i nënshkruar", `${formatActReference(contract.act.reference)}, ${formatDate(contract.act.date)}`]);
  }
  return (
    <div className="@container">
      <dl className="grid gap-y-3 @[22rem]:grid-cols-[9.5rem_minmax(0,1fr)] @[22rem]:gap-x-4 @[22rem]:gap-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-0.5 @[22rem]:col-span-2 @[22rem]:grid-cols-subgrid @[22rem]:gap-0">
            <dt className="text-muted-foreground leading-5.5">{label}</dt>
            <dd className="leading-5.5 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// History

const HISTORY_SHORT: Record<ContractHistoryAction, string> = {
  prepared: "Përgatitur",
  document_requested: "U kërkua një dokument",
  document_received: "U dorëzua një dokument",
  sent_to_check: "Datat u gjeneruan",
  date_moved: "Një datë u zhvendos",
  date_left_out: "Një datë u la jashtë",
  date_restored: "Kthyer mbrapsht",
  approved: "Miratuar",
  activated: "Aktivizuar",
  exception: "Përjashtim",
  renewal_prepared: "Rinovimi u përgatit",
  annex: "Aneks",
};

/** A new version begins with the act and with every annex. */
const startsVersion = ({ action }: ContractHistoryEvent): boolean => action === "activated" || action === "annex";

/** "Datat u gjeneruan sot, 09:12"; for an active contract "Versioni 1 · 1 përjashtim". */
export function historySummary(contract: Contract): string {
  if (contract.status === "active") {
    const version = contract.history.filter(startsVersion).length || 1;
    const exceptions = contract.exceptions.length;
    const extra = exceptions === 0 ? "" : ` · ${exceptions === 1 ? "1 përjashtim" : `${exceptions} përjashtime`}`;
    return `Versioni ${version}${extra}`;
  }
  const last = contract.history.at(-1);
  return last ? `${HISTORY_SHORT[last.action]} ${when(last.at, true)}` : "";
}

/** Newest first. With versions, each act and annex is marked with the version it starts. */
export function ContractHistory({ contract, hasVersions }: { contract: Contract; hasVersions: boolean }) {
  let version = 0;
  const events = contract.history.map((event, position) => {
    if (startsVersion(event)) version += 1;
    return { event, position, version: hasVersions && startsVersion(event) ? version : undefined };
  });
  return (
    <ol className="@container flex flex-col gap-2.5">
      {events.reverse().map(({ event, position, version: started }) => (
        <li key={position} className="grid gap-x-4 @[24rem]:grid-cols-[7.5rem_minmax(0,1fr)]">
          <span className="text-muted-foreground order-last text-sm leading-5.5 @[24rem]:order-first @[24rem]:text-[0.9375rem]">
            {capitalizeFirst(when(event.at))}
          </span>
          <p className="min-w-0 leading-5.5 break-words">
            {started ? (
              <span className="bg-tint text-main-ink mr-2 inline-block rounded-md px-1.5 text-sm leading-5.5 font-semibold">
                Versioni {started}
              </span>
            ) : null}
            {event.text} <span className="text-muted-foreground">{event.by}</span>
          </p>
        </li>
      ))}
    </ol>
  );
}

const capitalizeFirst = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** A part of the record: padding and the hairline above it. */
export const partLook = (isDocked: boolean, className?: string): string =>
  cn("border-t", isDocked ? "px-7 py-5" : "px-5 py-4.5 sm:px-7 sm:py-5", className);
