import { cn } from "cn";

import type { BookingStatus, EntryKind } from "@/data/qyteza/types";

import { BOOKING_MARKS } from "./entry-marks";

const onGround = "[--muted-foreground:var(--on-ground-muted)]";

/** Warm sand, so that it is never taken for the cool tint of a booking. */
const house = `${onGround} bg-[color-mix(in_oklab,var(--marigold)_18%,var(--no-course-ground))] dark:bg-[color-mix(in_oklab,var(--marigold)_9%,var(--no-course-ground))]`;

/** All that the public sees of a taken time. */
export const PUBLIC_GROUND = "bg-(--no-course-ground)";

/**
 * What a taken time is made of. Colour belongs to the courses, so the others differ by weight and material: a contract
 * is the deepest tint, school and public events are part of the house, maintenance is closed off with stripes. A booking
 * has no ground here, because its ground depends on its state: see `BookingGround`.
 */
export const KIND_GROUNDS: Record<Exclude<EntryKind, "booking">, string> = {
  course: "course-ground",
  contract: `${onGround} bg-[color-mix(in_oklab,var(--main)_24%,var(--card))] dark:bg-[color-mix(in_oklab,var(--main)_62%,var(--card))]`,
  school: house,
  event: house,
  maintenance: `${onGround} bg-[repeating-linear-gradient(-45deg,color-mix(in_oklab,var(--no-course-ground)_45%,var(--card))_0_7px,var(--no-course-ground)_7px_14px)]`,
};

/**
 * The language of the places in a group: held is light with a ring, taken is full. When Reception confirms, the tint
 * runs out from under the stamp and fills the block. `origin` is where the stamp is.
 */
export function BookingGround({
  status,
  origin,
  hasRing = true,
}: {
  status: BookingStatus;
  origin: string;
  hasRing?: boolean;
}) {
  const isConfirmed = status === "confirmed";
  return (
    <>
      {hasRing ? (
        <span
          aria-hidden="true"
          className={cn(
            "bg-card ring-main-ink absolute inset-0 rounded-[inherit] ring-[1.5px] transition-opacity duration-200 ease-out ring-inset",
            isConfirmed && "opacity-0 delay-100",
          )}
        />
      ) : null}
      <span
        aria-hidden="true"
        className={cn(
          "bg-tint absolute inset-0 rounded-[inherit] transition-[clip-path] duration-300 ease-in-out",
          "motion-reduce:transition-opacity motion-reduce:[clip-path:none]!",
          !isConfirmed && "motion-reduce:opacity-0",
        )}
        // Over 142%, or a circle that starts in one corner leaves the far corner cut.
        style={{ clipPath: `circle(${isConfirmed ? 150 : 0}% at ${origin})` }}
      />
    </>
  );
}

/**
 * The icon of the state. Only the stamp, which waits for the person at this desk, is solid. The check waits under it, so
 * that confirming is one press: the stamp goes down, the check lands.
 */
export function BookingSign({
  status,
  isPlain = false,
  className,
}: {
  status: BookingStatus;
  /** Where the icon already stands in a tile of its own. */
  isPlain?: boolean;
  className?: string;
}) {
  const isConfirmed = status === "confirmed";
  const isForReception = isConfirmed || status === "awaiting_reception";
  const Waiting = isConfirmed ? BOOKING_MARKS.awaiting_reception.icon : BOOKING_MARKS[status].icon;
  const Confirmed = BOOKING_MARKS.confirmed.icon;
  return (
    <span
      aria-hidden="true"
      className={cn("text-main-ink inline-grid shrink-0 *:col-start-1 *:row-start-1", className)}
    >
      <span
        className={cn(
          "grid rounded-[28%] transition-[opacity,translate,scale] duration-150 ease-out motion-reduce:transition-opacity",
          isForReception && !isPlain && "bg-main p-[14%] text-(--main-foreground)",
          isConfirmed && "translate-y-[12%] scale-90 opacity-0",
        )}
      >
        <Waiting className="icon-nudge size-full" strokeWidth={2.25} />
      </span>
      <span
        className={cn(
          "ease-settle grid transition-[opacity,scale] delay-75 duration-300 motion-reduce:transition-opacity",
          !isConfirmed && "scale-50 opacity-0",
        )}
      >
        <Confirmed className="icon-nudge size-full" strokeWidth={2.5} />
      </span>
    </span>
  );
}
