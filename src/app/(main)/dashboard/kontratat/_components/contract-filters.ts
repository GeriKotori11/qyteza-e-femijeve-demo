import { sportsPlaces } from "@/data/qyteza/selectors";
import { CONTRACT_STATUS_LABELS, type Contract, type ContractStatus, type QytezaData } from "@/data/qyteza/types";
import { type ChosenFilters, chosenValues, type FilterBlock, isAllowed, nothingChosen } from "@/lib/filters";
import { searchable } from "@/lib/searchable";

export const SEARCH_ID = "kerko-kontratat";

export type ContractFilters = { search: string; chosen: ChosenFilters };

export const noContractFilters: ContractFilters = { search: "", chosen: nothingChosen };

const STATUSES = Object.keys(CONTRACT_STATUS_LABELS) as ContractStatus[];

/** "Gjendja": the four statuses. "Ambienti": the sports places, the only ones a contract can be for. */
export function contractFilterBlocks(state: QytezaData): FilterBlock[] {
  return [
    {
      id: "status",
      label: "Gjendja",
      options: STATUSES.map((status) => ({ value: status, label: CONTRACT_STATUS_LABELS[status] })),
    },
    {
      id: "place",
      label: "Ambienti",
      options: sportsPlaces(state).map(({ id, name }) => ({ value: id, label: name })),
    },
  ];
}

/** The party, the representative, the place and the number, without case or ë and ç. */
export function matchesSearch(state: QytezaData, contract: Contract, search: string): boolean {
  const wanted = searchable(search.trim());
  if (!wanted) return true;
  const place = state.places.find(({ id }) => id === contract.placeId)?.name ?? "";
  return searchable([contract.party.name, contract.representative.name, place, contract.number].join("\n")).includes(
    wanted,
  );
}

export const matchesContract = (state: QytezaData, contract: Contract, filters: ContractFilters): boolean =>
  matchesSearch(state, contract, filters.search) &&
  isAllowed(filters.chosen, "status", contract.status) &&
  isAllowed(filters.chosen, "place", contract.placeId);

/** Only "Ambienti" takes place rows away; the other filters and the search make the bands pale. */
export const isPlaceShown = (filters: ContractFilters, placeId: string): boolean =>
  isAllowed(filters.chosen, "place", placeId);

export function narrowing(state: QytezaData, filters: ContractFilters): { hasSearch: boolean; hasChosen: boolean } {
  return {
    hasSearch: filters.search.trim() !== "",
    hasChosen: chosenValues(contractFilterBlocks(state), filters.chosen).length > 0,
  };
}

/** The title and the button of the empty season, by what narrows it. */
export function noMatchTexts(hasSearch: boolean, hasChosen: boolean): { title: string; button: string } {
  if (hasSearch && hasChosen) {
    return {
      title: "Asnjë kontratë nuk përputhet me kërkimin dhe filtrat.",
      button: "Pastro kërkimin dhe filtrat",
    };
  }
  if (hasChosen) return { title: "Asnjë kontratë nuk përputhet me filtrat.", button: "Pastro filtrat" };
  return { title: "Asnjë kontratë nuk përputhet me kërkimin.", button: "Pastro kërkimin" };
}
