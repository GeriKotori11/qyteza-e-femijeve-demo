import Image from "next/image";

import { cn } from "cn";

const size = { width: 436, height: 384, unoptimized: true, loading: "eager" } as const;

/**
 * The logo of the centre, always whole. By day it has its own colours. At night its dark blue would sink into the ground,
 * so there the roof, the line and "Korçë" are light and the letters keep their colours. Both files are traces, see DESIGN.md.
 */
export function ClientLogo({
  alt = "",
  className,
}: {
  /** Empty where the name already stands beside it. */
  alt?: string;
  className?: string;
}) {
  return (
    <span className={cn("block", className)}>
      <Image {...size} src="/brand/qyteza-logo.svg" alt={alt} className="h-auto w-full dark:hidden" />
      <Image {...size} src="/brand/qyteza-logo-night.svg" alt={alt} className="hidden h-auto w-full dark:block" />
    </span>
  );
}
