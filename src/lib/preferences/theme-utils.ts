import { THEME_ATTRIBUTE, type ThemeMode } from "./theme";

function isDark(mode: ThemeMode): boolean {
  return mode === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : mode === "dark";
}

export function applyThemeMode(mode: ThemeMode): void {
  const dark = isDark(mode);
  const root = document.documentElement;
  root.setAttribute(THEME_ATTRIBUTE, mode);
  root.classList.add("disable-transitions");
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  requestAnimationFrame(() => {
    root.classList.remove("disable-transitions");
  });
}

export function subscribeToSystemTheme(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
