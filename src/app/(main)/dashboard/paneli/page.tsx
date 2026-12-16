import type { Metadata } from "next";

import { Overview } from "./_components/overview";

export const metadata: Metadata = {
  title: "Paneli",
};

export default function Page() {
  return <Overview />;
}
