import type { ReactElement } from "react";

import {
  Bar,
  BarChart,
  type BarShapeProps,
  CartesianGrid,
  useChartWidth,
  XAxis,
  type XAxisTickContentProps,
  YAxis,
} from "recharts";

import { ChartContainer } from "@/components/ui/chart";

import motion from "./motion.module.css";
import { markProps } from "./tip-area";
import { turn } from "./use-enter";

type AxisName = [first: string, second: string];

export type Column = {
  id: string;
  total: number;
  /** What the tooltip says, in words. */
  text: string;
  /** Under the column: the first line in ink, the second one quiet. `narrow` is the same for a small screen. */
  axis: { wide: AxisName; narrow: AxisName };
};

/** The inside of a column, between its left and right edge and from the floor up. `unit` is the height of one. */
export type ColumnBody<T> = (props: { item: T; x: number; width: number; floor: number; unit: number }) => ReactElement;

type ColumnChartProps<T extends Column> = {
  items: T[];
  /** A scale at the side, where not every part of a column has its number. */
  hasScale?: boolean;
  body: ColumnBody<T>;
};

const COLUMN = 24;
const AXIS_WIDTH = 28;
/** Room for the number over the highest column. */
const TOP = 26;
/** Under this width of one column its name is short. */
const NARROW = 48;

/** At most four lines, at round numbers, from the same floor. */
export function scaleOf(highest: number): number[] {
  const step = [1, 2, 5, 10, 20, 50, 100].find((size) => highest / size <= 4) ?? Math.ceil(highest / 4);
  return Array.from({ length: Math.max(1, Math.ceil(highest / step)) + 1 }, (_, index) => index * step);
}

/** Columns from one floor, each with its total on top. Needs a `TipArea` around it. */
export function ColumnChart<T extends Column>({ items, hasScale = false, body }: ColumnChartProps<T>) {
  const ticks = scaleOf(Math.max(...items.map(({ total }) => total)));
  return (
    <ChartContainer config={{}} initialDimension={{ width: 552, height: 270 }} className="aspect-auto h-67.5 w-full">
      <BarChart data={items} accessibilityLayer={false} margin={{ top: TOP, right: 0, bottom: 0, left: 0 }}>
        {hasScale ? <CartesianGrid vertical={false} stroke="var(--border)" /> : null}
        <YAxis
          hide={!hasScale}
          width={AXIS_WIDTH}
          domain={[0, ticks.at(-1) ?? 1]}
          ticks={ticks.slice(1)}
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--muted-foreground)", fontSize: 14, textAnchor: "start", dx: -20 }}
        />
        <XAxis
          dataKey="id"
          height={46}
          interval={0}
          axisLine={{ stroke: "var(--main-ink)", strokeWidth: 2 }}
          tickLine={false}
          tick={(props: XAxisTickContentProps) => <ColumnName {...props} items={items} hasScale={hasScale} />}
        />
        <Bar
          dataKey="total"
          isAnimationActive={false}
          shape={(props: BarShapeProps) => <ColumnMark {...props} item={items[props.index]} body={body} />}
        />
      </BarChart>
    </ChartContainer>
  );
}

type ColumnNameProps = XAxisTickContentProps & { items: Column[]; hasScale: boolean };

function ColumnName({ x, y, index, items, hasScale }: ColumnNameProps) {
  const chartWidth = useChartWidth() ?? 0;
  const item = items[index];
  if (!item) return <g />;
  const isNarrow = (chartWidth - (hasScale ? AXIS_WIDTH : 0)) / items.length < NARROW;
  const [first, second] = item.axis[isNarrow ? "narrow" : "wide"];
  return (
    <g transform={`translate(${x} ${y})`} className="pointer-events-none">
      <text y={12} textAnchor="middle" className="fill-foreground! text-[0.9375rem] font-medium">
        {first}
      </text>
      <text y={30} textAnchor="middle" className="fill-muted-foreground text-sm">
        {second}
      </text>
    </g>
  );
}

type ColumnMarkProps<T extends Column> = BarShapeProps & { item: T | undefined; body: ColumnBody<T> };

function ColumnMark<T extends Column>(props: ColumnMarkProps<T>) {
  const { item, body: Body, index, background, x, y, width, height } = props;
  if (!item || !background) return <g />;
  const left = background.x ?? 0;
  const band = background.width;
  const top = background.y ?? 0;
  const plot = background.height;
  const middle = Number(x) + Number(width) / 2;
  const floor = top + plot;
  const unit = item.total > 0 ? Number(height) / item.total : 0;

  return (
    <g {...markProps(item.id, item.text, index === 0)} className="group/mark outline-none">
      {/* The whole band answers, not only the column. */}
      <rect
        x={left + 4}
        y={top - TOP + 2}
        width={Math.max(0, band - 8)}
        height={plot + TOP - 3}
        rx={10}
        className="group-hover/mark:fill-tint group-focus-visible/mark:fill-tint group-focus-visible/mark:stroke-ring fill-transparent stroke-2"
      />
      <g className={motion.column} style={turn(index)}>
        <Body item={item} x={middle - COLUMN / 2} width={COLUMN} floor={floor - 1} unit={unit} />
      </g>
      <text
        x={middle}
        y={(item.total > 0 ? Number(y) : floor) - 7}
        textAnchor="middle"
        className={`${motion.total} fill-foreground text-[0.9375rem] font-semibold`}
        style={turn(index)}
      >
        {item.total}
      </text>
    </g>
  );
}

/** A column or a part of one. Only the part on top is round. */
export function columnPath(x: number, top: number, width: number, height: number, isRound: boolean): string {
  const radius = isRound ? Math.min(5, height) : 0;
  return `M${x} ${top + height}V${top + radius}q0 ${-radius} ${radius} ${-radius}h${width - 2 * radius}q${radius} 0 ${radius} ${radius}V${top + height}Z`;
}
