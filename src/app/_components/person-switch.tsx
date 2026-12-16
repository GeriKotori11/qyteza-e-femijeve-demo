"use client";

import { useOptimistic, useTransition } from "react";

import { useRouter } from "next/navigation";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type PersonSwitchProps = {
  selectedId: string;
  people: { id: string; name?: string; role: string }[];
};

/** Belongs to the demo: there is no login, so whoever shows it chooses through whose eyes to look. */
export function PersonSwitch({ selectedId, people }: PersonSwitchProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [shownId, setShownId] = useOptimistic(selectedId);

  // The choice is in the address, so it is still there when somebody comes back with the browser.
  const choose = (id: string) =>
    startTransition(() => {
      setShownId(id);
      router.replace(`/?roli=${id}`, { scroll: false });
    });

  return (
    <Select value={shownId} onValueChange={choose}>
      <SelectTrigger
        aria-label={`Shiko si: ${people.find(({ id }) => id === shownId)?.role}`}
        className="text-main-ink hover:bg-tint-strong dark:hover:bg-tint-strong [&_svg]:text-main-ink! h-11! border-0 px-3 text-[0.9375rem] font-medium dark:bg-transparent"
      >
        <span className="font-normal">Shiko si:</span>
        <SelectValue>{people.find(({ id }) => id === shownId)?.role}</SelectValue>
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectGroup>
          {people.map(({ id, name, role }) => (
            <SelectItem key={id} value={id} className="min-h-11 pl-2.5 text-[0.9375rem]">
              <span className="font-medium">{role}</span>
              {name ? <span className="text-muted-foreground">{name}</span> : null}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
