"use client";

import { useRef, useState } from "react";

import { cn } from "cn";
import { Archive, CalendarX2, ChevronDown, FilePlus2, Pause } from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { QytezaState } from "@/data/qyteza/store";
import type { Contract } from "@/data/qyteza/types";

import { comingDates, ExceptionDialog } from "./exception-dialog";

const item = "min-h-10 gap-2.5 px-2.5 text-base pointer-coarse:min-h-11 [&_svg:not([class*='size-'])]:size-4.5";
/** Readable, only quieter: they show what the client's step holds. */
const notHere = `${item} text-muted-foreground data-disabled:opacity-100`;

/**
 * "Ndrysho kontratën ▾" (spec §2.3): the exception works; annex, suspension and closing are shown disabled under "Jo në
 * këtë demo", so the client's step "Ndryshim ose mbyllje" is seen whole without pretending it works.
 */
export function ContractMenu({
  state,
  contract,
  className,
}: {
  state: QytezaState;
  contract: Contract;
  className?: string;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // A new key at every opening, so the dialog starts empty.
  const [openings, setOpenings] = useState(0);
  const canAddException = comingDates(state, contract).length > 0;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button ref={triggerRef} size="lg" variant="outline" className={cn(actionLook.tinted, "gap-2", className)}>
            Ndrysho kontratën
            <ChevronDown aria-hidden="true" className="size-4.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          sideOffset={8}
          className="w-auto min-w-65 rounded-xl p-1.5"
          // The dialog takes the focus; the menu must not pull it back to its button.
          onCloseAutoFocus={(event) => {
            if (isDialogOpen) event.preventDefault();
          }}
        >
          <DropdownMenuItem
            className={canAddException ? item : notHere}
            disabled={!canAddException}
            onSelect={() => {
              setOpenings((count) => count + 1);
              setIsDialogOpen(true);
            }}
          >
            <CalendarX2 aria-hidden="true" className="text-main-ink" />
            {canAddException ? "Shto përjashtim" : "Shto përjashtim (asnjë datë e ardhshme)"}
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuLabel className="text-muted-foreground px-2.5 pt-1 pb-0.5 text-sm font-medium">
            Jo në këtë demo
          </DropdownMenuLabel>
          <DropdownMenuItem className={notHere} disabled>
            <FilePlus2 aria-hidden="true" />
            Shto aneks
          </DropdownMenuItem>
          <DropdownMenuItem className={notHere} disabled>
            <Pause aria-hidden="true" />
            Pezullo kontratën
          </DropdownMenuItem>
          <DropdownMenuItem className={notHere} disabled>
            <Archive aria-hidden="true" />
            Mbyll kontratën
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ExceptionDialog
        key={openings}
        state={state}
        contract={contract}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onCloseFocus={() => triggerRef.current?.focus()}
      />
    </>
  );
}
