"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center space-y-2 text-center">
      <h1 className="text-2xl font-semibold">Faqja nuk u gjet.</h1>
      <p className="text-muted-foreground">Kontrolloni adresën ose shkoni në fillim.</p>
      <Button asChild variant="outline">
        <Link prefetch={false} replace href="/">
          Shko në fillim
        </Link>
      </Button>
    </div>
  );
}
