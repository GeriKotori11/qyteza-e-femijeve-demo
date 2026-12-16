import { type MouseEvent, useRef } from "react";

import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { flushSync } from "react-dom";

import { actionLook } from "@/components/qyteza/action-look";
import { Button } from "@/components/ui/button";

type StepButtonsProps = {
  previousLabel: string;
  nextLabel: string;
  hasPrevious?: boolean;
  hasNext?: boolean;
  onStep: (direction: -1 | 1) => void;
  onToday: () => void;
};

/** Back, today, forward: the same three buttons wherever a screen shows one day or one week. */
export function StepButtons({
  previousLabel,
  nextLabel,
  hasPrevious = true,
  hasNext = true,
  onStep,
  onToday,
}: StepButtonsProps) {
  const todayRef = useRef<HTMLButtonElement>(null);

  function step({ currentTarget }: MouseEvent<HTMLButtonElement>, direction: -1 | 1) {
    flushSync(() => onStep(direction));
    // At the first and the last step the pressed button is disabled now, which would drop the keyboard focus.
    if (currentTarget.disabled) todayRef.current?.focus();
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        aria-label={previousLabel}
        className={cn(actionLook.tinted, "size-11 px-0")}
        data-play=""
        disabled={!hasPrevious}
        onClick={(event) => step(event, -1)}
        size="icon-lg"
        variant="outline"
      >
        <ChevronLeft className="icon-nudge size-5" />
      </Button>
      <Button className={cn(actionLook.tinted, "px-4")} onClick={onToday} ref={todayRef} variant="outline">
        Sot
      </Button>
      <Button
        aria-label={nextLabel}
        className={cn(actionLook.tinted, "size-11 px-0")}
        data-play=""
        disabled={!hasNext}
        onClick={(event) => step(event, 1)}
        size="icon-lg"
        variant="outline"
      >
        <ChevronRight className="icon-nudge size-5" />
      </Button>
    </div>
  );
}
