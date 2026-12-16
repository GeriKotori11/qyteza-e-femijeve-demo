/** The white sheet of every dialog, for `className` of the parts of `AlertDialog` and `Dialog`. */
export const dialogLook = {
  content:
    "max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto rounded-2xl bg-card p-6 text-base ring-border sm:max-w-lg data-[size=default]:sm:max-w-lg",
  title: "display text-2xl leading-7 text-balance",
  description: "text-base leading-6",
  footer: "m-0 border-0 bg-transparent p-0",
} as const;
