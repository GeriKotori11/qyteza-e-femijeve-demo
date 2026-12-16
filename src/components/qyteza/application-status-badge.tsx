import {
  Check,
  Clock,
  Hourglass,
  Inbox,
  Landmark,
  type LucideIcon,
  Minus,
  PenLine,
  Search,
  Stamp,
  Ticket,
  Wallet,
  X,
} from "lucide-react";

import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from "@/data/qyteza/types";

import { StatusMark, type StatusTone } from "./status-mark";

const marks: Record<ApplicationStatus, { tone: StatusTone; icon: LucideIcon }> = {
  submitted: { tone: "institution", icon: Inbox },
  under_review: { tone: "institution", icon: Search },
  needs_info: { tone: "family", icon: PenLine },
  waiting_list: { tone: "queue", icon: Hourglass },
  offered: { tone: "family", icon: Ticket },
  awaiting_payment: { tone: "family", icon: Wallet },
  payment_verification: { tone: "institution", icon: Landmark },
  paid_awaiting_staff: { tone: "institution", icon: Stamp },
  registered: { tone: "done", icon: Check },
  refused: { tone: "refused", icon: X },
  expired: { tone: "closed", icon: Clock },
  cancelled: { tone: "closed", icon: Minus },
};

/** Wraps instead of overflowing: "Paguar · Në pritje konfirmimi nga stafi" does not fit on a phone row. */
export function ApplicationStatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <StatusMark {...marks[status]} className={className}>
      {APPLICATION_STATUS_LABELS[status]}
    </StatusMark>
  );
}
