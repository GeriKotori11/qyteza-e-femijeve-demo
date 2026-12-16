/**
 * The symbol of the course jumps once: something good has just happened here. `insideId` is any element inside the part
 * that belongs to the course, or that part itself. Set by hand on the DOM, because it is not a state of the application
 * and nothing has to render for it.
 */
export function celebrate(insideId: string): void {
  const scope = document.getElementById(insideId)?.closest("[data-course]");
  if (!scope) return;
  // After the dialog has started to leave, so the jump is not hidden behind it.
  setTimeout(() => scope.setAttribute("data-cheer", ""), 120);
  setTimeout(() => scope.removeAttribute("data-cheer"), 520);
}
