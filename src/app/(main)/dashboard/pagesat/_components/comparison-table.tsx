import { cn } from "cn";

import type { FinancePayment } from "@/data/qyteza/payments";

import { PairSign, Reference } from "./match-mark";
import { comparePayment } from "./payment-texts";

const apart = "rounded-lg shadow-[inset_0_0_0_1.5px_var(--main-ink)]";

/** What is owed beside what arrived, line by line. A line that matches is one piece, the others stand apart. */
export function ComparisonTable({ payment }: { payment: FinancePayment }) {
  const fields = comparePayment(payment);
  const isOnStatement = payment.match.line !== undefined;

  return (
    <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-1.5 text-left text-[0.9375rem] leading-5 sm:text-base">
      <colgroup>
        <col className="w-19 sm:w-21" />
        <col />
        <col className="w-8" />
        <col />
      </colgroup>
      <thead>
        <tr className="text-[0.9375rem] leading-5">
          <td />
          <th scope="col" className="px-3 font-semibold">
            Detyrimi
          </th>
          <td />
          <th scope="col" className="px-3 font-semibold">
            Në ekstrakt
          </th>
        </tr>
      </thead>
      <tbody>
        {fields.map(({ label, owed, paid, isSame }, index) => {
          const isAmount = label === "Shuma";
          const isReference = label === "Referenca";
          const value = cn("px-3 py-2", isAmount ? "display h-14 text-xl sm:text-2xl" : "h-10.5 font-medium");
          return (
            <tr key={label}>
              <th scope="row" className="text-muted-foreground pr-2 text-[0.9375rem] font-normal">
                {label}
              </th>
              <td className={cn(value, isSame ? "bg-tint rounded-l-lg" : apart, isSame === null && "shadow-none")}>
                {isReference ? <Reference value={owed} other={paid} /> : owed}
              </td>
              {isOnStatement ? (
                <>
                  <td className={cn(isSame && "bg-tint")}>
                    {isSame === null ? null : (
                      <span className="grid place-items-center">
                        <PairSign isSame={isSame} className="size-5" />
                      </span>
                    )}
                  </td>
                  <td className={cn(value, isSame ? "bg-tint rounded-r-lg" : apart, isSame === null && "shadow-none")}>
                    {isReference && paid ? <Reference value={paid} other={owed} /> : paid}
                  </td>
                </>
              ) : null}
              {!isOnStatement && index === 0 ? (
                <>
                  <td rowSpan={fields.length} />
                  <td
                    rowSpan={fields.length}
                    className="text-muted-foreground border-input rounded-2xl border-[1.5px] border-dashed px-3 text-[0.9375rem]"
                  >
                    Pagesa nuk është ende në ekstrakt.
                  </td>
                </>
              ) : null}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
