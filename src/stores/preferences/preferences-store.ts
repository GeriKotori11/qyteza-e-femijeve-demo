import { createStore } from "zustand/vanilla";

import { setClientCookie } from "@/lib/cookie.client";
import { DEFAULT_THEME_MODE, THEME_COOKIE, type ThemeMode } from "@/lib/preferences/theme";
import { applyThemeMode } from "@/lib/preferences/theme-utils";

export type PreferencesState = {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
};

export const createPreferencesStore = () =>
  createStore<PreferencesState>()((set) => ({
    themeMode: DEFAULT_THEME_MODE,

    setThemeMode: (themeMode) => {
      applyThemeMode(themeMode);
      set({ themeMode });
      setClientCookie(THEME_COOKIE, themeMode);
    },
  }));
