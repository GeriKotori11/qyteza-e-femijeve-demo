import { CourseShape, courseProps } from "./course-symbol";

const toys = [
  { id: "pikture", at: "translate(176 90) scale(.6)" },
  { id: "matematike", at: "translate(60 85) scale(.65)" },
  { id: "kitare", at: "translate(111 66.75) scale(.74)" },
  { id: "futboll", at: "translate(22 112) scale(.38)" },
];

/**
 * The town of the opening screen, small, at the foot of the menu. Each shape answers when the pointer is on it. When the
 * menu folds, the window moves over to the guitar. A low window has no room for it.
 */
export function SidebarTown() {
  return (
    <div className="daylight overflow-hidden [@media(max-height:42rem)]:hidden">
      <svg
        viewBox="0 0 248 150"
        aria-hidden="true"
        className="mx-3 block w-56 max-w-none transition-transform duration-200 ease-out group-data-[collapsible=icon]:-translate-x-[6.96875rem] motion-reduce:transition-none"
      >
        <circle cx="148" cy="72" r="42" fill="var(--kitare-ground)" />
        {toys.map(({ id, at }) => (
          <g key={id} {...courseProps(id)}>
            <g data-play="" transform={at}>
              <CourseShape courseId={id} size="figure" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
