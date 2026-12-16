"use client";

import { type KeyboardEvent, type ReactNode, useState } from "react";

import { cn } from "cn";
import { flushSync } from "react-dom";

import { actionLook } from "@/components/qyteza/action-look";
import { CourseTile } from "@/components/qyteza/course-symbol";
import { ChosenFilterLine, FilterMenu, type FilterProps, focusFilterButton } from "@/components/qyteza/filter-menu";
import { OpenFromLink } from "@/components/qyteza/open-from-link";
import { PageHeader } from "@/components/qyteza/page-header";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { NotificationTarget } from "@/data/qyteza/notifications";
import { useQyteza } from "@/data/qyteza/store";
import { chosenValues, nothingChosen } from "@/lib/filters";

import { ApplicationDetails } from "./application-details";
import { ApplicationSheet } from "./application-sheet";
import { ApplicationsList } from "./applications-list";
import { CourseButtons, CourseSelect } from "./course-filter";
import {
  ALL_COURSES,
  changeCourse,
  type Filters,
  filterBlocks,
  getQueue,
  noFilters,
  type Queue,
  type QueueId,
  queueApplications,
  queueCount,
  queueOf,
  queueSections,
  queues,
} from "./queues";
import { SearchField } from "./search-field";
import { TabUnderline } from "./tab-underline";
import { isDockedNow, useIsDocked } from "./use-is-docked";
import { WaitingList } from "./waiting-list";

const PANEL_ID = "aplikimi";
const PANEL_TITLE_ID = `${PANEL_ID}-titulli`;

/** Escape leads from the record back to its row, as it does when the record is open over the list. */
function focusRowOnEscape(event: KeyboardEvent<HTMLElement>, applicationId: string) {
  // The dialogs of the record send their keys here too, although they stand outside it in the page.
  if (event.key !== "Escape" || !event.currentTarget.contains(event.target as Node)) return;
  const row =
    document.querySelector<HTMLElement>(`[data-application="${applicationId}"]`) ??
    document.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
  row?.focus();
}

export function Applications() {
  const state = useQyteza();
  const [queueId, setQueueId] = useState<QueueId>("review");
  const [filters, setFilters] = useState(noFilters);
  // Kept by id, not by place in the list: after an action the application leaves the queue, and the person must still
  // see what happened to it. It also keeps the sheet filled while it closes.
  const [selectedId, setSelectedId] = useState(() => queueApplications(state, getQueue("review")).at(0)?.id);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const queue = getQueue(queueId);
  const selected = state.applications.find((application) => application.id === selectedId);
  // The waiting list is about the group and its queue, so it takes the full width and the details open over it.
  const isDocked = useIsDocked() && queue.id !== "waiting";

  /** The list never opens without a selected row, and a row that is still in the list stays selected. */
  function selectIn(nextQueue: Queue, nextFilters: Filters, keepId?: string) {
    const applications = queueApplications(state, nextQueue, nextFilters);
    if (!applications.some(({ id }) => id === keepId)) setSelectedId(applications.at(0)?.id);
  }

  function changeQueue(nextId: string) {
    const nextQueue = queues.find(({ id }) => id === nextId);
    if (!nextQueue) return;
    setQueueId(nextQueue.id);
    // It may still be open from before the window grew wide enough for the panel.
    setIsSheetOpen(false);
    selectIn(nextQueue, filters);
  }

  function changeFilters(nextFilters: Filters) {
    setFilters(nextFilters);
    selectIn(queue, nextFilters, selectedId);
  }

  /** The pressed button goes away with the empty list. */
  function clearFromEmptyList() {
    flushSync(() => changeFilters(noFilters));
    focusFilterButton();
  }

  const changeSearch = (search: string) => changeFilters({ ...filters, search });
  const chooseCourse = (courseId: string) => changeFilters(changeCourse(state, filters, courseId));
  const filterProps: FilterProps = {
    blocks: filterBlocks(state, queue, filters),
    chosen: filters.chosen,
    onChange: (chosen) => changeFilters({ ...filters, chosen }),
    onClear: () => changeFilters({ ...filters, chosen: nothingChosen }),
  };

  /** From a notification: the tab where the application is now, and its record. */
  function openFromLink({ id }: NotificationTarget) {
    const application = state.applications.find((item) => item.id === id);
    if (!application) return;
    const nextQueue = queueOf(application);
    const isBeside = isDockedNow() && nextQueue.id !== "waiting";
    setQueueId(nextQueue.id);
    setFilters(noFilters);
    setSelectedId(id);
    setIsSheetOpen(!isBeside);
    // The sheet takes the focus by itself.
    return isBeside ? [PANEL_TITLE_ID] : undefined;
  }

  function openDetails(applicationId: string, isFromKeyboard = false) {
    // Rendered at once, because the title of the new record must exist before it takes the focus.
    flushSync(() => {
      setSelectedId(applicationId);
      setIsSheetOpen(!isDocked);
    });
    if (isDocked && isFromKeyboard) document.getElementById(PANEL_TITLE_ID)?.focus();
  }

  return (
    <div className="flex flex-col gap-4">
      <OpenFromLink onOpen={openFromLink} />
      <div className="@container flex flex-col gap-5">
        <PageHeader
          title="Aplikimet"
          aside={<CourseButtons value={filters.courseId} onChange={chooseCourse} className="hidden @[58rem]:flex" />}
        />
        {/* Where the line of the tabs has no room for the search and the title none for the courses. */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 @[58rem]:hidden">
          <div className="flex min-w-0 gap-2 sm:w-101 sm:min-w-84">
            <SearchField value={filters.search} onChange={changeSearch} className="h-11" />
            <FilterMenu {...filterProps} />
          </div>
          <CourseSelect value={filters.courseId} onChange={chooseCourse} className="sm:w-56" />
        </div>
      </div>

      <Tabs value={queue.id} onValueChange={changeQueue} className="gap-5">
        {/*
          The line runs on to the edge of the paper, also where the page is wider than its content. Its own width holds
          that edge too, so it gets the search at 61rem, which is where the title above gets its courses at 58rem.
        */}
        <div className="after:bg-border @container relative -mx-4 border-b after:absolute after:top-full after:left-full after:h-px after:w-screen md:-mx-6 xl:-mx-8">
          <div className="flex items-end justify-between gap-6 @[61rem]:pr-6 @[61rem]:xl:pr-8">
            <div className="no-scrollbar min-w-0 overflow-x-auto px-4 md:px-6 xl:px-8 @[61rem]:pr-0">
              <TabsList
                variant="line"
                aria-label="Radhët e punës"
                className="relative gap-7 p-0 group-data-horizontal/tabs:h-11"
              >
                {queues.map((item) => (
                  <TabsTrigger
                    key={item.id}
                    value={item.id}
                    // The primitive focuses the tab from script, which browsers take for the keyboard and draw the ring.
                    onMouseDown={(event) => event.currentTarget.focus({ focusVisible: false })}
                    className="group/tab text-muted-foreground data-[state=active]:text-main-ink focus-visible:ring-ring h-full flex-none gap-2 px-0 text-base font-medium after:hidden focus-visible:border-transparent focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                  >
                    {/* The bold copy keeps the width, so the tabs stay where they are when another one opens. */}
                    <span className="grid">
                      <span className="col-start-1 row-start-1 group-data-[state=active]/tab:font-bold">
                        {item.label}
                      </span>
                      <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">
                        {item.label}
                      </span>
                    </span>
                    <span className="group-data-[state=active]/tab:font-bold">
                      {queueCount(state, item, filters, item.id === queue.id)}
                    </span>
                  </TabsTrigger>
                ))}
                <TabUnderline value={queue.id} />
              </TabsList>
            </div>
            <div className="mb-2 hidden flex-1 justify-end gap-2 @[61rem]:flex">
              {/* Before the search, which keeps its place at the edge of the page. */}
              <FilterMenu {...filterProps} className="h-10 pointer-coarse:h-11" labelClassName="hidden @5xl:inline" />
              <SearchField
                value={filters.search}
                onChange={changeSearch}
                className="h-10 max-w-72.5 min-w-56 flex-1 pointer-coarse:h-11"
              />
            </div>
          </div>
        </div>

        <ChosenFilterLine {...filterProps} />

        {queues.map((item) => (
          <TabsContent
            key={item.id}
            value={item.id}
            // The rows inside take the focus, so the panel is not one more invisible stop.
            tabIndex={-1}
            className={cn(
              isDocked && selected && "grid items-start gap-9 xl:grid-cols-[minmax(0,17fr)_minmax(0,25fr)]",
            )}
          >
            <QueueContent
              queue={item}
              filters={filters}
              selectedId={isDocked ? selected?.id : undefined}
              onClearFilters={clearFromEmptyList}
              onOpen={openDetails}
            />
            {isDocked && selected ? (
              <section
                // A new record starts at its top, not where the last one was scrolled to.
                key={selected.id}
                id={PANEL_ID}
                aria-labelledby={PANEL_TITLE_ID}
                onKeyDown={(event) => focusRowOnEscape(event, selected.id)}
                className="bg-card ring-border sticky top-[calc(var(--top-bar-height)+--spacing(5))] hidden max-h-[calc(100dvh-var(--top-bar-height)-(--spacing(10)))] overflow-x-clip overflow-y-auto rounded-2xl shadow-(--shadow-sheet) ring-1 xl:block"
              >
                <ApplicationDetails application={selected} titleId={PANEL_TITLE_ID} />
              </section>
            ) : null}
          </TabsContent>
        ))}
      </Tabs>

      {selected && !isDocked ? (
        <ApplicationSheet application={selected} open={isSheetOpen} onOpenChange={setIsSheetOpen} />
      ) : null}
    </div>
  );
}

function QueueContent({
  queue,
  filters,
  selectedId,
  onClearFilters,
  onOpen,
}: {
  queue: Queue;
  filters: Filters;
  selectedId?: string;
  onClearFilters: () => void;
  onOpen: (applicationId: string, isFromKeyboard?: boolean) => void;
}) {
  const state = useQyteza();
  const sections = queueSections(state, queue, filters);
  const filterKey = JSON.stringify(filters);
  const hasChosen = chosenValues(filterBlocks(state, queue, filters), filters.chosen).length > 0;

  if (queueApplications(state, queue).length === 0) {
    return <EmptyQueue title={queue.emptyTitle} text={queue.emptyText} />;
  }
  if (sections.length === 0) {
    return (
      <EmptyQueue
        courseId={filters.courseId}
        title="Asnjë aplikim nuk përputhet me kërkimin."
        text={
          hasChosen
            ? "Ndryshoni kërkimin, kursin ose filtrat, ose shikoni radhët e tjera."
            : "Ndryshoni kërkimin ose kursin, ose shikoni radhët e tjera."
        }
      >
        <EmptyContent>
          <Button variant="outline" className={actionLook.tinted} onClick={onClearFilters}>
            {hasChosen ? "Pastro kërkimin dhe filtrat" : "Pastro kërkimin"}
          </Button>
        </EmptyContent>
      </EmptyQueue>
    );
  }
  if (queue.id === "waiting") {
    return (
      <WaitingList
        visible={sections.flatMap(({ applications }) => applications)}
        filterKey={filterKey}
        onOpen={onOpen}
      />
    );
  }
  return (
    <ApplicationsList
      sections={sections}
      selectedId={selectedId}
      showGuardian={filters.search.trim() !== ""}
      filterKey={filterKey}
      onOpen={onOpen}
    />
  );
}

/** The four courses side by side, or only the one that was chosen. */
function EmptyQueue({
  courseId = ALL_COURSES,
  title,
  text,
  children,
}: {
  courseId?: string;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  const courses = useQyteza((state) => state.courses);
  return (
    <Empty className="gap-6 py-16">
      <EmptyHeader className="max-w-md gap-3">
        <div className="mb-2 flex gap-2">
          {courses
            .filter(({ id }) => courseId === ALL_COURSES || id === courseId)
            .map(({ id }) => (
              <span key={id} data-play="">
                <CourseTile courseId={id} className="size-16" />
              </span>
            ))}
        </div>
        <EmptyTitle className="display text-2xl text-balance">{title}</EmptyTitle>
        <EmptyDescription className="text-base">{text}</EmptyDescription>
      </EmptyHeader>
      {children}
    </Empty>
  );
}
