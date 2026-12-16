import { type CSSProperties, type ReactElement, useId } from "react";

import { cn } from "cn";

/**
 * Every course has its own shape and colours, so it is recognised before its name is read. The name still always stands
 * beside it. All shapes come from one grid of 100 and stand on its bottom edge, only the guitar is taller.
 *
 * Each shape also has its own movement, defined here once with the `play` variant. Put `data-play` on the row, button or
 * link that should set it off. A hand can rest there for seconds, so every movement ends in a shape that looks finished
 * and upright. The movement is in units of the grid, so a small tile moves a little and a poster a lot.
 */
type ShapeProps = {
  /**
   * How much there is room for. `tile`: the outline and the few marks that name the thing. `figure`: about 100px, with
   * its details. `poster`: also what would be thinner than 1.5px in a figure, such as the strings.
   */
  size: "tile" | "figure" | "poster";
};

type CourseLook = {
  color: string;
  ground: string;
  /** The sun that rises behind the figure after the best news. Only needed where the ground is as yellow as the sun. */
  sun?: string;
  Shape: (props: ShapeProps) => ReactElement;
  /** Where the shape lies in a square tile of 100. */
  tile: string;
  /** Where it stands in a field 100 wide and 136 high. */
  figure: string;
};

const back = "transition-[rotate,translate,scale] duration-200 ease-out";

/** Rolls a little. */
function Ball() {
  const ballId = useId();
  return (
    <g
      className={cn(
        back,
        "origin-[50px_50px] [transform-box:view-box]",
        "play:translate-x-[4px] play:rotate-[36deg] play:duration-300 play:ease-settle",
      )}
    >
      <clipPath id={ballId}>
        <circle cx="50" cy="50" r="47" />
      </clipPath>
      <circle cx="50" cy="50" r="50" fill="var(--course)" />
      <path
        clipPath={`url(#${ballId})`}
        fill="var(--course-ground)"
        d="M52.53 34.2A2.5 2.5 0 0 1 55.38 34.93L65.81 47.52A2.5 2.5 0 0 1 65.99 50.46L57.24 64.27A2.5 2.5 0 0 1 54.51 65.35L38.67 61.29A2.5 2.5 0 0 1 36.79 59.03L35.76 42.71A2.5 2.5 0 0 1 37.33 40.23ZM59.13 20.27A2.5 2.5 0 0 1 56.29 19.54L45.86 6.95A2.5 2.5 0 0 1 45.67 4.01L54.43 -9.8A2.5 2.5 0 0 1 57.16 -10.88L73 -6.82A2.5 2.5 0 0 1 74.87 -4.56L75.91 11.76A2.5 2.5 0 0 1 74.33 14.24ZM81.1 49.5A2.5 2.5 0 0 1 80.91 46.57L89.67 32.76A2.5 2.5 0 0 1 92.4 31.67L108.24 35.73A2.5 2.5 0 0 1 110.11 37.99L111.15 54.31A2.5 2.5 0 0 1 109.58 56.79L94.38 62.82A2.5 2.5 0 0 1 91.53 62.09ZM60.09 79.42A2.5 2.5 0 0 1 62.82 78.34L78.66 82.4A2.5 2.5 0 0 1 80.53 84.66L81.57 100.98A2.5 2.5 0 0 1 80 103.46L64.79 109.49A2.5 2.5 0 0 1 61.95 108.76L51.52 96.17A2.5 2.5 0 0 1 51.33 93.23ZM25.14 68.68A2.5 2.5 0 0 1 27.01 70.95L28.05 87.27A2.5 2.5 0 0 1 26.47 89.75L11.27 95.78A2.5 2.5 0 0 1 8.42 95.05L-2.01 82.45A2.5 2.5 0 0 1 -2.19 79.52L6.56 65.71A2.5 2.5 0 0 1 9.29 64.63ZM24.55 32.13A2.5 2.5 0 0 1 22.97 34.61L7.77 40.64A2.5 2.5 0 0 1 4.93 39.91L-5.5 27.31A2.5 2.5 0 0 1 -5.69 24.38L3.06 10.57A2.5 2.5 0 0 1 5.8 9.49L21.64 13.54A2.5 2.5 0 0 1 23.51 15.81Z"
      />
    </g>
  );
}

const guitarBody =
  "M50 2C69 2 78.5 11 78.5 25C78.5 37 71.5 41.5 71.5 50.5C71.5 61.5 88 64 88 83C88 102 72 112.5 50 112.5C28 112.5 12 102 12 83C12 64 28.5 61.5 28.5 50.5C28.5 41.5 21.5 37 21.5 25C21.5 11 31 2 50 2Z";

/** Three of the six, so that they stay apart. */
function Strings({ color }: { color: string }) {
  return (
    <path
      d="M45.6 -35V89M50 -35V89M54.4 -35V89"
      fill="none"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      className={cn(
        back,
        "origin-[50px_50px] [transform-box:view-box]",
        "play:scale-x-[1.18] play:duration-300 play:ease-pluck",
      )}
    />
  );
}

/**
 * Grows from its foot and trembles, and the strings ring. Its head is at -62 and its foot at 112.5. In a tile the neck is
 * shorter, so that the whole guitar fits without getting thin.
 */
function Guitar({ size }: ShapeProps) {
  const holeId = useId();
  return (
    <g
      className={cn(
        back,
        "origin-[50px_112px] [transform-box:view-box]",
        "play:scale-[1.05] play:duration-300 play:ease-pluck",
      )}
    >
      {size === "tile" ? (
        <>
          <g fill="var(--course)">
            <rect x="33" y="-44" width="34" height="7.5" rx="3.75" />
            <rect x="33" y="-32" width="34" height="7.5" rx="3.75" />
            <path d="M38.7 -44.63A3 3 0 0 1 41.68 -48H58.32A3 3 0 0 1 61.3 -44.63L58 -20V10H42V-20Z" />
            <path d={guitarBody} />
          </g>
          <g fill="var(--course-ground)">
            <circle cx="50" cy="54" r="13" />
            <rect x="32" y="85" width="36" height="8" rx="4" />
          </g>
        </>
      ) : (
        <>
          <g fill="var(--course)">
            <rect x="34.5" y="-57" width="31" height="5" rx="2.5" />
            <rect x="34.5" y="-49" width="31" height="5" rx="2.5" />
            <rect x="34.5" y="-41" width="31" height="5" rx="2.5" />
            <path d="M39.2 -58.66A3 3 0 0 1 42.18 -62H57.82A3 3 0 0 1 60.8 -58.66L57.5 -34V10H42.5V-34Z" />
            <path d={guitarBody} />
          </g>
          {size === "poster" ? <Strings color="var(--course-ground)" /> : null}
          <circle cx="50" cy="55" r="12.5" fill="var(--course-ground)" />
          {/* Light on the wood, dark over the hole. */}
          {size === "poster" ? (
            <>
              <clipPath id={holeId}>
                <circle cx="50" cy="55" r="12.5" />
              </clipPath>
              <g clipPath={`url(#${holeId})`}>
                <Strings color="var(--course)" />
              </g>
            </>
          ) : null}
          <rect x="32" y="87" width="36" height="6.5" rx="3.25" fill="var(--course-ground)" />
        </>
      )}
    </g>
  );
}

/** The marks of the set square, from the right angle outwards: every other one is long. */
const marks = {
  fine: [91, 81.6, 72.2, 62.8, 53.4, 44, 34.6, 25.2, 15.8].map((x, index) => ({
    x,
    d: `M${x - 1.3} 100V${index % 2 === 0 ? 89.3 : 93.8}a1.3 1.3 0 0 1 2.6 0V100Z`,
  })),
  // These stand on whole pixels in a tile of 24px.
  bold: [83.7, 65.3, 46.9, 28.5].map((x) => ({ x, d: `M${x - 3.05} 100V89.05a3.05 3.05 0 0 1 6.1 0V100Z` })),
};

/**
 * The triangle ruler of every pupil. It slides a little along its base, and the marks on its edge stretch one after the
 * other. Its slope is on the left, where the logo is on the opening screen.
 */
function SetSquare({ size }: ShapeProps) {
  const isTile = size === "tile";
  // The opening is a real hole: what stands behind shows through.
  const opening = isTile
    ? "M48.63 73A3 3 0 0 1 46.51 67.88L74.88 39.51A3 3 0 0 1 80 41.63V70A3 3 0 0 1 77 73Z"
    : "M45.04 78.5A3.5 3.5 0 0 1 42.57 72.53L75.53 39.57A3.5 3.5 0 0 1 81.5 42.04V75A3.5 3.5 0 0 1 78 78.5Z";
  return (
    <g className={cn(back, "play:translate-x-[-5px] play:duration-300 play:ease-settle")}>
      <path
        fill="var(--course)"
        fillRule="evenodd"
        d={`M8.07 100A5 5 0 0 1 4.54 91.46L91.46 4.54A5 5 0 0 1 100 8.07V96A4 4 0 0 1 96 100Z${opening}`}
      />
      <g fill="var(--course-ground)">
        {marks[isTile ? "bold" : "fine"].map(({ x, d }, index) => (
          <path
            key={x}
            d={d}
            style={{ "--turn": `${index * 25}ms` } as CSSProperties}
            className={cn(
              back,
              "origin-[0px_100px] [transform-box:view-box]",
              "play:scale-y-[1.2] play:delay-(--turn) play:duration-180",
            )}
          />
        ))}
      </g>
    </g>
  );
}

const dabs = [
  { at: "translate(16 52) rotate(70)", fill: "var(--sky)", delay: "play:delay-0" },
  { at: "translate(42 27) rotate(-18) scale(1.3)", fill: "var(--marigold)", delay: "play:delay-40" },
  { at: "translate(80 37) rotate(35) scale(1.15)", fill: "var(--plum)", delay: "play:delay-80" },
];

/** The three dabs of paint swell one after the other, and the brush makes one small stroke. */
function Palette({ size }: ShapeProps) {
  return (
    <>
      {size !== "tile" ? (
        <g transform="translate(80 -42) rotate(13) scale(1.25)">
          <g
            className={cn(
              back,
              "origin-[0px_78px] [transform-box:view-box]",
              "play:rotate-[9deg] play:duration-300 play:ease-settle",
            )}
          >
            <path d="M0 -1C9 9 10 18 7.5 29H-7.5C-10 18 -8 10 0 -1Z" fill="var(--blue)" />
            <path d="M-6.5 39H6.5L4 74H-4Z" fill="var(--plum)" />
            <rect x="-8" y="27" width="16" height="13" rx="2.5" fill="var(--marigold)" />
          </g>
        </g>
      ) : null}
      {/* The thumb hole is a real hole: what stands behind shows through. */}
      <path
        fill="var(--course)"
        fillRule="evenodd"
        d="M47 100C17 100 -6 80 -6 53C-6 24 21 8 53 8C85 8 107 26 107 48C107 63 96 70 83 70C70 70 64 76 66 84C68 94 60 100 47 100ZM34 75A11 11 0 1 0 56 75A11 11 0 1 0 34 75Z"
      />
      {dabs.map(({ at, fill, delay }) => (
        <g key={fill} transform={at}>
          <path
            d="M-11 1C-11 -6 -5 -9 1 -9C8 -9 12 -5 11 1C10 7 5 8 0 8C-6 8 -11 7 -11 1Z"
            fill={fill}
            className={cn(
              back,
              "origin-center [transform-box:fill-box]",
              "play:scale-[1.28] play:duration-220 play:ease-settle",
              delay,
            )}
          />
        </g>
      ))}
    </>
  );
}

/** For a course that has no shape yet: half a circle on its edge. */
function HalfCircle() {
  return (
    <path
      d="M0 75A50 50 0 0 1 100 75Z"
      fill="var(--course)"
      className={cn(
        back,
        "origin-bottom [transform-box:fill-box]",
        "play:scale-[1.06] play:duration-300 play:ease-settle",
      )}
    />
  );
}

const looks: Record<string, CourseLook> = {
  pikture: {
    color: "var(--pikture)",
    ground: "var(--pikture-ground)",
    Shape: Palette,
    tile: "translate(14.6 12.2) scale(.7)",
    figure: "translate(4 46) scale(.9)",
  },
  matematike: {
    color: "var(--matematike)",
    ground: "var(--matematike-ground)",
    Shape: SetSquare,
    tile: "translate(16 15.33) scale(.68)",
    figure: "translate(0 36)",
  },
  kitare: {
    color: "var(--kitare)",
    ground: "var(--kitare-ground)",
    sun: "var(--leaf)",
    Shape: Guitar,
    tile: "translate(50.5 50) rotate(28) scale(.56) translate(-50 -32.5)",
    figure: "translate(12 53.5) scale(.7333)",
  },
  futboll: {
    color: "var(--futboll)",
    ground: "var(--futboll-ground)",
    Shape: Ball,
    tile: "translate(15 15) scale(.7)",
    figure: "translate(0 36)",
  },
};

const noLook: CourseLook = {
  color: "var(--no-course)",
  ground: "var(--no-course-ground)",
  Shape: HalfCircle,
  tile: "translate(16 18) scale(.68)",
  figure: "translate(0 61)",
};

const lookOf = (courseId: string): CourseLook => looks[courseId] ?? noLook;

/** Gives everything inside the colours of the course: `bg-course`, `bg-course-ground`, `course-ground`. */
export function courseProps(courseId: string) {
  const { color, ground, sun = "var(--marigold)" } = lookOf(courseId);
  return {
    "data-course": courseId,
    style: { "--course": color, "--course-ground": ground, "--sun": sun } as CSSProperties,
  };
}

/** The bare shape on its 100 × 100 grid, for a composition. Needs `courseProps` on a parent. */
export function CourseShape({ courseId, size }: ShapeProps & { courseId: string }) {
  const { Shape } = lookOf(courseId);
  return <Shape size={size} />;
}

/** The shape on its tint. The name of the course stands beside it, so it says nothing to a screen reader. */
export function CourseTile({ courseId, className }: { courseId: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      {...courseProps(courseId)}
      className={cn(
        "bg-course-ground size-(--symbol-tile) shrink-0 overflow-hidden rounded-(--radius-tile)",
        className,
      )}
    >
      <g transform={lookOf(courseId).tile}>
        <CourseShape courseId={courseId} size="tile" />
      </g>
    </svg>
  );
}

/** The shape large. It stands on the lower edge of a field with `course-ground`, and jumps once after `celebrate`. */
export function CourseFigure({ courseId, className }: { courseId: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 136"
      aria-hidden="true"
      className={cn("pointer-events-none h-34 w-25 shrink-0 overflow-visible", className)}
    >
      <g
        className={cn(
          back,
          "origin-[50px_136px] [transform-box:view-box]",
          "cheer:translate-y-[-12px] cheer:scale-[1.06] cheer:duration-300 cheer:ease-settle",
        )}
      >
        <g transform={lookOf(courseId).figure}>
          <CourseShape courseId={courseId} size="figure" />
        </g>
      </g>
    </svg>
  );
}
