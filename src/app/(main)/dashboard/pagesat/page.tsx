import type { Metadata } from "next";

import { Payments } from "./_components/payments";

export const metadata: Metadata = {
  title: "Pagesat",
};

export default function Page() {
  return <Payments />;
}
