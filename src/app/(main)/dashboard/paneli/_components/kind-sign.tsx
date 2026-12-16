import { cn } from "cn";

import type { EntryKind } from "@/data/qyteza/types";

// The symbols of the calendar, so a kind looks the same there and here.
import { KIND_ICONS } from "../../ambientet/_components/entry-marks";
import { KIND_FILLS } from "./kind-look";

/** The colour and the symbol of a kind. Its word always stands beside it. */
export function KindSign({ kind, className }: { kind: EntryKind; className?: string }) {
  const Icon = KIND_ICONS[kind];
  return (
    <span
      aria-hidden="true"
      className={cn("grid size-5.5 shrink-0 place-items-center rounded-[0.4375rem]", KIND_FILLS[kind], className)}
    >
      <Icon className="size-3.5" strokeWidth={2.25} />
    </span>
  );
}
