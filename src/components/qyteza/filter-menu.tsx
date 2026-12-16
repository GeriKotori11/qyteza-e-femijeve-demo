"use client";

import { useId, useRef } from "react";

import { cn } from "cn";
import { SlidersHorizontal, X } from "lucide-react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  type ChosenFilters,
  type ChosenValue,
  choose,
  chosenValues,
  type FilterBlock,
  removeChosen,
} from "@/lib/filters";

export type FilterProps = {
  blocks: readonly FilterBlock[];
  chosen: ChosenFilters;
  onChange: (chosen: ChosenFilters) => void;
  onClear: () => void;
};

type FilterMenuProps = FilterProps & {
  /** The height is the one of the search field beside it. */
  className?: string;
  /** Hides the word where there is only room for the icon. The name of the button stays. */
  labelClassName?: string;
};

/** The button beside the search, and under it everything that can be chosen. Each choice applies at once. */
export function FilterMenu({ blocks, chosen, onChange, onClear, className, labelClassName }: FilterMenuProps) {
  const id = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const count = chosenValues(blocks, chosen).length;

  function clear() {
    // The button is disabled after this, which would drop the keyboard focus.
    contentRef.current?.focus();
    onClear();
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-filter-button=""
          aria-label={buttonName(count)}
          className={cn(
            "border-input text-main-ink hover:text-main-ink aria-expanded:text-main-ink dark:border-input relative h-11 gap-2 rounded-lg px-3 text-base transition-colors duration-150 ease-out",
            count > 0
              ? "bg-tint hover:bg-tint-strong aria-expanded:bg-tint-strong dark:bg-tint dark:hover:bg-tint-strong"
              : "bg-card hover:bg-tint aria-expanded:bg-tint dark:bg-card dark:hover:bg-tint",
            className,
          )}
        >
          <SlidersHorizontal aria-hidden="true" className="size-4.5" />
          <span className={labelClassName}>Filtro</span>
          {/* On the corner, as on the bell, so that the button keeps its width and nothing beside it moves. */}
          {count > 0 ? (
            <span
              aria-hidden="true"
              className="bg-main ring-background absolute -top-2 -right-2 h-4.75 min-w-4.75 rounded-full px-1.25 text-center text-xs leading-4.75 font-bold text-(--main-foreground) ring-2"
            >
              {count}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        tabIndex={-1}
        aria-label="Filtrat"
        align="end"
        sideOffset={8}
        collisionPadding={8}
        className="ring-border max-h-(--radix-popover-content-available-height) w-[min(25rem,calc(100vw-1rem))] gap-0 rounded-2xl p-0 text-[0.9375rem] shadow-xl"
        onOpenAutoFocus={(event) => {
          // The card itself, so that no choice looks as if it was made already.
          event.preventDefault();
          contentRef.current?.focus();
        }}
      >
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain p-4">
          {blocks.map((block) => (
            <section key={block.id} aria-labelledby={`${id}-${block.id}`}>
              <h3 id={`${id}-${block.id}`} className="pb-2 leading-5 font-semibold">
                {block.label}
              </h3>
              <ToggleGroup
                // Also where only one value can be on: pressed again it is off, which a radio button cannot say.
                type="multiple"
                aria-labelledby={`${id}-${block.id}`}
                value={[...(chosen[block.id] ?? [])]}
                onValueChange={(values) => onChange(choose(chosen, block, values))}
                className="w-full flex-wrap"
              >
                {block.options.map(({ value, label }) => (
                  <ToggleGroupItem key={value} value={value} className={option}>
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </section>
          ))}
        </div>
        <footer className="flex shrink-0 justify-end border-t px-2 py-1.5">
          <Button variant="ghost" className={clearLook} disabled={count === 0} onClick={clear}>
            Pastro filtrat
          </Button>
        </footer>
      </PopoverContent>
    </Popover>
  );
}

/** What is chosen, in one quiet line over the list, so that nobody forgets that something is hidden. */
export function ChosenFilterLine({
  blocks,
  chosen,
  onChange,
  onClear,
  className,
}: FilterProps & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const values = chosenValues(blocks, chosen);
  if (values.length === 0) return null;

  /** The next one takes the place and the focus of the one that went away. */
  function remove({ blockId, value }: ChosenValue, index: number) {
    flushSync(() => onChange(removeChosen(chosen, blockId, value)));
    const rest = ref.current?.querySelectorAll<HTMLElement>("[data-chosen]");
    const next = rest?.[Math.min(index, rest.length - 1)];
    if (next) next.focus();
    else focusFilterButton();
  }

  function clear() {
    flushSync(onClear);
    focusFilterButton();
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for a form
    <div
      ref={ref}
      role="group"
      aria-label="Filtrat e zgjedhur"
      className={cn("flex flex-wrap items-center gap-x-2 gap-y-1.5", className)}
    >
      {values.map((item, index) => (
        <Button
          key={`${item.blockId} ${item.value}`}
          variant="ghost"
          data-chosen=""
          aria-label={`Hiq filtrin ${item.blockLabel}: ${item.label}`}
          onClick={() => remove(item, index)}
          className="bg-tint text-foreground hover:bg-tint-strong hover:text-foreground dark:bg-tint dark:hover:bg-tint-strong h-8 max-w-full gap-1.5 rounded-lg pr-2 pl-3 text-[0.9375rem] font-medium pointer-coarse:h-11"
        >
          <span className="truncate">
            {/* "Sot" alone does not say what happened today. */}
            {item.isSingle ? `${item.blockLabel}: ${item.label}` : item.label}
          </span>
          <X aria-hidden="true" className="text-main-ink size-4" />
        </Button>
      ))}
      <Button variant="ghost" className={cn(clearLook, "h-8 px-2 pointer-coarse:h-11")} onClick={clear}>
        Pastro filtrat
      </Button>
    </div>
  );
}

/** A screen can have the button in two places, one of them hidden. */
export function focusFilterButton(): void {
  const buttons = [...document.querySelectorAll<HTMLElement>("[data-filter-button]")];
  buttons.find((button) => button.getClientRects().length > 0)?.focus();
}

function buttonName(count: number): string {
  if (count === 0) return "Filtro";
  return count === 1 ? "Filtro, 1 filtër i zgjedhur" : `Filtro, ${count} filtra të zgjedhur`;
}

/** The buttons of the courses, smaller. */
const option =
  "h-9 rounded-lg border border-border bg-card px-3 text-[0.9375rem] font-medium transition-colors duration-150 ease-out hover:border-input hover:bg-card focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover data-[state=on]:border-transparent data-[state=on]:bg-main! data-[state=on]:text-(--main-foreground) pointer-coarse:h-11";

const clearLook =
  "h-10 px-3 text-[0.9375rem] text-main-ink underline-offset-4 hover:bg-transparent hover:text-main-ink hover:underline dark:hover:bg-transparent pointer-coarse:h-11";
