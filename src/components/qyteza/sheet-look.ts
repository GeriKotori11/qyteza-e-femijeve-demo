/** The white sheet at the side, for the record of a booking and for a new one. The head is as high as in Aplikimet. */
export const sheetLook = {
  content:
    "bg-card gap-0 text-[0.9375rem] ease-out outline-none data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-lg",
  header:
    "relative flex min-h-34 shrink-0 items-start justify-between gap-3 overflow-hidden px-5 py-5 sm:px-7 sm:py-5.5",
  title:
    "display text-foreground font-bold text-[1.75rem] text-balance break-words sm:text-(length:--record-title-size)",
  description: "text-muted-foreground mt-0.5 text-base leading-5.5",
  close:
    "text-main-ink hover:bg-foreground/8 absolute top-3 right-3 size-11 rounded-lg transition-[scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100",
} as const;
