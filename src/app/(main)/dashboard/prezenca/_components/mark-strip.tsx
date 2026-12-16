import { AttendanceDisc } from "@/components/qyteza/attendance-mark";
import type { Child, Session } from "@/data/qyteza/types";

/**
 * One disc for each child, in the order of the list. After the attendance is submitted they jump one after the other, a
 * wave through the group. The counts at the end of the list say the same in words.
 */
export function MarkStrip({ items, marks }: { items: Child[]; marks: Session["marks"] }) {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-x-0.75 gap-y-1.5 @lg:gap-x-1.5">
      {items.map((child, index) => (
        <span
          key={child.id}
          style={{ transitionDelay: `${Math.min(index * 28, 420)}ms` }}
          className="cheer:ease-settle cheer:-translate-y-2 transition-[translate] duration-200 ease-out"
        >
          <AttendanceDisc mark={marks[child.id] ?? null} isOnCourse className="block size-6 @lg:size-6.5" />
        </span>
      ))}
    </div>
  );
}
