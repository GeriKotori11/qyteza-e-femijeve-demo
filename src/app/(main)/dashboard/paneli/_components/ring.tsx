import type { CSSProperties, ReactNode } from "react";

import { Pie, PieChart, type PieSectorShapeProps } from "recharts";

import { ChartContainer } from "@/components/ui/chart";

import motion from "./motion.module.css";
import { markProps } from "./tip-area";

export type RingSlice = {
  id: string;
  value: number;
  /** What the tooltip says, in words. */
  text: string;
  /** The number beside the slice. */
  label: string;
  /** A solid slice in this colour, or one of the two other looks of a place: a ring while it is held, dashes when free. */
  look: "held" | "free" | `var(--${string})`;
};

const WIDTH = 210;
const HEIGHT = 196;
const OUTER = 76;
const INNER = 48;
const LABEL_AT = 90;
/** So far a slice steps out of the ring towards the person. */
const STEP_OUT = 3;
/** Half of the gap between two slices, the same from the inside to the outside. */
const HALF_GAP = 1;
/** A narrower slice has its number only in the list beside the ring, or two numbers would run into each other. */
const SMALLEST_LABELLED = 11;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

function Slice({
  cx = 0,
  cy = 0,
  startAngle = 0,
  endAngle = 0,
  payload,
  index,
}: PieSectorShapeProps & { index: number }) {
  const { id, text, label, look } = payload as RingSlice;
  const degrees = startAngle - endAngle;
  if (degrees <= 0) return <g />;

  // Clockwise from the top.
  const from = radians(90 - startAngle);
  const to = radians(90 - endAngle);
  const at = (radius: number, angle: number) =>
    `${(cx + radius * Math.sin(angle)).toFixed(2)} ${(cy - radius * Math.cos(angle)).toFixed(2)}`;
  // A line is drawn half outside its path, so the path of a slice with a line is smaller.
  const inset = { held: 1.25, free: 0.75 }[look as string] ?? 0;
  const outer = OUTER - inset;
  const inner = INNER + inset;
  const middle = (from + to) / 2;

  const line = (radius: number, sweep: 0 | 1) => {
    const half = (HALF_GAP + inset) / radius;
    const [a, b] = sweep === 1 ? [from + half, to - half] : [to - half, from + half];
    return { start: at(radius, a), arc: `A${radius} ${radius} 0 ${degrees > 180 ? 1 : 0} ${sweep} ${at(radius, b)}` };
  };
  const [out, back] = [line(outer, 1), line(inner, 0)];
  const whole = (radius: number) =>
    `M${at(radius, 0)}A${radius} ${radius} 0 1 1 ${at(radius, Math.PI)}A${radius} ${radius} 0 1 1 ${at(radius, 0)}Z`;
  const isWhole = degrees >= 359.9;
  const path = isWhole ? `${whole(outer)}${whole(inner)}` : `M${out.start}${out.arc}L${back.start}${back.arc}Z`;
  // The whole ring has no side to step to.
  const step = isWhole ? 0 : STEP_OUT;
  const stepOut = `${(step * Math.sin(middle)).toFixed(2)}px ${(-step * Math.cos(middle)).toFixed(2)}px`;

  const labelAt = { x: cx + LABEL_AT * Math.sin(middle), y: cy - LABEL_AT * Math.cos(middle) };
  const hasLabel = degrees >= SMALLEST_LABELLED;

  return (
    <g {...markProps(id, text, index === 0)} className="group/mark outline-none">
      {/* These take the pointer and stay where they are. The inside of an empty slice counts too, and its number. */}
      <path d={path} fillRule="evenodd" fill="none" strokeWidth={2 * inset} pointerEvents="all" />
      {hasLabel ? <circle cx={labelAt.x} cy={labelAt.y} r={9} fill="none" pointerEvents="all" /> : null}
      <g className={motion.slice} style={{ "--out": stepOut } as CSSProperties} pointerEvents="none">
        <path
          d={path}
          fillRule="evenodd"
          className={`${slice(look)} motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:ease-out motion-reduce:group-hover/mark:opacity-80`}
          style={look.startsWith("var") ? { fill: look } : undefined}
        />
        <path
          d={path}
          fillRule="evenodd"
          className="stroke-foreground fill-none stroke-[2.5] opacity-0 group-focus-visible/mark:opacity-100"
        />
        {hasLabel ? (
          <text
            x={labelAt.x}
            y={labelAt.y + 5}
            textAnchor="middle"
            className="fill-foreground text-[0.9375rem] font-semibold"
          >
            {label}
          </text>
        ) : null}
      </g>
    </g>
  );
}

function slice(look: RingSlice["look"]): string {
  if (look === "held") return "fill-card stroke-main-ink stroke-[2.5] [stroke-linejoin:round]";
  if (look === "free") return "stroke-muted-foreground fill-none stroke-[1.5] [stroke-dasharray:4_3.2]";
  return "";
}

type RingProps = { slices: RingSlice[]; total: string; unit: string; children: ReactNode };

/** The parts of one whole, with the whole in the middle and the list of the parts beside it. Needs a `TipArea` around it. */
export function Ring({ slices, total, unit, children }: RingProps) {
  return (
    <div className="flex flex-1 flex-col items-center gap-x-8 gap-y-3 @[25rem]/card:flex-row">
      <div className="relative -ml-1.5 shrink-0">
        <ChartContainer
          config={{}}
          initialDimension={{ width: WIDTH, height: HEIGHT }}
          // A number at the edge is not cut when it steps out with its slice.
          className={`${motion.ring} aspect-auto [&_.recharts-surface]:overflow-visible`}
          style={{ width: WIDTH, height: HEIGHT }}
        >
          <PieChart accessibilityLayer={false} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <Pie
              data={slices.filter(({ value }) => value > 0)}
              dataKey="value"
              nameKey="id"
              startAngle={90}
              endAngle={-270}
              innerRadius={INNER}
              outerRadius={OUTER}
              isAnimationActive={false}
              rootTabIndex={-1}
              shape={Slice}
            />
          </PieChart>
        </ChartContainer>
        <p className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-main-ink text-[1.75rem] leading-8 font-bold tracking-[-0.01em] proportional-nums">
            {total}
          </span>
          <span className="text-muted-foreground text-sm leading-4">{unit}</span>
        </p>
      </div>
      <ul className="grid w-full min-w-0 gap-1.25 leading-5.5 @[25rem]/card:flex-1">{children}</ul>
    </div>
  );
}

export function RingRow({ sign, label, value }: { sign: ReactNode; label: string; value: string | number }) {
  return (
    <li className="flex items-center gap-2 text-[0.9375rem]">
      {sign}
      <span className="min-w-0 flex-1">{label}</span>
      <span className="text-base font-semibold">{value}</span>
    </li>
  );
}
