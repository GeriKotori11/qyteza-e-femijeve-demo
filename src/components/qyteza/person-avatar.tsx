import { cn } from "cn";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

/** Round is always a person. The name stands next to it, so the initials are hidden from screen readers. */
export function PersonAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar aria-hidden="true" className={cn("size-10 text-sm after:hidden", className)}>
      <AvatarFallback className="bg-tint text-main-ink [font-size:inherit] font-bold">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
