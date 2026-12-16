import { cn } from "cn";

import { ATTENDANCE_ICONS } from "@/components/qyteza/attendance-mark";
import { DEMO_TODAY, formatDayMonth, formatWeekdayShort } from "@/data/qyteza/format";
import {
  type AttendanceDay,
  allMarks,
  attendanceByDay,
  attendancePeriod,
  percentPresent,
  sessionSummary,
} from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";
import type { AttendanceMark } from "@/data/qyteza/types";

import { type Column, type ColumnBody, ColumnChart, columnPath } from "./column-chart";
import { Legend, LegendItem, NothingHere, PanelCard } from "./panel-card";
import { formatDay, formatRange, plural } from "./texts";
import { TipArea, TipNote, TipRow, TipTitle } from "./tip-area";

/** From the floor up. */
const MARKS: { mark: AttendanceMark; one: string; label: string; fill: string; sign: string }[] = [
  { mark: "present", one: "i pranishëm", label: "të pranishëm", fill: "fill-main-ink", sign: "bg-main-ink text-card" },
  { mark: "absent", one: "mungesë", label: "mungesa", fill: "fill-(--absent)", sign: "bg-(--absent) text-card" },
  {
    mark: "excused",
    one: "e justifikuar",
    label: "të justifikuara",
    fill: "fill-(--excused)",
    sign: "bg-(--excused) text-(--on-marigold)",
  },
];

const shareText = (day: AttendanceDay): string =>
  `${day.present} nga ${plural(allMarks(day), "shënim", "shënime")}: ${percentPresent(day)}%`;

type DayColumn = Column & { day: AttendanceDay };

function columnOf(day: AttendanceDay): DayColumn {
  const name = day.date === DEMO_TODAY ? "Sot" : formatWeekdayShort(day.date);
  return {
    id: day.date,
    total: allMarks(day),
    text: `${formatDay(day.date)}: ${MARKS.map(({ mark, one, label }) => plural(day[mark], one, label)).join(", ")}. ${shareText(day)}`,
    axis: {
      wide: [name, shortDate(day.date)],
      narrow: [name, String(Number(day.date.slice(8)))],
    },
    day,
  };
}

/** "14 dhj." */
function shortDate(date: string): string {
  const [number, month] = formatDayMonth(date).split(" ");
  return `${number} ${month.slice(0, 3)}.`;
}

/** Do the children come, day by day. Only submitted attendance counts. */
export function AttendanceCard({ courseId, className }: { courseId?: string; className?: string }) {
  const state = useQyteza();
  const days = attendanceByDay(state, courseId);
  const sessions = sessionSummary(state, courseId);

  return (
    <PanelCard
      title="Prezenca sipas ditëve"
      note={formatRange(attendancePeriod(state))}
      link={{ href: "/dashboard/prezenca", text: "Prezenca" }}
      filter={courseId}
      className={className}
    >
      {days.length > 0 ? (
        <>
          <TipArea
            label="Prezenca sipas ditëve"
            className="mt-2"
            renderTip={(id) => <DayTip day={days.find(({ date }) => date === id)} />}
          >
            <ColumnChart items={days.map(columnOf)} hasScale body={DayBody} />
          </TipArea>
          <Legend>
            {MARKS.map(({ mark, label }) => (
              <LegendItem key={mark} sign={<MarkSign mark={mark} />}>
                {label} {days.reduce((sum, day) => sum + day[mark], 0)}
              </LegendItem>
            ))}
          </Legend>
        </>
      ) : (
        <NothingHere>Ende nuk ka prezencë të dorëzuar{courseId ? " për këtë kurs" : null}.</NothingHere>
      )}
      <p className="text-muted-foreground mt-auto pt-3.5 text-sm leading-5">{sessionsText(sessions)}</p>
    </PanelCard>
  );
}

/** Says also what is not in the chart. Nothing to say while no session took place. */
function sessionsText({
  submitted,
  incomplete,
  missing,
  cancelled,
  cancelledToday,
}: ReturnType<typeof sessionSummary>): string {
  if (submitted + missing + cancelled === 0) return "";
  const parts = [
    `${plural(submitted, "seancë e dorëzuar", "seanca të dorëzuara")}${incomplete > 0 ? ` (${incomplete} me fëmijë pa shënuar)` : ""}`,
    missing > 0 ? `${missing} pa prezencë të dorëzuar, jashtë përqindjes` : "asnjë pa prezencë të dorëzuar",
  ];
  if (cancelled > 0) {
    parts.push(`${plural(cancelled, "e anuluar", "të anuluara")}${cancelled === cancelledToday ? " sot" : ""}`);
  }
  return `${parts.join(", ")}.`;
}

function MarkSign({ mark }: { mark: AttendanceMark }) {
  const Icon = ATTENDANCE_ICONS[mark];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[0.375rem]",
        MARKS.find((item) => item.mark === mark)?.sign,
      )}
    >
      <Icon className="size-3.25" strokeWidth={3} />
    </span>
  );
}

function DayTip({ day }: { day: AttendanceDay | undefined }) {
  if (!day) return null;
  return (
    <>
      <TipTitle>{formatDay(day.date)}</TipTitle>
      {MARKS.map(({ mark, label }) => (
        <TipRow key={mark} sign={<MarkSign mark={mark} />} label={label} value={day[mark]} />
      ))}
      <TipNote>{shareText(day)}</TipNote>
    </>
  );
}

/** Between two parts. */
const GAP = 2;
/** The part of the present has its number where the number fits. */
const LOWEST_WITH_NUMBER = 20;

const DayBody: ColumnBody<DayColumn> = ({ item: { day }, x, width, floor, unit }) => {
  const parts = MARKS.filter(({ mark }) => day[mark] > 0);
  let top = floor;
  return (
    <>
      {parts.map(({ mark, fill }, index) => {
        const gap = index > 0 ? GAP : 0;
        const full = day[mark] * unit;
        top -= full;
        const height = Math.max(1, full - gap);
        return (
          <g key={mark}>
            <path d={columnPath(x, top, width, height, index === parts.length - 1)} className={fill} />
            {mark === "present" && height >= LOWEST_WITH_NUMBER ? (
              <text x={x + width / 2} y={top + 16} textAnchor="middle" className="fill-card text-sm font-medium">
                {day.present}
              </text>
            ) : null}
          </g>
        );
      })}
    </>
  );
};
