"use client";

import { useEffect, useId, useRef, useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "cn";
import { Bell, CalendarDays, Clock, PenLine, Ticket } from "lucide-react";
import { createPortal } from "react-dom";

import { personOfPage } from "@/app/_components/people";
// The symbol of a contract in the calendar of places, so a line about one looks like it.
import { KIND_ICONS } from "@/app/(main)/dashboard/ambientet/_components/entry-marks";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { notificationsFor, type QytezaNotification } from "@/data/qyteza/notifications";
import { useQyteza } from "@/data/qyteza/store";
import { useIsMobile } from "@/hooks/use-mobile";
import { moveFocus } from "@/lib/move-focus";

import { CourseTile } from "./course-symbol";
import { formatShortMoment } from "./moment";
import { linkTo } from "./open-from-link";

/** The newest ones. What is older and read can be found in the history of each application. */
const SHOWN = 8;

/** The bell and, under it, what the person of the open page is told. */
export function NotificationCentre() {
  const state = useQyteza();
  const { id: personId, page } = personOfPage(usePathname());
  const isPhone = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Then the line gives the focus to what it opens.
  const hasChosen = useRef<boolean>(false);

  const notifications = notificationsFor(state, personId);
  // Every line of the QSK staff is about a contract.
  const isContract = personId === "qsk";
  const unread = notifications.filter(({ isRead }) => !isRead);
  const earlier = notifications.slice(0, SHOWN).filter(({ isRead }) => isRead);
  const bellRef = useRingOnNews(unread);

  function changeOpen(next: boolean) {
    if (next) hasChosen.current = false;
    setIsOpen(next);
  }

  function choose(id: string) {
    hasChosen.current = true;
    state.markNotificationsRead([id]);
    setIsOpen(false);
  }

  function markAllRead() {
    // The button goes away with the last unread line.
    contentRef.current?.focus();
    state.markNotificationsRead(unread.map(({ id }) => id));
  }

  return (
    // On a phone the card stands over a dimmed page, so nothing behind it can be reached.
    <Popover open={isOpen} onOpenChange={changeOpen} modal={isPhone}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          variant="ghost"
          size="icon"
          data-play=""
          aria-label={bellName(unread.length)}
          className="text-main-ink hover:bg-tint-strong hover:text-main-ink aria-expanded:bg-tint-strong aria-expanded:text-main-ink dark:hover:bg-tint-strong group/bell relative size-11"
        >
          <Bell ref={bellRef} className="icon-nudge size-5 origin-top" />
          {unread.length > 0 ? (
            <span
              aria-hidden="true"
              className="bg-main ring-sidebar group-hover/bell:ring-tint-strong group-aria-expanded/bell:ring-tint-strong absolute top-0.75 right-0.5 h-4.75 min-w-4.75 rounded-full px-1.25 text-center text-xs leading-4.75 font-bold text-(--main-foreground) ring-2"
            >
              {unread.length > 9 ? "9+" : unread.length}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      {isOpen && isPhone
        ? createPortal(
            <div
              data-slot="notifications-overlay"
              className="animate-in fade-in-0 fixed inset-x-0 top-(--top-bar-height) bottom-0 z-45 duration-100 motion-reduce:animate-none"
            />,
            document.body,
          )
        : null}
      <PopoverContent
        ref={contentRef}
        tabIndex={-1}
        aria-labelledby={titleId}
        align="end"
        // Beside the bell on a wide screen, so the theme and the person stay free.
        alignOffset={-58}
        sideOffset={14}
        collisionPadding={8}
        className="ring-border max-h-(--radix-popover-content-available-height) w-[min(26.5rem,calc(100vw-1rem))] gap-0 rounded-2xl p-0 text-[0.9375rem] shadow-[0_24px_56px_-16px_oklch(0.3053_0.0364_212.78/0.34)] motion-reduce:animate-none! dark:shadow-[0_24px_56px_-16px_rgb(0_0_0/0.7)]"
        onOpenAutoFocus={(event) => {
          // The card itself, not its first button: that one would mark everything as read.
          event.preventDefault();
          contentRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const focused = document.activeElement;
          // A click on another button has already moved the focus there.
          const isFree = focused === document.body || contentRef.current?.contains(focused);
          if (isFree && !hasChosen.current) triggerRef.current?.focus();
        }}
        onKeyDown={(event) => moveFocus(event, "a")}
      >
        <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 px-4.5 pt-2.5 md:px-5.5">
          <h2 id={titleId} className="font-heading text-[1.375rem] leading-7 font-bold tracking-[-0.01em]">
            Njoftimet
          </h2>
          {unread.length > 0 ? (
            <Button
              variant="ghost"
              className="text-main-ink hover:text-main-ink -mr-2.5 h-11 px-2.5 text-[0.9375rem] underline-offset-4 hover:bg-transparent hover:underline dark:hover:bg-transparent"
              onClick={markAllRead}
            >
              Shëno si të lexuara
            </Button>
          ) : null}
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain rounded-b-[inherit] px-1.5 pb-2 md:px-2.5 md:pb-2.5">
          {notifications.length === 0 ? (
            <p className="text-muted-foreground px-3 pt-1 pb-4 leading-5.5">
              <span className="text-foreground font-semibold">Ende nuk ka njoftime.</span> Njoftimet e reja shfaqen
              këtu.
            </p>
          ) : null}
          <Group title="Të reja" items={unread} page={page} isContract={isContract} onChoose={choose} />
          <Group title="Të mëparshme" items={earlier} page={page} isContract={isContract} onChoose={choose} />
        </div>
      </PopoverContent>
    </Popover>
  );
}

function bellName(count: number): string {
  if (count === 0) return "Njoftimet";
  return count === 1 ? "Njoftimet, 1 i ri" : `Njoftimet, ${count} të reja`;
}

/** Lines that have already rung. Kept outside the component, because the bell of the family is another one. */
const rung = new Set<string>();

/** One soft ring when something new has come in the demo. What was there from the start stays silent. */
function useRingOnNews(unread: QytezaNotification[]) {
  const ref = useRef<SVGSVGElement>(null);
  const news = unread
    .filter(({ order }) => order !== undefined)
    .map(({ id }) => id)
    .join(" ");

  useEffect(() => {
    const fresh = news.split(" ").filter((id) => id && !rung.has(id));
    if (fresh.length === 0) return;
    for (const id of fresh) rung.add(id);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.animate(
      { rotate: ["0deg", "12deg", "-9deg", "6deg", "-3deg", "0deg"] },
      { duration: 700, delay: 150, easing: "ease-in-out" },
    );
  }, [news]);

  return ref;
}

type GroupProps = {
  title: string;
  items: QytezaNotification[];
  page: string;
  isContract: boolean;
  onChoose: (id: string) => void;
};

function Group({ title, items, page, isContract, onChoose }: GroupProps) {
  const headingId = useId();
  if (items.length === 0) return null;

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="px-3 pt-3 pb-1 leading-5.5 font-semibold">
        {title}
        <span className="text-muted-foreground ml-1.5 font-normal">{items.length}</span>
      </h3>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <Line
              item={item}
              href={linkTo(page, item.target)}
              isContract={isContract}
              onChoose={() => onChoose(item.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

const NOTE_ICONS = { deadline: Clock, day: CalendarDays, mark: PenLine } as const;

function Line({
  item,
  href,
  isContract,
  onChoose,
}: {
  item: QytezaNotification;
  href: string;
  isContract: boolean;
  onChoose: () => void;
}) {
  const NoteIcon = item.note ? NOTE_ICONS[item.note.kind] : null;
  // A booking otherwise: the ticket.
  const TileIcon = isContract ? KIND_ICONS.contract : Ticket;

  return (
    // `replace`, because it leads to the page the person is already on: Back must not stop once for every line opened.
    <Link
      prefetch={false}
      replace
      href={href}
      data-play=""
      onClick={onChoose}
      className="focus-visible:ring-ring active:bg-tint pointer-fine:hover:bg-tint focus-visible:bg-tint dark:active:bg-tint-strong dark:focus-visible:bg-tint-strong dark:pointer-fine:hover:bg-tint-strong grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 rounded-xl px-3 py-2.25 leading-5.25 transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-inset"
    >
      {item.courseId ? (
        <CourseTile courseId={item.courseId} />
      ) : (
        <span className="bg-tint-strong text-main-ink grid size-(--symbol-tile) place-items-center rounded-(--radius-tile)">
          <TileIcon aria-hidden="true" className="icon-nudge size-6" />
        </span>
      )}
      <span className="min-w-0">
        <span className="flex justify-between gap-2.5">
          <span className={cn("text-base leading-5.25 text-balance", !item.isRead && "font-[650]")}>
            {item.isRead ? null : <span className="sr-only">Njoftim i ri: </span>}
            {item.title}
          </span>
          <span className="text-muted-foreground flex shrink-0 items-center gap-2 self-start text-sm leading-5.25">
            <time dateTime={item.at}>{formatShortMoment(item.at)}</time>
            <span aria-hidden="true" className={cn("size-2.25 rounded-full", !item.isRead && "bg-main-ink")} />
          </span>
        </span>
        <span className="text-muted-foreground block wrap-break-word">{item.about}</span>
        {item.note && NoteIcon ? (
          <span className="mt-0.5 flex items-center gap-1.5 font-medium">
            <NoteIcon aria-hidden="true" className="text-main-ink size-4.25 shrink-0" strokeWidth={2.25} />
            {item.note.text}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
