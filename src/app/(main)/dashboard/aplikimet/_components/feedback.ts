import { toast } from "sonner";

/** Every staff action ends here. The store returns false when the application or the places changed meanwhile. */
export function reportResult(succeeded: boolean, message: string, description?: string): void {
  if (succeeded) {
    toast.success(message, { description });
    return;
  }
  toast.error("Veprimi nuk u krye.", {
    description: "Gjendja e aplikimit ose vendet e lira kanë ndryshuar. Shikojeni aplikimin përsëri.",
  });
}

/**
 * For `onCloseAutoFocus`: back to the element that opened the dialog, or to the one with `fallbackId` when the action
 * removed it. Without this, focus falls on the page body.
 */
export function returnFocus(event: Event, opener: HTMLElement | null, fallbackId: string): void {
  event.preventDefault();
  const target = opener?.isConnected ? opener : document.getElementById(fallbackId);
  target?.focus();
}
