import { cn } from "cn";

import type { MarkCounts } from "@/data/qyteza/selectors";
import type { AttendanceMark } from "@/data/qyteza/types";

const COUNTERS: readonly { mark: AttendanceMark; label: string }[] = [
  { mark: "present", label: "Të pranishëm" },
  { mark: "absent", label: "Mungesa" },
  { mark: "excused", label: "Të justifikuara" },
];

/**
 * What is still missing comes first, large, in the same dashed ring an unmarked child has. On a phone it is the only count
 * shown, because the discs above show the rest.
 */
export function MarkCounters({ counts }: { counts: MarkCounts }) {
  return (
    <dl className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 @max-2xl:shrink-0">
      <div className="flex items-center gap-2.5 font-semibold">
        <dt className="order-2 whitespace-nowrap">Pa shënuar</dt>
        <dd
          className={cn(
            "grid h-11 min-w-11 place-items-center rounded-full border-2 px-2 text-xl transition-colors duration-200 ease-out",
            counts.unmarked > 0 ? "border-muted-foreground border-dashed" : "bg-tint text-main-ink border-transparent",
          )}
        >
          {counts.unmarked}
        </dd>
      </div>
      {COUNTERS.filter(({ mark }) => counts[mark] > 0).map(({ mark, label }) => (
        <div
          key={mark}
          className="text-muted-foreground flex gap-1.5 text-[0.9375rem] whitespace-nowrap @max-2xl:sr-only"
        >
          <dt>{label}</dt>
          <dd className="text-foreground font-semibold">{counts[mark]}</dd>
        </div>
      ))}
    </dl>
  );
}
