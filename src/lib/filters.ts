/** One question of the filter menu and its answers. Several answers mean "or", several questions mean "and". */
export type FilterBlock = {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  /** Only one answer at a time, as for a period. */
  isSingle?: boolean;
};

/** The chosen values by the id of their block. A block without values does not filter. */
export type ChosenFilters = Readonly<Partial<Record<string, readonly string[]>>>;

export const nothingChosen: ChosenFilters = {};

export function isAllowed(chosen: ChosenFilters, blockId: string, value: string): boolean {
  const values = chosen[blockId] ?? [];
  return values.length === 0 || values.includes(value);
}

/** `values` are those of the whole block, the newest last. */
export const choose = (chosen: ChosenFilters, block: FilterBlock, values: readonly string[]): ChosenFilters => ({
  ...chosen,
  [block.id]: block.isSingle ? values.slice(-1) : values,
});

export const removeChosen = (chosen: ChosenFilters, blockId: string, value: string): ChosenFilters => ({
  ...chosen,
  [blockId]: chosen[blockId]?.filter((item) => item !== value),
});

export type ChosenValue = { blockId: string; blockLabel: string; value: string; label: string; isSingle: boolean };

/** In the order of the menu. What is chosen in a block that is not in `blocks` does not count here and is left out. */
export const chosenValues = (blocks: readonly FilterBlock[], chosen: ChosenFilters): ChosenValue[] =>
  blocks.flatMap(({ id, label: blockLabel, options, isSingle = false }) =>
    options
      .filter(({ value }) => chosen[id]?.includes(value))
      .map(({ value, label }) => ({ blockId: id, blockLabel, value, label, isSingle })),
  );
