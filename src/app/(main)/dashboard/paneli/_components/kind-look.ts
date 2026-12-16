import type { EntryKind } from "@/data/qyteza/types";

/** One strong colour per kind on the whole page, and the ink of a number on it. The values are in globals.css. */
export const KIND_FILLS: Record<EntryKind, string> = {
  course: "bg-(--kind-course) text-(--on-kind-course)",
  school: "bg-(--kind-school) text-(--on-kind-school)",
  contract: "bg-(--kind-contract) text-(--on-kind-contract)",
  booking: "bg-(--kind-booking) text-(--on-kind-booking)",
  event: "bg-(--kind-event) text-(--on-kind-event)",
  maintenance: "bg-(--kind-maintenance) text-(--on-kind-maintenance)",
};
