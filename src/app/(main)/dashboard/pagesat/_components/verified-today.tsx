import { Check } from "lucide-react";

import { formatMoney, formatTime } from "@/data/qyteza/format";
import type { VerifiedPayment } from "@/data/qyteza/payments";

import { rowId, VERIFIED_ID } from "./payment-texts";

/** What is done steps back: one quiet line for each, newest first. */
export function VerifiedToday({ payments }: { payments: VerifiedPayment[] }) {
  return (
    <section
      aria-labelledby={VERIFIED_ID}
      data-row={VERIFIED_ID}
      className="grid gap-x-6 gap-y-1.5 border-t pt-3.5 text-[0.9375rem] @4xl:grid-cols-[auto_minmax(0,1fr)]"
    >
      <h2 id={VERIFIED_ID} tabIndex={-1} className="leading-6 font-semibold outline-none">
        Verifikuar sot<span className="text-muted-foreground ml-2 font-normal">{payments.length}</span>
      </h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {payments.map(({ id, at, payer, reference, amount }) => (
          <li
            key={id}
            id={rowId(id)}
            className="text-muted-foreground focus:bg-tint flex items-start gap-2 rounded-md leading-6 outline-none"
          >
            <Check aria-hidden="true" className="text-main-ink mt-1 size-4 shrink-0" strokeWidth={2.25} />
            <time dateTime={at}>{formatTime(at)}</time>
            <span className="flex min-w-0 flex-wrap gap-x-2">
              <span className="text-foreground font-medium">{payer}</span>{" "}
              <span className="whitespace-nowrap">
                {reference} · {formatMoney(amount)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
