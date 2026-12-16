"use client";

import { useLayoutEffect, useRef } from "react";

/** The mark under the open tab. It slides from tab to tab, and stays in place when a count changes the widths. */
export function TabUnderline({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new value means that another tab is open now
  useLayoutEffect(() => {
    const line = ref.current;
    const list = line?.parentElement;
    if (!line || !list) return;

    function place() {
      const tab = list?.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      // 100px wide and stretched, so that nothing has to be laid out again.
      if (!line || !tab) return;
      line.style.translate = `${tab.offsetLeft}px`;
      line.style.scale = `${tab.offsetWidth / 100} 1`;
    }

    place();
    const observer = new ResizeObserver(place);
    for (const tab of list.querySelectorAll('[role="tab"]')) observer.observe(tab);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="bg-main-ink pointer-events-none absolute bottom-0 left-0 h-1 w-25 origin-left scale-x-0 rounded-t-sm transition-transform duration-220 ease-out motion-reduce:transition-none"
    />
  );
}
