import { type RefObject, useLayoutEffect, useRef } from "react";

const duration = 240;
const easing = "cubic-bezier(0.23, 1, 0.32, 1)";

/**
 * When an action takes a family out of a list, the rows after it move up into the gap instead of jumping. Mark what moves
 * with `data-row="<id>"`. A new `quietKey` (another search or course) is the person's own change of the list: that one is
 * instant.
 */
export function useCloseGap(ref: RefObject<HTMLElement | null>, quietKey: string): void {
  const last = useRef({ quietKey, tops: new Map<string, number>() });

  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    const rows = [...container.querySelectorAll<HTMLElement>("[data-row]")];
    const origin = container.getBoundingClientRect().top;
    // After the person's own change nothing has a place to come from.
    const places = last.current.quietKey === quietKey ? last.current.tops : new Map<string, number>();
    const tops = new Map<string, number>();

    for (const row of rows) {
      // A row that is still on its way: where it is seen now, and where it belongs.
      const seen = row.getBoundingClientRect().top - origin;
      for (const animation of row.getAnimations()) if (animation.id === "close-gap") animation.cancel();
      const top = row.getBoundingClientRect().top - origin;
      const id = row.dataset.row ?? "";
      tops.set(id, top);

      const before = places.get(id);
      if (before === undefined) continue;
      const from = seen !== top ? seen - top + (before - top) : before - top;
      if (Math.abs(from) < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) continue;
      row.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], {
        id: "close-gap",
        duration,
        easing,
      });
    }
    last.current = { quietKey, tops };
  });
}
