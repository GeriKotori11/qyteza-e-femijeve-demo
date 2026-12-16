import { SearchField as SharedSearchField } from "@/components/qyteza/search-field";

type SearchFieldProps = { value: string; onChange: (search: string) => void; className?: string };

export function SearchField(props: SearchFieldProps) {
  return (
    <SharedSearchField
      label="Kërko sipas fëmijës, prindit ose numrit të aplikimit"
      placeholder="Fëmija, prindi ose numri"
      {...props}
    />
  );
}
