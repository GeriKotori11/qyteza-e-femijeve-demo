import type { SVGProps } from "react";

/**
 * The small mark: the sun, the roof and the ball of the town, where the logo of the centre would be too small to read (tab
 * icon, folded menu). `createAppIcon` draws it on the server through `next/og`, which does not know the CSS variables, so
 * the colours of the courses are repeated here.
 */
export function AppLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" {...props}>
      <circle cx="15" cy="8.5" r="7.5" fill="#fadb8e" />
      <path d="M1.5 22A1 1 0 0 1 0.6 20.5L8.6 5.2A1 1 0 0 1 10.4 5.2L18.4 20.5A1 1 0 0 1 17.5 22Z" fill="#4f7bd0" />
      <path d="M11 22A6.5 6.5 0 0 1 24 22Z" fill="#e2705a" />
    </svg>
  );
}
