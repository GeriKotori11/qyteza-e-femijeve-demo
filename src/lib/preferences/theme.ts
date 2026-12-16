export const THEME_MODES = ["light", "dark", "system"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];

export const DEFAULT_THEME_MODE: ThemeMode = "light";

/** The chosen theme is kept in this cookie and written on <html> in this attribute. */
export const THEME_COOKIE = "theme_mode";
export const THEME_ATTRIBUTE = "data-theme-mode";

export const parseThemeMode = (value: string | null): ThemeMode =>
  THEME_MODES.find((mode) => mode === value) ?? DEFAULT_THEME_MODE;
