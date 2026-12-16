import { type CSSProperties, type FocusEvent, type RefObject, useEffect, useRef, useState } from "react";

type Enter = "wait" | "play" | "done";

/** The longest chart takes 900ms. The rest is for a slow first frame. */
const DONE_AFTER = 1100;

/**
 * A chart draws itself once, when its card first comes into view. `motion.module.css` has the movements and reads
 * `data-enter`. After "done" there is none left, so a filter changes the chart at once, also when it is used while the
 * chart still plays: `filter` is the choice that rules this card.
 */
export function useEnter<T extends HTMLElement>(filter?: string) {
  const ref: RefObject<T | null> = useRef<T>(null);
  const [enter, setEnter] = useState<Enter>("wait");
  const [lastFilter, setLastFilter] = useState(filter);

  if (filter !== lastFilter) {
    setLastFilter(filter);
    if (enter === "play") setEnter("done");
  }

  useEffect(() => {
    const element = ref.current;
    if (enter !== "wait" || !element) return;
    const start = (entries: IntersectionObserverEntry[]) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) setEnter((now) => (now === "wait" ? "play" : now));
    };
    const observers = [
      // Half of it, so that a person who scrolls sees the chart draw itself, not only its last moment.
      new IntersectionObserver(start, { threshold: 0.5 }),
      // On a phone a card can be higher than the screen. There its top counts, well inside the window.
      new IntersectionObserver(start, { rootMargin: "0px 0px -35% 0px" }),
    ];
    for (const observer of observers) observer.observe(element);
    return () => {
      for (const observer of observers) observer.disconnect();
    };
  }, [enter]);

  useEffect(() => {
    if (enter !== "play") return;
    const timer = setTimeout(() => setEnter("done"), DONE_AFTER);
    return () => clearTimeout(timer);
  }, [enter]);

  /** A mark that is reached with the keyboard must be there, with its focus ring. */
  function onFocus({ target }: FocusEvent) {
    if (target.matches("[data-mark]:focus-visible")) setEnter("done");
  }

  return { ref, onFocus, "data-enter": enter };
}

/** Its turn among the parts that come one after another. It stands on the part that moves, not on a parent. */
export const turn = (order: number): CSSProperties => ({ "--order": order }) as CSSProperties;
