import type { ReactNode } from "react";

import { DemoMoment } from "./demo-moment";

/** The one page header: what this page is and when, beside it a filter of the whole page, under it its other controls. */
export function PageHeader({
  title,
  description,
  aside,
  children,
}: {
  title: string;
  description?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="display text-main-ink text-4xl leading-none sm:leading-none sm:text-(length:--title-size)">
            {title}
          </h1>
          <div className="text-muted-foreground flex max-w-[90ch] flex-col text-[0.9375rem] leading-5.5">
            <DemoMoment />
            {description ? <p>{description}</p> : null}
          </div>
        </div>
        {aside}
      </div>
      {children ? <div className="flex flex-col gap-2 sm:flex-row sm:items-center">{children}</div> : null}
    </header>
  );
}
