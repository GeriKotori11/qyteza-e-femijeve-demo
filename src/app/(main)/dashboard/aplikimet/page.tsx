import type { Metadata } from "next";

import { Applications } from "./_components/applications";

export const metadata: Metadata = {
  title: "Aplikimet",
};

export default function Page() {
  return <Applications />;
}
