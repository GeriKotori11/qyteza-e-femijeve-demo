const size =
  "h-11 rounded-lg px-5 text-base transition-[scale,translate,background-color,color] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100";

/**
 * The three weights of an action, for `className` of `Button` and of the dialog buttons: one solid in view, the tinted
 * ones beside it, and the quiet one for a refusal, which must never be the button a hurried hand finds first.
 */
export const actionLook = {
  solid: `${size} bg-main font-semibold text-(--main-foreground) hover:bg-main-strong`,
  tinted: `${size} border-transparent bg-tint font-semibold text-main-ink hover:bg-tint-strong hover:text-main-ink aria-expanded:bg-tint-strong aria-expanded:text-main-ink dark:border-transparent dark:bg-tint dark:hover:bg-tint-strong`,
  /** Only inside a dialog that asks whether to refuse or cancel. Important, because the dialog button adds its own colours. */
  refuse: `${size} bg-destructive! font-semibold text-card! hover:opacity-90`,
  quiet: `${size} px-3 font-medium text-main-ink underline-offset-4 hover:bg-transparent hover:text-main-ink hover:underline aria-expanded:bg-transparent dark:hover:bg-transparent`,
} as const;
