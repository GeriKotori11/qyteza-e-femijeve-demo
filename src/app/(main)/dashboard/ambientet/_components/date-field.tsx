import { useState } from "react";

import { CalendarDays } from "lucide-react";
import { sq } from "react-day-picker/locale";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DEMO_TODAY, formatLongDate } from "@/data/qyteza/format";

// The picker works with Date objects at local midnight. Both directions read local parts, so no time zone gets in.
function toDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIso(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

type DateFieldProps = {
  id: string;
  value: string;
  isInvalid: boolean;
  onChange: (date: string) => void;
  /** What the date is, for screen readers, e.g. "Nga". */
  label?: string;
};

export function DateField({ id, value, isInvalid, onChange, label = "Data" }: DateFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger asChild>
        <Button
          aria-invalid={isInvalid}
          // The field label would hide the chosen date from screen readers.
          aria-label={`${label}: ${formatLongDate(value)}`}
          className="border-input bg-card hover:bg-card dark:bg-card h-11 justify-between rounded-lg px-2.5 text-base font-normal"
          id={id}
          variant="outline"
        >
          {formatLongDate(value)}
          <CalendarDays className="text-main-ink size-4.5" data-icon="inline-end" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          autoFocus
          defaultMonth={toDate(value)}
          disabled={{ before: toDate(DEMO_TODAY) }}
          labels={{ labelDayButton: (date) => formatLongDate(toIso(date)) }}
          locale={sq}
          mode="single"
          onSelect={(date) => {
            if (date) onChange(toIso(date));
            setOpen(false);
          }}
          selected={toDate(value)}
          startMonth={toDate(DEMO_TODAY)}
          today={toDate(DEMO_TODAY)}
        />
      </PopoverContent>
    </Popover>
  );
}
