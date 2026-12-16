import { cn } from "cn";

type PlaceStripProps = {
  capacity: number;
  /** Children in the group. */
  enrolled: number;
  /** Places kept for an offer or a payment. */
  held: number;
  size?: "md" | "lg";
};

type Place = "enrolled" | "held" | "free";

const discs: Record<Place, string> = {
  enrolled: "scale-100 bg-course opacity-100",
  held: "scale-100 bg-course-ground opacity-100",
  free: "scale-60 bg-course-ground opacity-0",
};

/**
 * One place: full in the colour of the course, a ring while it is held, a dashed ring when it is free. When somebody
 * gets the place, the disc lands in it with a small pop. Needs `courseProps` on a parent, else it is neutral.
 */
export function PlaceMark({ place, size = "md" }: { place: Place; size?: "md" | "lg" }) {
  return (
    <span aria-hidden="true" className={cn("relative shrink-0", size === "lg" ? "size-5" : "size-4")}>
      <span
        className={cn(
          "border-muted-foreground absolute inset-0 rounded-full border-[1.5px] border-dashed transition-opacity duration-200 ease-out",
          place !== "free" && "opacity-0",
        )}
      />
      <span
        className={cn(
          "border-course ease-settle absolute inset-0 rounded-full transition-[scale,opacity,background-color] duration-300 motion-reduce:transition-[opacity,background-color]",
          size === "lg" ? "border-[3px]" : "border-[2.5px]",
          discs[place],
        )}
      />
    </span>
  );
}

function placeAt(index: number, enrolled: number, taken: number): Place {
  if (index < enrolled) return "enrolled";
  return index < taken ? "held" : "free";
}

/** Every place of the group, because a group is small enough to count. */
export function PlaceStrip({ capacity, enrolled, held, size = "md" }: PlaceStripProps) {
  const taken = enrolled + held;
  const heldText = held === 1 ? "1 i mbajtur" : `${held} të mbajtura`;

  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
      <div className="flex flex-wrap gap-1.25">
        {Array.from({ length: capacity }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a place has no identity other than its position
          <PlaceMark key={index} size={size} place={placeAt(index, enrolled, taken)} />
        ))}
      </div>
      <p className="text-muted-foreground text-[0.9375rem]">
        {`${taken} nga ${capacity} vende të zëna${held > 0 ? `, ${heldText}` : ""}`}
      </p>
    </div>
  );
}
