import type { ReactNode } from "react";

import type { Metadata } from "next";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { APP_CONFIG } from "@/config/app-config";
import { fontVars } from "@/lib/fonts/registry";
import { DEFAULT_THEME_MODE } from "@/lib/preferences/theme";
import { ThemeBootScript } from "@/scripts/theme-boot";
import { PreferencesStoreProvider } from "@/stores/preferences/preferences-provider";

import "./globals.css";

export const metadata: Metadata = {
  applicationName: APP_CONFIG.name,
  title: {
    default: APP_CONFIG.meta.title,
    template: `%s · ${APP_CONFIG.name}`,
  },
  description: APP_CONFIG.meta.description,
  openGraph: {
    type: "website",
    siteName: APP_CONFIG.name,
    locale: "sq_AL",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="sq" data-theme-mode={DEFAULT_THEME_MODE} suppressHydrationWarning>
      <head>
        {/* Applies the chosen theme on load to avoid flicker and unnecessary server rerenders. */}
        <ThemeBootScript />
      </head>
      <body className={`${fontVars} min-h-screen antialiased`}>
        <TooltipProvider>
          <PreferencesStoreProvider>
            {children}
            <Toaster containerAriaLabel="Njoftimet" />
          </PreferencesStoreProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
