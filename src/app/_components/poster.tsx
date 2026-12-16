import type { CSSProperties, ReactNode } from "react";

import { CourseShape, courseProps } from "@/components/qyteza/course-symbol";
import { sampleData } from "@/data/qyteza/sample-data";

import styles from "./opening.module.css";

type CourseId = "futboll" | "matematike" | "kitare" | "pikture";

/** One toy on the shelf. It hops up in its turn, and is glad when the button under it is about to open its page. */
function Toy({
  course,
  order,
  at,
  children,
}: {
  course: CourseId;
  order: number;
  /** Where the shape stands. */
  at?: string;
  /** Instead of the shape of the course. */
  children?: ReactNode;
}) {
  const { style, ...colours } = courseProps(course);
  return (
    <g {...colours} style={{ ...style, "--order": order } as CSSProperties} className={styles.toy}>
      <g data-toy={at && course} className={styles.nudge}>
        {at ? (
          <g data-play="" transform={at}>
            <CourseShape courseId={course} size="poster" />
          </g>
        ) : null}
        {children}
      </g>
    </g>
  );
}

const sun = { fill: "var(--course-ground)" };

/** Four compositions of the same town. CSS shows the one that fits the window. All stand on the wall, so the foot stays. */
export function Poster() {
  const label = sampleData.courses.map(({ name }) => name).join(", ");
  // The whole drawing is always in view, with room over the guitar for its movement.
  const middle = "xMidYMax meet";
  const right = "xMaxYMax meet";

  return (
    <>
      <svg role="img" aria-label={label} preserveAspectRatio={middle} viewBox="0 0 390 540" className={styles.phone}>
        <Toy course="kitare" order={0}>
          <circle cx="252" cy="424" r="88" {...sun} />
        </Toy>
        <Toy course="pikture" order={2} at="translate(272 440) scale(1)" />
        <Toy course="matematike" order={1} at="translate(80 428) scale(1.12)" />
        <Toy course="kitare" order={3} at="translate(171 410.63) scale(1.15)" />
        <Toy course="futboll" order={4} at="translate(12 460) scale(.8)" />
      </svg>

      <svg role="img" aria-label={label} preserveAspectRatio={middle} viewBox="0 0 820 860" className={styles.tablet}>
        <Toy course="kitare" order={0}>
          <circle cx="685" cy="620" r="170" {...sun} />
        </Toy>
        <Toy course="pikture" order={2} at="translate(50 595) scale(2.65)" />
        <Toy course="matematike" order={1} at="translate(209 550) scale(3.1)" />
        <Toy course="kitare" order={3} at="translate(474 533.75) scale(2.9)" />
        <Toy course="futboll" order={4} at="translate(680 755) scale(1.05)" />
      </svg>

      <svg role="img" aria-label={label} preserveAspectRatio={right} viewBox="0 0 1440 696" className={styles.desktop}>
        <Toy course="kitare" order={0}>
          <circle cx="930" cy="316" r="282" {...sun} />
        </Toy>
        <Toy course="pikture" order={2} at="translate(1020 346) scale(3.5)" />
        <Toy course="matematike" order={1} at="translate(410 346) scale(3.5)" />
        <Toy course="kitare" order={3} at="translate(706 302.25) scale(3.5)" />
        <Toy course="futboll" order={4} at="translate(212 494.0) scale(2.02)" />
      </svg>

      <svg role="img" aria-label={label} preserveAspectRatio={right} viewBox="0 0 1920 860" className={styles.wide}>
        <Toy course="kitare" order={0}>
          <circle cx="1255" cy="396" r="350" {...sun} />
        </Toy>
        <Toy course="pikture" order={2} at="translate(1352 370) scale(4.9)" />
        <Toy course="matematike" order={1} at="translate(559 390) scale(4.7)" />
        <Toy course="kitare" order={3} at="translate(961 376.25) scale(4.3)" />
        <Toy course="futboll" order={4} at="translate(296 618.0) scale(2.42)" />
      </svg>
    </>
  );
}
