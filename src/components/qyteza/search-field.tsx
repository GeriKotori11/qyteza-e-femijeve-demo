import { cn } from "cn";
import { Search } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

type SearchFieldProps = {
  id?: string;
  /** What can be searched, in a sentence for a screen reader and in two or three words inside the field. */
  label: string;
  placeholder: string;
  value: string;
  onChange: (search: string) => void;
  className?: string;
};

/** The search inside one screen. */
export function SearchField({ id, label, placeholder, value, onChange, className }: SearchFieldProps) {
  return (
    <InputGroup className={cn("bg-card dark:bg-card rounded-lg", className)}>
      <InputGroupAddon align="inline-start" className="text-main-ink pl-3.5">
        <Search className="size-4.5" />
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        type="search"
        className="text-base md:text-base"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </InputGroup>
  );
}
