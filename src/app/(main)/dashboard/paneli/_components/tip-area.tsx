"use client";

import { type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";

import { cn } from "cn";

/** w-56, and the room between the mark and its tooltip. */
const WIDTH = 224;
const GAP = 10;
/** The bar over the page and the longest tooltip: less room than this above a mark, and it stands below. */
const ROOM_ABOVE = 300;

type Position = { left: number; top?: number; bottom?: number };

type TipAreaProps = {
  /** What the marks are together, for a screen reader. */
  label: string;
  /** Marks in a row, for the arrows up and down. */
  columns?: number;
  /** The inside of the tooltip of one mark. */
  renderTip: (id: string) => ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * One tooltip for all marks of one chart, the same with the mouse, a finger and the keyboard. A mark is any element, also
 * inside an SVG, with `markProps`. The area is one stop for the Tab key, the arrows go from mark to mark, Escape hides the
 * tooltip. The name of each mark says everything the tooltip shows, so the tooltip is hidden from a screen reader.
 */
export function TipArea({ label, columns = 1, renderTip, className, children }: TipAreaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ id: string; position: Position } | null>(null);

  const marks = () => [...(ref.current?.querySelectorAll<HTMLElement | SVGElement>("[data-mark]") ?? [])];

  function show(mark: Element) {
    const id = mark.getAttribute("data-mark");
    if (id && ref.current) setTip({ id, position: positionOf(mark, ref.current) });
  }

  function showHovered(event: PointerEvent) {
    const mark = markOf(event.target);
    if (mark) show(mark);
    else showFocused();
  }

  /** What has the keyboard keeps its tooltip when the mouse goes away. */
  function showFocused() {
    const mark = marks().find((item) => item === document.activeElement);
    if (mark?.matches(":focus-visible")) show(mark);
    else setTip(null);
  }

  /** Only one mark is in the order of the Tab key: the one that was reached last. */
  function keepStop(stop: Element | undefined) {
    for (const mark of marks()) mark.setAttribute("tabindex", mark === stop ? "0" : "-1");
  }

  function move(event: KeyboardEvent) {
    if (event.key === "Escape") return setTip(null);
    const all = marks();
    const from = all.findIndex((mark) => mark.contains(document.activeElement));
    const to = { ArrowRight: from + 1, ArrowLeft: from - 1, ArrowDown: from + columns, ArrowUp: from - columns }[
      event.key
    ];
    const next = { Home: all[0], End: all.at(-1) }[event.key] ?? (to === undefined || to < 0 ? undefined : all[to]);
    if (from < 0 || !next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for the fields of a form
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn("relative", className)}
      onPointerOver={showHovered}
      onPointerLeave={(event) => {
        // A finger leaves as soon as it has tapped. Its tooltip stays until it taps somewhere else.
        if (event.pointerType !== "touch") showFocused();
      }}
      onClick={(event: MouseEvent) => {
        const mark = markOf(event.target);
        if (mark instanceof HTMLElement || mark instanceof SVGElement) mark.focus({ preventScroll: true });
      }}
      onKeyDown={move}
      onFocus={(event) => {
        const mark = markOf(event.target);
        if (!mark) return;
        keepStop(mark);
        show(mark);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        keepStop(marks()[0]);
        setTip(null);
      }}
    >
      {children}
      {tip ? (
        <div
          aria-hidden="true"
          data-tip=""
          style={tip.position}
          // It fades in when it appears. From mark to mark it is the same element and jumps.
          className="bg-popover pointer-events-none absolute z-20 w-56 rounded-lg border px-3.5 py-3 text-[0.9375rem] leading-6 shadow-(--shadow-tip) transition-opacity duration-125 ease-out starting:opacity-0"
        >
          {renderTip(tip.id)}
        </div>
      ) : null}
    </div>
  );
}

/** `text` is the whole content of the tooltip in words. The first mark is where the Tab key arrives. */
export const markProps = (id: string, text: string, isFirst: boolean) => ({
  "data-mark": id,
  role: "img",
  "aria-label": text,
  tabIndex: isFirst ? 0 : -1,
});

const markOf = (target: EventTarget | null): Element | null =>
  target instanceof Element ? target.closest("[data-mark]") : null;

/** Beside the mark, on the right if it fits. Where neither side has room, over it, or under it close to the bar. */
function positionOf(mark: Element, area: HTMLElement): Position {
  const box = area.getBoundingClientRect();
  const rect = mark.getBoundingClientRect();
  const right = rect.right - box.left + GAP;
  const left = rect.left - box.left - GAP - WIDTH;
  const beside = right + WIDTH <= box.width ? right : left;
  if (beside >= 0) {
    const isLow = (rect.top + rect.bottom) / 2 > (box.top + box.bottom) / 2;
    return isLow ? { left: beside, bottom: box.bottom - rect.bottom } : { left: beside, top: rect.top - box.top };
  }
  const middle = (rect.left + rect.right) / 2 - box.left - WIDTH / 2;
  const over = Math.max(0, Math.min(middle, box.width - WIDTH));
  return rect.top > ROOM_ABOVE
    ? { left: over, bottom: box.bottom - rect.top + GAP }
    : { left: over, top: rect.bottom - box.top + GAP };
}

export function TipTitle({ children }: { children: ReactNode }) {
  return <p className="mb-1 leading-5 font-semibold">{children}</p>;
}

export function TipRow({ sign, label, value }: { sign?: ReactNode; label: string; value: string | number }) {
  return (
    <p className="flex items-center gap-2">
      {sign}
      <span className="min-w-0 flex-1">{label}</span>
      <span className="font-semibold">{value}</span>
    </p>
  );
}

export function TipNote({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground mt-1.5 border-t pt-1.5 text-sm leading-5">{children}</p>;
}
