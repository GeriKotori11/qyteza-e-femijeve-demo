import type { Metadata } from "next";

import { PlacesCalendar } from "./_components/places-calendar";

export const metadata: Metadata = {
  title: "Kalendari i ambienteve",
};

export default function Page() {
  return <PlacesCalendar />;
}
