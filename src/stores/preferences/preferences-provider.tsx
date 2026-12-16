"use client";

import { createContext, use, useEffect, useState } from "react";

import { type StoreApi, useStore } from "zustand";

import { parseThemeMode, THEME_ATTRIBUTE, type ThemeMode } from "@/lib/preferences/theme";
import { applyThemeMode, subscribeToSystemTheme } from "@/lib/preferences/theme-utils";

import { createPreferencesStore, type PreferencesState } from "./preferences-store";

const PreferencesStoreContext = createContext<StoreApi<PreferencesState> | null>(null);

export function PreferencesStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState<StoreApi<PreferencesState>>(createPreferencesStore);

  // The boot script has already read the cookie and written the theme on <html>.
  useEffect(() => {
    store.setState({ themeMode: parseThemeMode(document.documentElement.getAttribute(THEME_ATTRIBUTE)) });
  }, [store]);

  useEffect(() => {
    let unsubscribeMedia: (() => void) | undefined;

    const subscribeForMode = (mode: ThemeMode) => {
      unsubscribeMedia?.();
      unsubscribeMedia = mode === "system" ? subscribeToSystemTheme(() => applyThemeMode("system")) : undefined;
    };

    subscribeForMode(store.getState().themeMode);

    const unsubscribeStore = store.subscribe((state, previousState) => {
      if (state.themeMode !== previousState.themeMode) subscribeForMode(state.themeMode);
    });

    return () => {
      unsubscribeMedia?.();
      unsubscribeStore();
    };
  }, [store]);

  return <PreferencesStoreContext.Provider value={store}>{children}</PreferencesStoreContext.Provider>;
}

export function usePreferencesStore<T>(selector: (state: PreferencesState) => T): T {
  const store = use(PreferencesStoreContext) as StoreApi<PreferencesState> | null;
  if (!store) throw new Error("Missing PreferencesStoreProvider");
  return useStore(store, selector);
}
