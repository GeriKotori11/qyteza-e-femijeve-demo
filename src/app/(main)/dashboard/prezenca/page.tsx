import type { Metadata } from "next";

import { Attendance } from "./_components/attendance";

export const metadata: Metadata = {
  title: "Prezenca",
};

export default function Page() {
  return <Attendance />;
}
