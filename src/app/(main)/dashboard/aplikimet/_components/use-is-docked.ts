import { useSyncExternalStore } from "react";

/** Tailwind `xl`: room for the menu, the list and the details side by side. */
const query = "(min-width: 80rem)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** For an answer in the middle of an event. */
export const isDockedNow = (): boolean => window.matchMedia(query).matches;

/**
 * True when the details stand beside the list, false when they open over it. The server answers true: there the panel
 * also has `hidden xl:block`, so a narrow screen never shows it before the first render in the browser.
 */
export function useIsDocked(): boolean {
  return useSyncExternalStore(subscribe, isDockedNow, () => true);
}
