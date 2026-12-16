"use client";

import { cn } from "cn";
import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { THEME_MODES } from "@/lib/preferences/theme";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const THEME_LABELS = { light: "e çelët", dark: "e errët", system: "sipas pajisjes" } as const;

function useThemeCycle() {
  const themeMode = usePreferencesStore((state) => state.themeMode);
  const setThemeMode = usePreferencesStore((state) => state.setThemeMode);

  const cycleTheme = () => {
    const currentIndex = THEME_MODES.indexOf(themeMode);
    setThemeMode(THEME_MODES[(currentIndex + 1) % THEME_MODES.length]);
  };
  return { label: THEME_LABELS[themeMode], cycleTheme };
}

export function ThemeSwitcher({ className }: { className?: string }) {
  const { label, cycleTheme } = useThemeCycle();

  return (
    <Button
      variant="ghost"
      size="icon"
      data-play=""
      className={cn(
        "text-main-ink hover:bg-tint-strong hover:text-main-ink dark:hover:bg-tint-strong size-11",
        className,
      )}
      onClick={cycleTheme}
      aria-label={`Ndrysho temën. Tani: ${label}`}
    >
      <ThemeIcon />
    </Button>
  );
}

/** In the menu of a phone, where the bar has no room for it. It looks like a page of the menu. */
export function ThemeMenuItem() {
  const { label, cycleTheme } = useThemeCycle();

  return (
    <Button
      variant="ghost"
      data-play=""
      className="hover:bg-sidebar-accent dark:hover:bg-sidebar-accent h-14 w-full justify-start gap-3 rounded-xl px-3 text-left"
      onClick={cycleTheme}
      aria-label={`Ndrysho temën. Tani: ${label}`}
    >
      <span className="text-main-ink shrink-0">
        <ThemeIcon />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-base leading-5.5 font-semibold">Tema</span>
        <span className="text-muted-foreground text-sm leading-4.5 font-normal first-letter:uppercase">{label}</span>
      </span>
    </Button>
  );
}

function ThemeIcon() {
  return (
    <>
      {/* SYSTEM */}
      <Monitor className="icon-nudge hidden size-5 [html[data-theme-mode=system]_&]:block" />

      {/* DARK (resolved) */}
      <Sun className="icon-nudge hidden size-5 dark:block [html[data-theme-mode=system]_&]:hidden" />

      {/* LIGHT (resolved) */}
      <Moon className="icon-nudge block size-5 dark:hidden [html[data-theme-mode=system]_&]:hidden" />
    </>
  );
}
