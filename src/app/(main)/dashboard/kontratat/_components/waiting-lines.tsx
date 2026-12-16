"use client";

import { Fragment } from "react";

import Link from "next/link";

import { type LucideIcon, Stamp, UserRound, UsersRound } from "lucide-react";

import { linkTo } from "@/components/qyteza/open-from-link";
import { type ContractWaiter, type WaitingGroup, waitingLines } from "@/data/qyteza/contracts";
import type { QytezaData } from "@/data/qyteza/types";

export const CONTRACTS_PAGE = "/dashboard/kontratat";

const WAITER_ICONS: Record<ContractWaiter, LucideIcon> = {
  staff: UserRound,
  authorised: Stamp,
  party: UsersRound,
};

/**
 * What waits for whom, in three sentences above the season: always the three, the soonest contract first. Never
 * filtered. A name opens the contract through the address (`?hap=`), as a line of the bell does.
 */
export function WaitingLines({ state }: { state: QytezaData }) {
  return (
    <ul aria-label="Kë presin kontratat" className="flex flex-col">
      {waitingLines(state).map((group) => (
        <WaitingLine key={group.waiter} group={group} />
      ))}
    </ul>
  );
}

function WaitingLine({ group }: { group: WaitingGroup }) {
  const Icon = WAITER_ICONS[group.waiter];
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-2.5 gap-y-0.5 py-2 leading-5 @[48rem]:grid-cols-[2rem_12.5rem_minmax(0,1fr)] @[48rem]:px-2 @[48rem]:py-1.75">
      <span aria-hidden="true" className="bg-tint text-main-ink grid size-8 place-items-center rounded-(--radius-tile)">
        <Icon className="size-4.25" />
      </span>
      <span className="font-semibold">{group.label}</span>
      {group.items.length === 0 ? (
        <span className="text-muted-foreground col-start-2 @[48rem]:col-start-3">Asgjë në pritje.</span>
      ) : (
        <span className="col-start-2 flex flex-col gap-1 @[48rem]:col-start-3 @[48rem]:block">
          {group.items.map(({ contract, text }, index) => (
            <Fragment key={contract.id}>
              {index > 0 ? (
                <span aria-hidden="true" className="hidden @[48rem]:inline">
                  {" · "}
                </span>
              ) : null}
              <span className="block @[48rem]:inline">
                <Link
                  prefetch={false}
                  replace
                  scroll={false}
                  href={linkTo(CONTRACTS_PAGE, { id: contract.id })}
                  className="text-main-ink decoration-main-ink/35 hover:decoration-main-ink focus-visible:ring-ring rounded-sm font-semibold underline decoration-[1.5px] underline-offset-4 transition-[text-decoration-color] duration-150 ease-out outline-none focus-visible:ring-2"
                >
                  {contract.party.name}
                </Link>
                : {text}
              </span>
            </Fragment>
          ))}
        </span>
      )}
    </li>
  );
}
