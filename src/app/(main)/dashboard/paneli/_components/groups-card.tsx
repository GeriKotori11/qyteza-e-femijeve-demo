import type { CSSProperties } from "react";

import { cn } from "cn";
import { UserRound } from "lucide-react";

import { courseProps } from "@/components/qyteza/course-symbol";
import { PlaceMark } from "@/components/qyteza/place-strip";
import { attendancePeriod, type GroupOverview, percentPresent, sumPlaces } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";

import motion from "./motion.module.css";
import { Legend, LegendItem, PanelCard } from "./panel-card";
import { formatRange, freeText, plural } from "./texts";
import { markProps, TipArea, TipRow, TipTitle } from "./tip-area";
import { turn } from "./use-enter";

/** The symbols of a place, in the main ink, where they stand for all courses together. */
export const placeInk = { "--course": "var(--main-ink)", "--course-ground": "var(--card)" } as CSSProperties;

const titleOf = ({ course, ages }: GroupOverview): string => `${course} ${ages}`;
const queueText = (count: number): string => `${count} në radhë`;

/** Seven groups fit beside each other from 34rem, else four, on the smallest phone three, and then the rest. */
const columns = "grid-cols-3 @[18rem]/card:grid-cols-4 @[34rem]/card:grid-cols-7";

type GroupsCardProps = { groups: GroupOverview[]; courseId?: string; className?: string };

/** Every group is a house in the ground of its course, with one circle for each place, and its queue waits beside it. */
export function GroupsCard({ groups, courseId, className }: GroupsCardProps) {
  const period = useQyteza(periodText);
  const { waiting } = sumPlaces(groups);

  return (
    <PanelCard
      title="Grupet"
      note={`sot, ${waiting > 0 ? plural(waiting, "familje në radhë", "familje në radhë") : "askush në radhë"}`}
      link={{ href: "/dashboard/aplikimet", text: "Aplikimet" }}
      filter={courseId}
      className={className}
    >
      <TipArea
        label="Vendet e çdo grupi"
        renderTip={(id) => <HouseTip group={groups.find((group) => group.id === id)} />}
        className="mt-5"
      >
        <ul className={cn("grid", columns)}>
          {groups.map((group, index) => (
            <li key={group.id} className="row-span-2 grid grid-rows-subgrid text-[0.9375rem] leading-4.5">
              <div className="border-main-ink flex items-end gap-px border-b-2">
                <House group={group} order={index} />
                {group.waiting > 0 ? <Queue group={group} houseOrder={index} /> : null}
              </div>
              <div className="pt-2 pb-4">
                <p className="text-sm leading-4.75 font-semibold">{group.course}</p>
                <p className="text-muted-foreground text-sm leading-4.5">{group.ages}</p>
                <p className="mt-1.25 font-medium">{group.free > 0 ? freeText(group.free) : "Plot"}</p>
                {group.waiting > 0 ? <p className="font-semibold">{queueText(group.waiting)}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </TipArea>

      <div className="border-t pt-3.5">
        <h3 className="text-[0.9375rem] leading-5 font-semibold">
          Prezenca
          <span className="text-muted-foreground ml-1.5 font-normal">
            {period}, të pranishëm · mungesa · të justifikuara
          </span>
        </h3>
        <ul className={"mt-1.5 grid grid-cols-1 @[34rem]/card:grid-cols-7"}>
          {groups.map((group) => (
            <Presence key={group.id} group={group} />
          ))}
        </ul>
        <p className="text-muted-foreground mt-2 text-sm leading-5">
          Përqindja: të pranishmit nga të gjitha shënimet, edhe mungesat e justifikuara.
        </p>
      </div>

      <div style={placeInk} className="mt-auto">
        <Legend>
          <LegendItem sign={<PlaceMark place="enrolled" />}>i zënë</LegendItem>
          <LegendItem sign={<PlaceMark place="held" />}>i mbajtur</LegendItem>
          <LegendItem sign={<PlaceMark place="free" />}>i lirë</LegendItem>
          <LegendItem sign={<UserRound aria-hidden="true" className="text-main-ink size-4" strokeWidth={2.75} />}>
            familje në radhë
          </LegendItem>
        </Legend>
      </div>
    </PanelCard>
  );
}

const periodText = (state: Parameters<typeof attendancePeriod>[0]): string => formatRange(attendancePeriod(state));

function House({ group, order }: { group: GroupOverview; order: number }) {
  const { id, courseId, capacity, enrolled, held } = group;
  const text = `${titleOf(group)}: ${[
    `${enrolled} të zëna`,
    `${held} të mbajtura`,
    freeText(group.free),
    queueText(group.waiting),
  ].join(", ")}`;

  return (
    <span
      {...courseProps(courseId)}
      {...markProps(id, text, order === 0)}
      // Filled from the floor up.
      className="course-ground focus-visible:ring-ring flex w-15.75 shrink-0 flex-row flex-wrap-reverse justify-between gap-y-1.75 rounded-t-[0.875rem] px-2 pt-2.25 pb-1.5 outline-none focus-visible:ring-2 focus-visible:ring-inset"
    >
      {Array.from({ length: capacity }, (_, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: a place has no identity other than its position
          key={index}
          style={{ ...turn(index), "--house": order } as CSSProperties}
          className={cn("flex", index < enrolled + held && motion.place)}
        >
          <PlaceMark size="lg" place={placeAt(index, enrolled, held)} />
        </span>
      ))}
    </span>
  );
}

function placeAt(index: number, enrolled: number, held: number): "enrolled" | "held" | "free" {
  if (index < enrolled) return "enrolled";
  return index < enrolled + held ? "held" : "free";
}

/** More than this is said by the number under the house. */
const QUEUE_SHOWN = 7;

/** The families come one after another when the house is full, from the floor up like the children. */
function Queue({ group, houseOrder }: { group: GroupOverview; houseOrder: number }) {
  const shown = Math.min(group.waiting, QUEUE_SHOWN);
  const afterHouse = { "--house": houseOrder, "--taken": group.enrolled + group.held };
  return (
    <span aria-hidden="true" className="text-main-ink grid gap-1 pb-0.5">
      {Array.from({ length: shown }, (_, index) => (
        <UserRound
          // biome-ignore lint/suspicious/noArrayIndexKey: the families are only counted here
          key={index}
          style={{ ...turn(shown - 1 - index), ...afterHouse } as CSSProperties}
          className={cn(motion.family, "size-3.75")}
          strokeWidth={2.75}
        />
      ))}
    </span>
  );
}

function HouseTip({ group }: { group: GroupOverview | undefined }) {
  if (!group) return null;
  return (
    <div {...courseProps(group.courseId)}>
      <TipTitle>{titleOf(group)}</TipTitle>
      <TipRow sign={<PlaceMark place="enrolled" />} label="të zëna" value={group.enrolled} />
      <TipRow sign={<PlaceMark place="held" />} label="të mbajtura" value={group.held} />
      <TipRow sign={<PlaceMark place="free" />} label="të lira" value={group.free} />
      <TipRow
        sign={<UserRound className="text-main-ink size-4" strokeWidth={2.75} />}
        label="familje në radhë"
        value={group.waiting}
      />
    </div>
  );
}

/** Under its house where the houses stand in one row, else a line with the name of the group. */
function Presence({ group }: { group: GroupOverview }) {
  const { present, absent, excused } = group.marks;
  const percent = percentPresent(group.marks);
  return (
    <li className="flex items-baseline gap-3 py-0.5 @[34rem]/card:block @[34rem]/card:py-0">
      <span className="mr-auto text-[0.9375rem] @[34rem]/card:sr-only">{titleOf(group)}</span>
      {percent === null ? (
        <span className="text-muted-foreground text-sm">pa shënime</span>
      ) : (
        <>
          <span className="text-lg leading-5.5 font-semibold @[34rem]/card:block">{percent}%</span>
          <span
            aria-hidden="true"
            className="text-muted-foreground w-17 text-right text-sm leading-4.5 @[34rem]/card:block @[34rem]/card:text-left"
          >
            {present} · {absent} · {excused}
          </span>
          <span className="sr-only">
            {present} të pranishëm, {absent} mungesa, {excused} të justifikuara
          </span>
        </>
      )}
    </li>
  );
}
