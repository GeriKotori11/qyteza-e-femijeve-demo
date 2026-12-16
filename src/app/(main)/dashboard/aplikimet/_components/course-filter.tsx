import { cn } from "cn";

import { CourseTile } from "@/components/qyteza/course-symbol";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useQyteza } from "@/data/qyteza/store";

import { ALL_COURSES } from "./queues";

type CourseFilterProps = { value: string; onChange: (courseId: string) => void; className?: string };

/** The courses as buttons, where all of them fit beside the title. */
export function CourseButtons({ value, onChange, className }: CourseFilterProps) {
  const courses = useQyteza((state) => state.courses);

  return (
    <ToggleGroup
      type="single"
      aria-label="Kursi"
      spacing={2}
      value={value}
      // One is always chosen: pressing the chosen one again would otherwise clear it.
      onValueChange={(next) => next && onChange(next)}
      className={cn("shrink-0", className)}
    >
      <ToggleGroupItem value={ALL_COURSES} className={`${item} px-4`}>
        Të gjitha kurset
      </ToggleGroupItem>
      {courses.map((course) => (
        <ToggleGroupItem key={course.id} value={course.id} data-play="" className={`${item} gap-2 pr-3.5 pl-1.5`}>
          <CourseTile courseId={course.id} className="size-8" />
          {course.name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** The same choice as a list, for a narrow page. */
export function CourseSelect({ value, onChange, className }: CourseFilterProps) {
  const courses = useQyteza((state) => state.courses);

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn("bg-card w-full text-base font-medium data-[size=default]:h-11", className)}
        aria-label="Kursi"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectGroup>
          <SelectItem value={ALL_COURSES} className="min-h-10 pointer-coarse:min-h-11">
            Të gjitha kurset
          </SelectItem>
          {courses.map((course) => (
            <SelectItem key={course.id} value={course.id} className="min-h-10 pointer-coarse:min-h-11">
              <CourseTile courseId={course.id} className="size-7!" />
              {course.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

const item =
  "h-11 rounded-lg border border-border bg-card text-base font-medium transition-[scale,background-color,border-color,color] duration-150 ease-out hover:border-input hover:bg-card focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] data-[state=on]:border-transparent data-[state=on]:bg-main! data-[state=on]:text-(--main-foreground) motion-reduce:active:scale-100";
