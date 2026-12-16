"use client";

import { ContractConflicts } from "./conflict-card";
import { RecordHead } from "./contract-record-head";
import { RecordNextStep } from "./contract-record-next";
import {
  ContractDocuments,
  ContractFacts,
  ContractHistory,
  documentCount,
  Fold,
  factsSummary,
  historySummary,
  PartTitle,
  partLook,
} from "./contract-record-parts";
import { ContractDates } from "./date-months";
import type { ContractRecordProps } from "./kontratat";

/**
 * The record of one contract, beside the season from 1280px and in a sheet narrower. The parts follow the status
 * (spec §1.1): what is the work now is open, the rest is folded at the end.
 */
export function ContractRecord({
  state,
  contract,
  titleId,
  Title = "h2",
  isDocked,
  closeButton,
  onSelectContract,
}: ContractRecordProps) {
  const { status } = contract;
  const part = partLook(isDocked);

  return (
    <div className="flex flex-col text-[0.9375rem] leading-5.5">
      <RecordHead
        state={state}
        contract={contract}
        titleId={titleId}
        Title={Title}
        isDocked={isDocked}
        closeButton={closeButton}
      />
      <RecordNextStep state={state} contract={contract} isDocked={isDocked} onSelectContract={onSelectContract} />

      {status === "preparation" ? (
        <div className={part}>
          <PartTitle title="Dokumentet" count={documentCount(contract)} />
          <div className="mt-2">
            <ContractDocuments contract={contract} />
          </div>
        </div>
      ) : null}

      <ContractConflicts state={state} contract={contract} isDocked={isDocked} className={part} />

      <div className={part}>
        {/* "Shfaq … muaj" starts folded for every contract. */}
        <ContractDates key={contract.id} state={state} contract={contract} />
      </div>

      {status === "active" ? (
        <div className={part}>
          <PartTitle title="Të dhënat" />
          <div className="mt-2.5">
            <ContractFacts state={state} contract={contract} />
          </div>
        </div>
      ) : null}

      <div className={partLook(isDocked, "py-2 sm:py-2")}>
        {status === "active" ? null : (
          <Fold name="te-dhenat" title="Të dhënat" summary={factsSummary(contract)}>
            <ContractFacts state={state} contract={contract} />
          </Fold>
        )}
        {status === "preparation" ? null : (
          <Fold name="dokumentet" title="Dokumentet" summary={documentCount(contract)}>
            <ContractDocuments contract={contract} />
          </Fold>
        )}
        {status === "active" ? (
          <Fold name="versionet" title="Versionet dhe ndryshimet" summary={historySummary(contract)}>
            <ContractHistory contract={contract} hasVersions />
          </Fold>
        ) : (
          <Fold name="historiku" title="Historiku" summary={historySummary(contract)}>
            <ContractHistory contract={contract} hasVersions={false} />
          </Fold>
        )}
      </div>
    </div>
  );
}
