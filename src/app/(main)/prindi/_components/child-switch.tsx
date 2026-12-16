"use client";

import { BellDot } from "lucide-react";

import { CourseTile } from "@/components/qyteza/course-symbol";
import { PersonAvatar } from "@/components/qyteza/person-avatar";
import { StatusSquare } from "@/components/qyteza/status-mark";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatAge } from "@/data/qyteza/format";
import { childAge } from "@/data/qyteza/selectors";
import { useQyteza } from "@/data/qyteza/store";
import type { Child } from "@/data/qyteza/types";

import { courseOfChild, familyActions } from "./family";

type ChildSwitchProps = { items: Child[]; selectedId: string; onSelect: (childId: string) => void };

/** Each child with the shape of their course. The chosen one has the frame in the main colour. */
export function ChildSwitch({ items, selectedId, onSelect }: ChildSwitchProps) {
  return (
    <ToggleGroup
      type="single"
      aria-label="Zgjidhni fëmijën"
      className="grid w-full grid-cols-2 gap-2 sm:max-w-md sm:gap-3"
      value={selectedId}
      // An empty value means the selected child was tapped again: somebody must stay selected.
      onValueChange={(childId) => childId && onSelect(childId)}
    >
      {items.map((child) => (
        <ChildButton key={child.id} child={child} />
      ))}
    </ToggleGroup>
  );
}

function ChildButton({ child }: { child: Child }) {
  const state = useQyteza();
  const courseId = courseOfChild(state, child.id);

  return (
    <ToggleGroupItem
      value={child.id}
      data-play=""
      className="bg-card! inset-ring-border hover:inset-ring-input data-[state=on]:inset-ring-main-ink! focus-visible:ring-ring focus-visible:ring-offset-background h-auto min-h-17 min-w-0 justify-start gap-2.5 rounded-2xl p-2.5 text-base whitespace-normal inset-ring-1 transition-[scale,box-shadow] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] data-[state=on]:inset-ring-2 motion-reduce:active:scale-100"
    >
      {courseId ? <CourseTile courseId={courseId} className="size-11!" /> : <PersonAvatar name={child.name} />}
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="leading-5 font-semibold wrap-break-word">{child.name}</span>
        <span className="text-muted-foreground flex items-center gap-1.5 text-[0.9375rem] font-normal">
          {formatAge(childAge(child))}
          {familyActions(state, child.id).length > 0 && (
            <>
              <StatusSquare tone="family" icon={BellDot} />
              <span className="sr-only">Kërkon veprimin tuaj</span>
            </>
          )}
        </span>
      </span>
    </ToggleGroupItem>
  );
}
