import type { Metadata } from "next";

import { Kontratat } from "./_components/kontratat";

export const metadata: Metadata = {
  title: "Kontratat",
};

export default function Page() {
  return <Kontratat />;
}
