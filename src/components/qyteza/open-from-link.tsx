"use client";

import { Suspense, useEffect, useEffectEvent, useState } from "react";

import { usePathname, useSearchParams } from "next/navigation";

import type { NotificationTarget } from "@/data/qyteza/notifications";

const ID = "hap";
const CHILD = "femija";

/** The address of one exact thing on a page. Use it in a client-side link: a full page load resets the demo data. */
export function linkTo(page: string, { id, childId }: NotificationTarget): string {
  return `${page}?${new URLSearchParams(childId ? { [ID]: id, [CHILD]: childId } : { [ID]: id })}`;
}

type OpenFromLinkProps = {
  /**
   * Shows the thing and returns the ids of the elements that can take the focus, the best one first. Nothing when what
   * it opened takes the focus by itself, or when the page does not know the thing.
   */
  onOpen: (target: NotificationTarget) => string[] | undefined;
};

/**
 * Every screen that can open one thing from a link has this once. The address is clean again right after, so the same
 * link works a second time and a reload starts from the beginning.
 */
export function OpenFromLink(props: OpenFromLinkProps) {
  return (
    // Only this part depends on the address, so the page around it can still be rendered in advance.
    <Suspense>
      <Opener {...props} />
    </Suspense>
  );
}

function Opener({ onOpen }: OpenFromLinkProps) {
  const pathname = usePathname();
  const params = useSearchParams();
  const id = params.get(ID);
  const childId = params.get(CHILD) ?? undefined;
  const [focusIds, setFocusIds] = useState<string[] | undefined>(undefined);
  const open = useEffectEvent(onOpen);

  useEffect(() => {
    if (!id) return;
    setFocusIds(open({ id, childId }));
    window.history.replaceState(null, "", pathname);
  }, [id, childId, pathname]);

  // A frame later, because what was opened has to be on the page first, and a tab swaps its content in a second render.
  useEffect(() => {
    if (!focusIds) return;
    const frame = requestAnimationFrame(() => {
      const element = focusIds.map((focusId) => document.getElementById(focusId)).find((item) => item !== null);
      if (element) pointOut(element);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusIds]);

  return null;
}

/** Into view and focused. The element shows with a `focus:` class that it is the one that was meant. */
function pointOut(element: HTMLElement): void {
  if (!element.hasAttribute("tabindex")) {
    element.tabIndex = -1;
    // Only for now: later a click beside its buttons must not focus it.
    element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
  }
  element.focus({ preventScroll: true });
  const { top, bottom, height } = element.getBoundingClientRect();
  // Clear of the bar above and of a bar with the next step below.
  const isInView = top >= 72 && bottom <= window.innerHeight - 88;
  if (!isInView) element.scrollIntoView({ block: height > window.innerHeight / 2 ? "start" : "center" });
}
