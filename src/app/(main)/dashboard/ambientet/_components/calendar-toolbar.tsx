import { cn } from "cn";
import { Plus } from "lucide-react";

import { actionLook } from "@/components/qyteza/action-look";
import { FilterMenu, type FilterProps } from "@/components/qyteza/filter-menu";
import { StepButtons } from "@/components/qyteza/step-buttons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Place } from "@/data/qyteza/types";

import type { CalendarView } from "./calendar-utils";

type CalendarToolbarProps = {
  view: CalendarView;
  dateLabel: string;
  places: Place[];
  placeId: string;
  isPublic: boolean;
  /** Not for the public view. */
  filterProps: FilterProps;
  onViewChange: (view: CalendarView) => void;
  onStep: (direction: -1 | 1) => void;
  onToday: () => void;
  onPlaceChange: (placeId: string) => void;
  onPublicChange: (isPublic: boolean) => void;
  onNewBooking: () => void;
};

/** When on the left, how and for whom on the right, and the one solid button at the end. */
export function CalendarToolbar({
  view,
  dateLabel,
  places,
  placeId,
  isPublic,
  filterProps,
  onViewChange,
  onStep,
  onToday,
  onPlaceChange,
  onPublicChange,
  onNewBooking,
}: CalendarToolbarProps) {
  const unit = view === "day" ? "Dita" : "Java";

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3">
      {/* A long week breaks its date in two, so that the line keeps its controls. */}
      <div className="flex items-center gap-x-4 gap-y-2 max-sm:contents sm:min-w-85 sm:flex-1">
        <StepButtons
          nextLabel={`${unit} tjetër`}
          onStep={onStep}
          onToday={onToday}
          previousLabel={`${unit} e mëparshme`}
        />
        <p
          aria-live="polite"
          className={cn(
            "display text-xl max-sm:order-first sm:leading-5.5",
            isPublic ? "max-sm:w-full" : "max-sm:grow max-sm:basis-[calc(100%-7rem)]",
          )}
        >
          {dateLabel}
        </p>
      </div>

      {/* At the end of the line of the date, where the other controls have a line of their own. */}
      {isPublic ? null : (
        <FilterMenu {...filterProps} className="max-sm:order-first max-sm:-mt-3 max-sm:-mb-1 xl:hidden" />
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 max-xl:w-full max-sm:contents xl:ml-auto">
        {isPublic ? null : (
          <FilterMenu {...filterProps} className="max-xl:hidden" labelClassName="max-[87.5rem]:hidden" />
        )}
        <ViewToggle onChange={onViewChange} view={view} />

        {view === "week" ? (
          <Select onValueChange={onPlaceChange} value={placeId}>
            <SelectTrigger
              aria-label="Ambienti"
              className="bg-card dark:bg-card dark:hover:bg-card w-full text-base font-medium data-[size=default]:h-11 sm:w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectGroup>
                {places.map((place) => (
                  <SelectItem className="min-h-10 text-base pointer-coarse:min-h-11" key={place.id} value={place.id}>
                    {place.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        ) : null}

        <Label className="min-h-11 cursor-pointer text-[0.9375rem] font-normal">
          <Switch checked={isPublic} onCheckedChange={onPublicChange} />
          Si e sheh publiku
        </Label>

        {isPublic ? null : (
          <Button
            className={cn(actionLook.solid, "max-xl:ml-auto max-sm:px-4")}
            data-play=""
            onClick={onNewBooking}
            size="lg"
          >
            <Plus className="icon-nudge size-5" data-icon="inline-start" />
            Rezervim i ri
          </Button>
        )}
      </div>
    </div>
  );
}

/** Two views, one mark that slides between them. Quieter than the solid button beside it. */
function ViewToggle({ view, onChange }: { view: CalendarView; onChange: (view: CalendarView) => void }) {
  return (
    <ToggleGroup
      aria-label="Pamja e kalendarit"
      className="bg-tint dark:bg-card relative grid grid-cols-2 gap-0 rounded-lg"
      onValueChange={(value) => {
        // Radix sends "" when the active item is pressed again. One view is always on.
        if (value === "day" || value === "week") onChange(value);
      }}
      type="single"
      value={view}
    >
      <span
        aria-hidden="true"
        className={cn(
          "bg-card dark:bg-tint-strong absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[0.55rem] shadow-xs transition-[translate] duration-200 ease-out motion-reduce:transition-none",
          view === "week" && "translate-x-full",
        )}
      />
      <ToggleGroupItem className={viewItem} value="day">
        Dita
      </ToggleGroupItem>
      <ToggleGroupItem className={viewItem} value="week">
        Java
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

const viewItem =
  "text-muted-foreground hover:text-main-ink data-[state=on]:text-main-ink focus-visible:ring-ring relative h-11 rounded-lg bg-transparent! px-4.5 text-base font-semibold transition-colors duration-150 ease-out focus-visible:border-transparent focus-visible:ring-2";
