import {
  Check,
  FileSignature,
  Landmark,
  type LucideIcon,
  Megaphone,
  School,
  Shapes,
  Stamp,
  Ticket,
  Wallet,
  Wrench,
} from "lucide-react";

import type { StatusTone } from "@/components/qyteza/status-mark";
import type { BookingStatus, EntryKind } from "@/data/qyteza/types";

/** A booking has a state, so it gets a square. The tone says who acts next, as everywhere else. */
export const BOOKING_MARKS: Record<BookingStatus, { tone: StatusTone; icon: LucideIcon }> = {
  awaiting_payment: { tone: "family", icon: Wallet },
  payment_verification: { tone: "institution", icon: Landmark },
  awaiting_reception: { tone: "institution", icon: Stamp },
  confirmed: { tone: "done", icon: Check },
};

/** Fixed use has no state, only a kind, so it gets a plain icon. */
export const KIND_ICONS: Record<EntryKind, LucideIcon> = {
  course: Shapes,
  contract: FileSignature,
  school: School,
  booking: Ticket,
  event: Megaphone,
  maintenance: Wrench,
};
