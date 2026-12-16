import type { ReactNode } from "react";

import Link from "next/link";

import { cn } from "cn";
import { ClipboardList, Ticket } from "lucide-react";

import { formatDayMonth } from "@/data/qyteza/format";
import { type Waiting, type WaitingItem, waitingFor } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";

import motion from "./motion.module.css";
import { LinkChevron } from "./panel-card";
import { counted, formatSince, plural } from "./texts";
import { turn, useEnter } from "./use-enter";

/** Who things wait for, because the management acts by asking a person. No filter of the page changes this row. */
export function WaitingRow() {
  const { reception, finance, staff, families } = waitingFor(useQyteza());
  const enter = useEnter<HTMLElement>();

  return (
    <section
      {...enter}
      aria-label="Kë pret puna"
      className="grid gap-x-6 gap-y-6 @lg:grid-cols-2 @4xl:grid-cols-[repeat(4,auto)] @4xl:justify-between"
    >
      <Holder name="Recepsioni" href="/dashboard/ambientet" items={reception.items} {...receptionText(reception)} />
      <Holder name="Financa" href="/dashboard/pagesat" items={finance.items} {...financeText(finance)} />
      <Holder name="Stafi i Qytezës" href="/dashboard/aplikimet" items={staff.items} {...staffText(staff)} />
      <Holder
        name="Familjet dhe qytetarët"
        href="/dashboard/aplikimet"
        items={families.items}
        {...familiesText(families)}
      />
    </section>
  );
}

type HolderText = { what?: string; details: ReactNode[] };
type HolderProps = HolderText & { name: string; href: string; items: WaitingItem[] };

/** One symbol for each thing, up to here. */
const SHOWN = 8;

function Holder({ name, href, items, what, details }: HolderProps) {
  const rest = items.length - SHOWN;
  return (
    <div className="relative min-w-0 text-[0.9375rem] leading-5">
      <h2 className="text-main-ink text-xl leading-6 font-bold">
        {/* The whole block is the target, the name is the link. */}
        <Link
          href={href}
          prefetch={false}
          data-play=""
          className="focus-visible:after:ring-ring inline-flex items-center gap-1 underline-offset-4 outline-none after:absolute after:-inset-2 after:rounded-lg hover:underline focus-visible:after:ring-2"
        >
          {name}
          <LinkChevron className="size-4.5" />
        </Link>
      </h2>
      {items.length > 0 ? (
        <div aria-hidden="true" className="my-2 flex gap-1">
          {items.slice(0, SHOWN).map((item, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the things are only counted here
            <ItemSign key={index} {...item} order={index} />
          ))}
          {rest > 0 ? <span className="text-main-ink ml-1 self-center font-semibold">+{rest}</span> : null}
        </div>
      ) : null}
      {what ? <p className="font-semibold">{what}</p> : <p className="text-muted-foreground mt-2">Asgjë në pritje.</p>}
      {details.map((detail, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the lines have a fixed order
        <p key={index} className="text-muted-foreground">
          {detail}
        </p>
      ))}
    </div>
  );
}

function ItemSign({ kind, isToday, order }: WaitingItem & { order: number }) {
  const Icon = kind === "booking" ? Ticket : ClipboardList;
  return (
    <span
      style={turn(order)}
      className={cn(
        motion.sign,
        "grid size-7.5 shrink-0 place-items-center rounded-[0.5625rem]",
        isToday ? "bg-main text-(--main-foreground)" : "bg-tint text-main-ink",
      )}
    >
      <Icon className="size-4.25" />
    </span>
  );
}

const only = (...lines: (ReactNode | false | undefined)[]): ReactNode[] => lines.filter(Boolean);
const list = (...parts: (string | false)[]): string | undefined => parts.filter(Boolean).join(", ") || undefined;

/** "njëri sonte, ora 19:00". `one` is the subject for a single one among several. */
function todayText(starts: string[], all: number, one: string): ReactNode {
  const [first] = starts;
  if (!first) return false;
  const isSingle = starts.length === 1;
  const time = isSingle ? `${first >= "18:00" ? "sonte" : "sot"}, ora ${first}` : `sot, i pari në orën ${first}`;
  return (
    <>
      {isSingle ? all > 1 && `${one} ` : `${starts.length} `}
      <em className="text-foreground font-semibold not-italic">{time}</em>
    </>
  );
}

function receptionText({ bookings, today }: Waiting["reception"]): HolderText {
  return {
    what: bookings > 0 ? `${plural(bookings, "rezervim", "rezervime")} për konfirmim` : undefined,
    details: only(todayText(today, bookings, "njëri")),
  };
}

function financeText({ bookings, registrations, today, oldest }: Waiting["finance"]): HolderText {
  const all = bookings + registrations;
  const what = list(
    bookings > 0 && plural(bookings, "rezervim", "rezervime"),
    registrations > 0 && plural(registrations, "regjistrim", "regjistrime"),
  );
  return {
    what: what && `${what} për verifikim`,
    details: only(
      todayText(today, all, "një rezervim"),
      oldest && (all === 1 ? formatSince(oldest) : `më e vjetra ${formatSince(oldest)}`),
    ),
  };
}

function staffText({ toReview, arrivedToday, toConfirm, offers }: Waiting["staff"]): HolderText {
  const places = offers.reduce((sum, offer) => sum + offer.places, 0);
  const [first] = offers;
  const offer =
    first &&
    `${plural(places, "vend", "vende")} për t’u ofruar${offers.length === 1 ? `, ${first.title}` : ` në ${offers.length} grupe`}`;
  const what = list(
    toReview > 0 && `${plural(toReview, "aplikim", "aplikime")} për shqyrtim`,
    toConfirm > 0 &&
      (toReview > 0
        ? counted(toConfirm, "për konfirmim")
        : `${plural(toConfirm, "aplikim", "aplikime")} për konfirmim`),
  );
  return {
    what: what ?? offer,
    details: only(
      arrivedToday > 0 && `${plural(arrivedToday, "prej tyre ka ardhur", "prej tyre kanë ardhur")} sot`,
      what && offer,
    ),
  };
}

function familiesText(families: Waiting["families"]): HolderText {
  const { information, informationSince, offers, offerUntil, registrationPayments, bookingPayments } = families;
  const payments = registrationPayments + bookingPayments;
  return {
    what: list(
      information > 0 && plural(information, "plotësim", "plotësime"),
      offers > 0 && plural(offers, "ofertë", "oferta"),
      payments > 0 && plural(payments, "pagesë", "pagesa"),
    ),
    details: only(
      offerUntil && `${offers === 1 ? "oferta" : "oferta e parë"} deri më ${formatDayMonth(offerUntil)}`,
      informationSince && `${information === 1 ? "plotësimi" : "plotësimi i parë"} ${formatSince(informationSince)}`,
    ),
  };
}
