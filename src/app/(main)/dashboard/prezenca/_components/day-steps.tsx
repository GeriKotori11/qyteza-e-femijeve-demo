import { StepButtons } from "@/components/qyteza/step-buttons";
import { DEMO_TODAY, formatLongDate } from "@/data/qyteza/format";

type DayStepsProps = {
  date: string;
  /** The nearest days with sessions. Missing at the first and at the last one. */
  previous?: string;
  next?: string;
  onChange: (date: string) => void;
};

/** The same three buttons and the same date as in the calendar of places. */
export function DaySteps({ date, previous, next, onChange }: DayStepsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <StepButtons
        hasNext={next !== undefined}
        hasPrevious={previous !== undefined}
        nextLabel="Dita tjetër me seanca"
        onStep={(direction) => {
          const day = direction === 1 ? next : previous;
          if (day) onChange(day);
        }}
        onToday={() => onChange(DEMO_TODAY)}
        previousLabel="Dita e mëparshme me seanca"
      />
      <p aria-live="polite" className="display text-xl whitespace-nowrap max-sm:order-first max-sm:w-full">
        {formatLongDate(date)}
      </p>
    </div>
  );
}
