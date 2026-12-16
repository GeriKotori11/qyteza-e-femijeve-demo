import { hoursByKind, type Week } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";
import { ENTRY_KIND_LABELS } from "@/data/qyteza/types";

import { KindSign } from "./kind-sign";
import { NothingHere, PanelCard } from "./panel-card";
import { Ring, RingRow, type RingSlice } from "./ring";
import { formatHours, formatRange } from "./texts";
import { TipArea, TipRow, TipTitle } from "./tip-area";

/** What the hours of all places went to. */
export function KindsCard({ week }: { week: Week }) {
  const kinds = hoursByKind(useQyteza(), week);
  const total = kinds.reduce((sum, { hours }) => sum + hours, 0);
  const slices = kinds.map(
    ({ kind, hours, places }): RingSlice => ({
      id: kind,
      value: hours,
      label: formatHours(hours),
      look: `var(--kind-${kind})`,
      text: `${ENTRY_KIND_LABELS[kind]}, ${formatHours(hours)} orë: ${places
        .map((place) => `${place.name} – ${formatHours(place.hours)}`)
        .join(", ")}`,
    }),
  );

  return (
    <PanelCard
      title="Orët e zëna"
      note={`sipas llojit, ${formatRange(week)}`}
      link={{ href: "/dashboard/ambientet", text: "Kalendari" }}
      filter={week.from}
    >
      {total > 0 ? (
        <TipArea
          label="Orët e zëna sipas llojit"
          className="mt-2 flex flex-1"
          renderTip={(id) => {
            const item = kinds.find(({ kind }) => kind === id);
            if (!item) return null;
            return (
              <>
                <TipTitle>
                  {ENTRY_KIND_LABELS[item.kind]}, {formatHours(item.hours)} orë
                </TipTitle>
                {item.places.map(({ id: placeId, name, hours }) => (
                  <TipRow key={placeId} label={name} value={formatHours(hours)} />
                ))}
              </>
            );
          }}
        >
          <Ring slices={slices} total={formatHours(total)} unit="orë">
            {kinds.map(({ kind, hours }) => (
              <RingRow
                key={kind}
                sign={<KindSign kind={kind} />}
                label={ENTRY_KIND_LABELS[kind]}
                value={formatHours(hours)}
              />
            ))}
          </Ring>
        </TipArea>
      ) : (
        <NothingHere>Në këtë javë nuk ka orë të zëna.</NothingHere>
      )}
    </PanelCard>
  );
}
