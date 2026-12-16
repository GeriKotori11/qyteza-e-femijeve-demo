import { PlaceMark } from "@/components/qyteza/place-strip";
import { DEMO_TODAY, formatDayMonth } from "@/data/qyteza/format";
import { type GroupOverview, sumPlaces } from "@/data/qyteza/overview";

import { placeInk } from "./groups-card";
import { PanelCard } from "./panel-card";
import { Ring, RingRow, type RingSlice } from "./ring";
import { TipArea, TipRow, TipTitle } from "./tip-area";

const KINDS = [
  { id: "enrolled", label: "të zëna", look: "var(--main-ink)" },
  { id: "held", label: "të mbajtura", look: "held" },
  { id: "free", label: "të lira", look: "free" },
] as const;

/** All places of the shown groups together. */
export function PlacesCard({ groups, courseId }: { groups: GroupOverview[]; courseId?: string }) {
  const all = sumPlaces(groups);
  const shares = (kind: "enrolled" | "held" | "free") => groups.filter((group) => group[kind] > 0);
  const slices = KINDS.map(
    ({ id, label, look }): RingSlice => ({
      id,
      look,
      value: all[id],
      label: String(all[id]),
      text: `${all[id]} ${label}: ${shares(id)
        .map((group) => `${group.course} ${group.ages} – ${group[id]}`)
        .join(", ")}`,
    }),
  );

  return (
    <PanelCard title="Vendet në grupe" note={`sot, ${formatDayMonth(DEMO_TODAY)}`} filter={courseId}>
      <TipArea
        label="Vendet e zëna, të mbajtura dhe të lira"
        className="mt-2 flex flex-1"
        renderTip={(id) => {
          const kind = KINDS.find((item) => item.id === id);
          if (!kind) return null;
          return (
            <>
              <TipTitle>
                {all[kind.id]} {kind.label}
              </TipTitle>
              {shares(kind.id).map((group) => (
                <TipRow key={group.id} label={`${group.course} ${group.ages}`} value={group[kind.id]} />
              ))}
            </>
          );
        }}
      >
        <Ring slices={slices} total={String(all.capacity)} unit="vende">
          {KINDS.map(({ id, label }) => (
            <RingRow
              key={id}
              sign={
                <span style={placeInk} className="flex">
                  <PlaceMark place={id} />
                </span>
              }
              label={label}
              value={all[id]}
            />
          ))}
        </Ring>
      </TipArea>
    </PanelCard>
  );
}
