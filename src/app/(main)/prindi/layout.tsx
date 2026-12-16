import type { ReactNode } from "react";

import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { welcomeOfPage } from "@/app/_components/people";
import { TopBar } from "@/components/qyteza/top-bar";
import { Button } from "@/components/ui/button";

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="bg-background min-h-dvh">
      <TopBar>
        {/* Must stay a client-side link: a full page load resets the shared in-memory demo data. */}
        <Button
          asChild
          variant="ghost"
          data-play=""
          className="text-main-ink hover:bg-tint-strong hover:text-main-ink dark:hover:bg-tint-strong h-11 gap-2 text-[0.9375rem] max-md:w-11 md:-ml-2.5"
        >
          <Link prefetch={false} href={welcomeOfPage("/prindi")}>
            <ArrowLeft className="icon-nudge size-5" />
            <span className="max-md:sr-only">Kthehu në fillim</span>
          </Link>
        </Button>
      </TopBar>
      <main className="mx-auto max-w-xl px-4 pt-4 pb-4 lg:max-w-6xl lg:px-8 lg:pt-7">{children}</main>
    </div>
  );
}
