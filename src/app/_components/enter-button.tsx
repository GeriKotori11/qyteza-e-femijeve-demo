"use client";

import { type FocusEvent, useEffect, useRef } from "react";

import Link from "next/link";

import { ArrowRight } from "lucide-react";

import styles from "./opening.module.css";

/** Set by hand on the DOM: it is no state of the application, and the poster stays on the server. */
function cheer(course: string, isGlad: boolean) {
  for (const toy of document.querySelectorAll(`[data-toy="${course}"]`)) toy.toggleAttribute("data-cheer", isGlad);
}

/** The one way in. The shape of the person is glad while the button is pointed at or has the keyboard. */
export function EnterButton({ href, label, course }: { href: string; label: string; course: string }) {
  const lastCourse = useRef(course);

  // Another person: their shape answers once, so the eye finds it.
  useEffect(() => {
    if (lastCourse.current === course) return;
    lastCourse.current = course;
    cheer(course, true);
    const timer = setTimeout(() => cheer(course, false), 400);
    return () => {
      clearTimeout(timer);
      cheer(course, false);
    };
  }, [course]);

  const onFocus = (event: FocusEvent<HTMLAnchorElement>) => {
    if (event.currentTarget.matches(":focus-visible")) cheer(course, true);
  };

  return (
    <Link
      href={href}
      prefetch={false}
      className={styles.enter}
      onPointerEnter={() => cheer(course, true)}
      onPointerLeave={() => cheer(course, false)}
      onFocus={onFocus}
      onBlur={() => cheer(course, false)}
    >
      <span aria-hidden="true" className={styles.light} />
      <span className={styles.enterLabel}>{label}</span>
      <ArrowRight aria-hidden="true" className={styles.arrow} strokeWidth={2.25} />
    </Link>
  );
}
