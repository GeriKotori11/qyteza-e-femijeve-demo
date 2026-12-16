import { cn } from "cn";

import { CourseTile } from "@/components/qyteza/course-symbol";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Week } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";

import { formatRange } from "./texts";

export const ALL_COURSES = "all";

type PanelFiltersProps = {
  courseId: string;
  onCourseChange: (courseId: string) => void;
  weeks: readonly Week[];
  /** The Monday of the chosen week. */
  weekFrom: string;
  onWeekChange: (from: string) => void;
  className?: string;
};

/** Each one says what it rules: the cards about courses, or the cards about places. */
export function PanelFilters(props: PanelFiltersProps) {
  const { courseId, onCourseChange, weeks, weekFrom, onWeekChange, className } = props;
  const courses = useQyteza((state) => state.courses);
  const course = courses.find(({ id }) => id === courseId);
  const week = weeks.find(({ from }) => from === weekFrom);

  return (
    <div className={cn("flex-wrap gap-2", className)}>
      <Select value={courseId} onValueChange={onCourseChange}>
        <SelectTrigger aria-label={`Kurset: ${course?.name ?? "të gjitha"}`} className={trigger}>
          <span className="text-muted-foreground font-normal">Kurset:</span>
          <SelectValue>{course?.name ?? "të gjitha"}</SelectValue>
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          <SelectGroup>
            <SelectItem value={ALL_COURSES} className={item}>
              Të gjitha kurset
            </SelectItem>
            {courses.map(({ id, name }) => (
              <SelectItem key={id} value={id} className={item}>
                <CourseTile courseId={id} className="size-7!" />
                {name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select value={weekFrom} onValueChange={onWeekChange}>
        <SelectTrigger aria-label={`Ambientet: ${week ? formatRange(week) : ""}`} className={trigger}>
          <span className="text-muted-foreground font-normal">Ambientet:</span>
          <SelectValue>{week ? formatRange(week) : null}</SelectValue>
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          <SelectGroup>
            {weeks.map(({ from, to }) => (
              <SelectItem key={from} value={from} className={item}>
                {formatRange({ from, to })}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

const trigger =
  "bg-card dark:bg-card [&_svg]:text-main-ink! grow justify-start gap-1.5 rounded-lg pr-3 pl-4 text-base font-medium data-[size=default]:h-11 sm:grow-0 [&>svg]:ml-auto";
const item = "min-h-10 text-[0.9375rem] pointer-coarse:min-h-11";
