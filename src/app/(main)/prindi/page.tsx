import type { Metadata } from "next";

import { ClientLogo } from "@/components/qyteza/client-logo";
import { DemoMoment } from "@/components/qyteza/demo-moment";
import { APP_CONFIG } from "@/config/app-config";

import { MyChildren } from "./_components/my-children";

export const metadata: Metadata = {
  title: "Fëmijët e mi",
};

export default function Page() {
  return (
    // The space at the end keeps the last button clear of the toasts.
    <div className="flex flex-col gap-4 pb-20">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="display text-main-ink text-[2.25rem] sm:text-(length:--title-size)">Fëmijët e mi</h1>
          <div className="text-muted-foreground text-[0.9375rem] leading-5.5">
            <DemoMoment />
          </div>
        </div>
        <ClientLogo alt={`${APP_CONFIG.name}, Korçë`} className="w-24 shrink-0 sm:w-32" />
      </header>
      <MyChildren />
    </div>
  );
}
