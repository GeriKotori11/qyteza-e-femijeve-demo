"use client";

import { useState } from "react";

import { PageHeader } from "@/components/qyteza/page-header";
import { overviewGroups, overviewWeeks } from "@/data/qyteza/overview";
import { useQyteza } from "@/data/qyteza/store";

import { ApplicationsCard } from "./applications-card";
import { AttendanceCard } from "./attendance-card";
import { BusyHoursCard } from "./busy-hours-card";
import { GroupsCard } from "./groups-card";
import { KindsCard } from "./kinds-card";
import { ALL_COURSES, PanelFilters } from "./panel-filters";
import { PlaceHoursCard } from "./place-hours-card";
import { PlacesCard } from "./places-card";
import { WaitingRow } from "./waiting-row";

const weeks = overviewWeeks();
const [, thisWeek] = weeks;

/**
 * What the management sees in two minutes: who things wait for, where there is room, whether the children come, and what
 * takes the hours of the places. It decides nothing here, so there is no button, only ways to the pages.
 */
export function Overview() {
  const state = useQyteza();
  const [chosenCourse, setChosenCourse] = useState(ALL_COURSES);
  const [weekFrom, setWeekFrom] = useState(thisWeek.from);

  const courseId = chosenCourse === ALL_COURSES ? undefined : chosenCourse;
  const week = weeks.find(({ from }) => from === weekFrom) ?? thisWeek;
  const groups = overviewGroups(state, courseId);
  const filters = {
    courseId: chosenCourse,
    onCourseChange: setChosenCourse,
    weeks,
    weekFrom,
    onWeekChange: setWeekFrom,
  };

  return (
    <div className="@container flex flex-col gap-5">
      <PageHeader title="Paneli" aside={<PanelFilters {...filters} className="hidden @2xl:flex" />} />
      <PanelFilters {...filters} className="flex @2xl:hidden" />
      <WaitingRow />
      <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @2xl:gap-6 @5xl:grid-cols-[minmax(0,600fr)_minmax(0,504fr)]">
        <GroupsCard groups={groups} courseId={courseId} className="@2xl:col-span-2 @5xl:col-span-1" />
        {/* Beside the groups one over the other, under them side by side. */}
        <div className="contents @5xl:grid @5xl:grid-rows-2 @5xl:gap-6">
          <PlacesCard groups={groups} courseId={courseId} />
          <KindsCard week={week} />
        </div>
        <AttendanceCard courseId={courseId} className={half} />
        <ApplicationsCard courseId={courseId} className={half} />
        <BusyHoursCard week={week} className={half} />
        <PlaceHoursCard week={week} className={half} />
      </div>
    </div>
  );
}

/** A chart needs the whole width until half of it is enough for its words. */
const half = "@2xl:col-span-2 @4xl:col-span-1";
