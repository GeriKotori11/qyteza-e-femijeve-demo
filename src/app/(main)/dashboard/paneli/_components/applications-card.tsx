import { addDays, DEMO_TODAY, formatDayMonth } from "@/data/qyteza/format";
import { type ApplicationWeek, applicationsByWeek } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";

import { type Column, type ColumnBody, ColumnChart, columnPath } from "./column-chart";
import { Legend, LegendItem, NothingHere, PanelCard } from "./panel-card";
import { formatRange, formatSince, plural } from "./texts";
import { TipArea, TipNote, TipRow, TipTitle } from "./tip-area";

const weekText = ({ from }: ApplicationWeek): string => formatRange({ from, to: addDays(from, 6) });
const countText = (count: number): string => plural(count, "aplikim", "aplikime");
const NOT_FINISHED = "java nuk ka mbaruar";

type WeekColumn = Column & { week: ApplicationWeek };

function columnOf(week: ApplicationWeek): WeekColumn {
  const [day, month] = formatDayMonth(week.from).split(" ");
  return {
    id: week.from,
    total: week.count,
    text: `${weekText(week)}: ${countText(week.count)}${week.isCurrent ? `, ${NOT_FINISHED}` : ""}`,
    axis: { wide: [`nga ${day}`, month], narrow: [day, `${month.slice(0, 3)}.`] },
    week,
  };
}

/** How many families applied, whatever became of the application. */
export function ApplicationsCard({ courseId, className }: { courseId?: string; className?: string }) {
  const weeks = applicationsByWeek(useQyteza(), courseId);
  const total = weeks.reduce((sum, { count }) => sum + count, 0);

  return (
    <PanelCard
      title="Aplikimet sipas javëve"
      note={total > 0 ? `${total} ${formatSince(weeks[0].from)}` : `deri më ${formatDayMonth(DEMO_TODAY)}`}
      link={{ href: "/dashboard/aplikimet", text: "Aplikimet" }}
      filter={courseId}
      className={className}
    >
      {total > 0 ? (
        <>
          <TipArea
            label="Aplikimet sipas javëve"
            className="mt-2"
            renderTip={(id) => <WeekTip week={weeks.find(({ from }) => from === id)} />}
          >
            <ColumnChart items={weeks.map(columnOf)} body={WeekBody} />
          </TipArea>
          <Legend className="mt-auto">
            <LegendItem sign={<UnfinishedSign />}>{NOT_FINISHED}, vetëm aplikimet deri sot</LegendItem>
          </Legend>
        </>
      ) : (
        <NothingHere>Ende nuk ka aplikime{courseId ? " për këtë kurs" : null}.</NothingHere>
      )}
    </PanelCard>
  );
}

function WeekTip({ week }: { week: ApplicationWeek | undefined }) {
  if (!week) return null;
  return (
    <>
      <TipTitle>{weekText(week)}</TipTitle>
      <TipRow label="aplikime" value={week.count} />
      {week.isCurrent ? <TipNote>Java nuk ka mbaruar.</TipNote> : null}
    </>
  );
}

const WeekBody: ColumnBody<WeekColumn> = ({ item: { week }, x, width, floor, unit }) => {
  const height = week.count * unit;
  if (height <= 0) return <g />;
  const path = (inset: number) =>
    columnPath(x + inset, floor - height + inset, width - 2 * inset, height - inset, true);
  if (!week.isCurrent) return <path d={path(0)} className="fill-main-ink" />;
  return (
    <>
      <Stripes />
      <StripedPath d={path(0.75)} />
    </>
  );
};

/** A week that is not over is drawn light, so its low column is not taken for a fall. */
function StripedPath({ d }: { d: string }) {
  return <path d={d} fill="url(#paneli-stripes)" className="stroke-main-ink stroke-[1.5]" />;
}

function Stripes() {
  return (
    <pattern id="paneli-stripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" className="fill-card" />
      <rect width="4" height="8" className="fill-tint-strong" />
    </pattern>
  );
}

function UnfinishedSign() {
  return (
    <span
      aria-hidden="true"
      className="border-main-ink size-5 shrink-0 rounded-[0.375rem] border-[1.5px] bg-[repeating-linear-gradient(-45deg,var(--tint-strong)_0_4px,var(--card)_4px_8px)]"
    />
  );
}
