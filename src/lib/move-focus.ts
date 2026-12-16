import type { KeyboardEvent } from "react";

/** Up and down move between the rows that match `selector`, so a list can be read without the mouse. */
export function moveFocus(event: KeyboardEvent<HTMLElement>, selector: string): void {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>(selector)];
  const next = rows.at(Math.max(0, rows.findIndex((row) => row.contains(document.activeElement)) + step));
  if (!next) return;
  event.preventDefault();
  next.focus();
}
