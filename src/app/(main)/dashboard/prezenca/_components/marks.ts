import type { AttendanceMark } from "@/data/qyteza/types";

export const MARKS: readonly AttendanceMark[] = ["present", "absent", "excused"];

/** Albanian has two forms: 1 fëmijë mbetet, 2 fëmijë mbeten. */
export const plural = (count: number, one: string, other: string) => `${count} ${count === 1 ? one : other}`;
