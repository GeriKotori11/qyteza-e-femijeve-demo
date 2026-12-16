/**
 * Boot script that reads the chosen theme from its cookie.
 *
 * Runs early in <head> to put the theme on <html> before hydration, preventing a flicker and keeping RootLayout fully
 * static.
 */
import { DEFAULT_THEME_MODE, THEME_ATTRIBUTE, THEME_COOKIE, THEME_MODES } from "@/lib/preferences/theme";

export function ThemeBootScript() {
  const code = `
    (function () {
      try {
        var root = document.documentElement;
        var match = document.cookie.split("; ").find(function(c) {
          return c.startsWith("${THEME_COOKIE}=");
        });
        var saved = match ? decodeURIComponent(match.split("=")[1]) : null;
        var mode = ${JSON.stringify(THEME_MODES)}.indexOf(saved) >= 0 ? saved : "${DEFAULT_THEME_MODE}";
        var isDark =
          mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

        root.setAttribute("${THEME_ATTRIBUTE}", mode);
        root.classList.toggle("dark", isDark);
        root.style.colorScheme = isDark ? "dark" : "light";
      } catch (e) {
        console.warn("ThemeBootScript error:", e);
      }
    })();
  `;

  /* biome-ignore lint/security/noDangerouslySetInnerHtml: required for pre-hydration boot script */
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
