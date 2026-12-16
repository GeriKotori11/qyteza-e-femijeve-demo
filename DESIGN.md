---
name: Qyteza e Fëmijëve
description: Calm and warm
colors:
  main: "oklch(0.4417 0.0714 205.54)"
  text: "oklch(0.3053 0.0364 212.78)"
  text-secondary: "oklch(0.4988 0.0302 208.32)"
  paper: "oklch(0.9882 0.0069 88.64)"
  sheet: "oklch(1 0 0)"
  tint: "oklch(0.945 0.0138 174.16)"
typography:
  page-title: { fontFamily: "Gabarito", fontSize: "2.625rem", fontWeight: 700, letterSpacing: "-0.02em" }
  record-title: { fontFamily: "Gabarito", fontSize: "1.875rem", fontWeight: 700, letterSpacing: "-0.02em" }
  section-title: { fontFamily: "Gabarito", fontSize: "1.0625rem", fontWeight: 600 }
  body: { fontFamily: "Gabarito", fontSize: "0.9375rem", fontWeight: 400 }
rounded:
  md: "0.6rem"
  lg: "0.75rem"
  xl: "1rem"
  tile: "26%"
---

# Design System: Qyteza e Fëmijëve

## Overview

**"Calm and warm".** Warm white paper, one deep petrol, and four simple shapes: a palette, a guitar, a set square,
a ball. The shapes are the courses. They are large on the welcome, small in a list, and the same drawing
everywhere, so a family learns them once and staff find a course without reading.

The welcome may be loud. The screens people work in all day are quiet: the shapes mark the course and nothing else.

The pictures of the direction are in `docs/designs/D-calm-and-warm/`. Every value of the look is in `src/app/globals.css`.

## The logo

- The logo is the centre's. It is shown **whole, in its own colours**, never recoloured, redrawn, cut or animated. Use
  `ClientLogo`. It has free room around it and no shape touches it.
- **It is temporary.** The centre sent a 447px picture (`docs/brand/logo-nga-klienti.png`). The app uses a trace of it,
  `public/brand/qyteza-logo.svg`, so that it stays sharp. When the original vector file arrives, replace that one file
  (same name) and the `width` and `height` in `client-logo.tsx`.
- It stands large on the welcome, at the head of the menu, and at the top of the family's screen. Where no title says the
  name of the centre it has an `alt`; the `h1` of the welcome is the greeting.
- It stands free on the ground, without a plate. In the dark theme its dark blue would sink, so `qyteza-logo-night.svg` is
  used there: the same drawing, only the roof, the line and "Korçë" are light. The centre has not approved this version yet.
- Under about 90px it cannot be read. There `AppLogo` stands in: the folded menu and the tab icon.
- The palette does not follow the logo.

## Colors

Text, main colour and tint are three roles (`--text`, `--main`, `--tint`) and never share a value.

- **Main** (petrol) is for what can be pressed or is open: the solid button, the open menu item, titles, icons. As ink it is
  `main-ink`, which is lighter in the dark theme. White text on it, `main-muted` for the second line.
- **Tint** is the menu, a quiet button, a row under the pointer.
- **Red** only for the button that confirms a refusal or a cancellation, and it always says so in words.
- **Marigold** is the ground of "Të dhëna demo" and of the guitar. Its text is `--on-marigold` in both themes.

**A pair per course**, the shape and the ground it stands on. The map is in one place, `course-symbol.tsx`:

| Course | Shape | Ground |
|---|---|---|
| Pikturë | coral palette | pale coral |
| Kitarë | plum guitar | marigold |
| Matematikë | blue set square | pale blue |
| Futboll | green ball | pale green |
| any other | grey half circle | grey |

Put `courseProps(id)` on a part, and `course-ground`, `text-course` and the symbols inside follow. The name of the course
always stands beside the shape: colour is never the only sign. Text on a ground is ink, never the colour of the shape.

**Dark** is a deep petrol near black, in four steps: background, menu, card, popover. Grounds go dark and shapes go light. `.daylight` keeps the day pairs: the town on the welcome
and in the menu stays lit at night.

**Changing the look.** Another main colour: the five `--main` values and the two tints, in `:root` and `.dark`. Another
character: the same block also holds the corners, the weight and size of titles, the size of the symbols and the fonts. No
component has a colour of its own.

## Typography

**Gabarito** everywhere, round and firm, with good ë and ç and figures of equal width. Four sizes do the work: page title
42/700, name in a record 30/700, section 17/600, text 15. Weight 600 for a value or a name in a list, 400 for what stands
around it. One secondary colour (`muted-foreground`). `display` is the utility for titles.

## Layout

- **Menu** 248px in the tint, folded 68px. The town stands on its floor and gives way in a low window.
- **Bar** over every working screen, in the tint, 60px, 56px on a phone, and it stays in view. On the left the search for a
  page, on the right the demo tag, the bell, the theme and the person. The paper starts under it with a round corner, and the
  search starts at the edge of the paper, with the menu open or folded. On a phone the search is an icon and the theme
  is in the menu. The family has no menu: there the bar begins with the way back. The welcome has no bar.
- **Page:** the title, under it the moment of the demo. What chooses for the whole page (the courses) stands beside the title.
  The content is at most 124rem wide and stays at the left, so it always starts at the same place under the bar.
- **List beside record** from 1280px, about 2 to 3. Narrower, the record opens over the list. When the group is the work, as in the
  waiting list, it takes the full width.
- Rows have no lines between them. The open row has the ground of its course and the record continues it in its head.
- **The family's screen** is one column on a phone and a tablet. From 1024px there are two: what to do and what comes next
  on the left, what has been on the right. The order in the page is the same. What belongs to the demo is in the bar.
- **The instructor's screen:** the sessions of the day, the open one on the ground of its course, then its head, its discs,
  the children. The bar at the bottom always shows how many are still unmarked, beside the one solid button.
- Work with fingers: targets of at least 44px, and the page scrolls, never a box inside it.
- Content decides the columns (`@container`), not the window.
- **The welcome** (`/`) is what a person sees after coming in: the logo, the four shapes on a wall, and on the wall the
  greeting by first name (without one: "Mirë se erdhët!"), the role under it and one button that names the page it opens. Nothing else. Four drawn layouts:
  phone, tablet, desktop, wide. In a low window the drawing and the logo get smaller, so the button is in view and nothing
  is cut, hover included. In a tall one the wall takes the rest on a desktop, the air under the logo elsewhere. On a phone
  the name has its own line. Until there is a login, the demo strip above it chooses the person (`/?roli=instruktori`).

## Shapes and depth

Controls 12px, rows and sheets 16px, symbol tiles 26%. The record is a white sheet with a hairline and one soft shadow.
Only what floats (dialog, sheet, toast) has a real shadow. The page behind a dialog is dimmed and stays sharp.

**Round = a person or a place.** Avatars, the places of a group, the mark of a child.

## Components

In `src/components/qyteza/`.

- **`CourseTile`** (44px in a list, 32px in a filter) and **`CourseFigure`**, which stands on the lower edge of a field.
- **`ClientLogo`**, **`SidebarTown`**, **`DemoTag`**, **`PageHeader`**, **`Facts`**.
- **`actionLook`:** `solid` once per view for the next step, `tinted` beside it, `quiet` for a refusal. Where every row of a
  list has the same action and none of them is the next one, as "Verifiko pagesën", all are tinted and look the same. The
  solid one is in the details.
- **`sheetLook`** for the white sheet at the side, **`SearchField`** for the search inside one screen.
- **`FilterMenu`** ("Filtro") stands beside the search, in the calendar before the view toggle. With something chosen it has
  the tint and a number on its corner, and one line of the chosen values stands over the list, each can be taken away.
- **`StepButtons`** (`step-buttons.tsx`): back, today, forward, one part for every screen that goes through days.
- **`PlaceStrip`:** one circle per place. Full = taken, light with a ring = held, dashed = free. The same is said in words
  under it. **For staff screens only.** A family reads how many places are free, never the size of the group or what is
  held: a held place is another family's offer.
- **`AttendanceDisc`:** one disc per child. Full with a check = present, empty ring with a cross = absent, marigold with a
  paper = excused, dashed = not marked. The shapes differ without colour, and the word stands beside them everywhere a
  person has to act. In a row to mark there are three large answers (60px on a phone); the chosen one has a thick frame and
  the others lose theirs, so the rows with three thin frames are the ones still to do.
- **The card that asks a family** (`prindi/_components/action-card.tsx`): the course in its head, then what is asked, the
  deadline in a tinted line, the button. The first card is large and has the solid button, the others are lower and tinted.
- **`TopBar`** with **`NotificationCentre`** and **`PersonBadge`**, which says the role once for a person without a name. The card of the bell is a white sheet under it, as wide as
  the window on a phone with the page dimmed. A line says what happened (600 while it is new), for whom, and the deadline if
  there is one. New = its own heading, weight and a dot, never only the dot. A line never has a button: it opens the thing.
- **A link to one thing:** `linkTo` writes it and `OpenFromLink` opens it on the page. What was meant gets the focus, and the
  tint if it is a row.
- **`dialogLook`** for the sheet, title and text of every dialog. **`GroupTitle`** for a large title, so ages never break.
- **`StatusMark`:** icon and word in ink. The state has no colour of its own. Colour belongs to the courses.
- **People:** name (600), age in grey right after it, everywhere in this order.
- **Time:** `formatMoment` in lists ("Sot, 15:10"). The full date and "ora" where it is a record.
- **Next step:** a sentence, the places it is about, then the buttons.
- **Empty:** what is missing and what will fill it.

## The calendar of places

The same language as the places in a group, so Reception learns it once.

- **A booking is a state.** Light with a ring = held, filled with the tint = confirmed. The icon and the word of the state
  stand in its third line. Only the stamp, which waits for Reception, is solid. **Free = dashed:** the ring and a plus
  appear under the pointer or the keyboard, with fingers the plus is always there.
- **Everything else is a kind, and its ground says which:** a course has the ground and the shape of its course, a contract
  the deepest tint of the main colour, school and public events a warm sand, maintenance stripes. Colour belongs to the
  courses, so the others differ by weight and material. Each has its icon and its word.
- **What the public sees:** "I lirë" and "I zënë" with the hours, all taken times on one grey. No names, kinds or states.
- **Narrow:** one strip per place in the day, one per day in the week. White = free, filled = taken, a ring = held. The
  chosen strip stands below hour by hour, with its words.
- **Filtered:** an entry that does not match is pale (40%) and comes forward on hover and focus. Without it its hour would look
  free. Only "Ambienti" takes columns away.
- **Day or week** is a quiet toggle with one mark that slides. The solid button beside it is the new booking.
- A booking and a new one open in the white sheet at the side (`sheetLook`), with a head as high as in Aplikimet.

## The payments of Finance

Two sides that meet: what is owed on the left, the line of the bank statement on the right.

- **The pair says the state.** What matches is one piece on the tint. What does not stands apart, each side with a ring of
  1.5px in the main ink and ≠ between them. What has not arrived is a dashed place. Never green or red.
- **`MatchMark`** is the same in small: joined with a check, apart, half full, dashed. Its word always stands beside it. The
  digits or the amount that differ have a darker tint and more weight, and both values are always written in full.
- **Order:** what needs a look, what matches, what has not arrived, the open cases, and one quiet line for each payment
  verified today. In a group, what is due or takes place first stands first. "sot" has weight for a booking of today.
- **A booking** has no colour: its ticket stands on grey, in the list and in the head of the sheet.
- **The details** compare line by line. Where there is nothing to compare, there is no sign.
- **An open case** shows its reason and no action. Nothing is said about what comes next: the centre has not decided it.
- **Narrow:** a row is one card, what is owed above, the statement under it, the sign between them, the button at the bottom.

## Paneli, the charts of the management

A page to read in two minutes. It has no button, only small links to the page where the work is.

- **First who things wait for:** one symbol for each thing, more than 8 become "+n". A booking of today stands first on the
  main colour. No filter changes this row.
- **Two selects beside the title** say what they rule: "Kurset" the cards about courses, "Ambientet" the week of the cards
  about places. Every card prints its own dates.
- **A group is a house** in the ground of its course with one circle per place, and its queue waits beside it.
- **A kind of use has one colour on the whole page** (`--kind-*` in `globals.css`, ink on it `--on-kind-*`), and the symbol
  and word of the calendar beside it. These colours are for charts only: in the calendar a kind is still a ground. They were
  computed so that two that touch stay apart for colour-blind eyes. Check again before changing one.
- **Attendance:** main ink, grey and marigold, with the signs of `AttendanceDisc`. **Busy hours:** one hue in five steps
  (`--heat-*`) with the number in every cell. **A week that is not over** has stripes, so it is not read as a fall.
- A number stands in its part only where it fits. Else the tooltip says it. Text is ink, never the colour of a part.
- **`TipArea`** is the one tooltip for all charts: mouse, finger and keyboard. A chart is one stop for Tab, the arrows go from
  mark to mark, Escape hides it. The name of a mark says the same in words, which is also the text alternative of the chart.
- `recharts` draws the rings and the columns over time, through `components/ui/chart.tsx`. The rest are plain elements.
- Nothing moves when a filter changes. Nothing to show is said in words.
- **A chart draws itself once**, when half of its card is in view for the first time. `useEnter` sets `data-enter` on the card ("wait",
  "play", "done") and `motion.module.css` has the movements. After "done" there is no animation, clip or mask left. A filter,
  or a mark reached with the keyboard, ends it at once. Titles, legends and the number in a ring never wait.
  The drawings of `recharts` are not in the HTML of the server, so they come with the script, axis names too.

## Kontratat, the contracts of QSK

The staff of QSK see what waits for whom, the season of the sports places, and the record of one contract beside it.
The pictures are in `docs/designs/kontratat/` (drawing C). A contract has the look of a contract in the calendar of places:
its ground (`KIND_GROUNDS.contract` from `ambientet/_components/entry-look`) and its icons (`KIND_ICONS` from
`entry-marks`) are imported from there, never copied.

- **The waiting lines** stand over the season: always three, "Stafi i QSK-së", "Përgjegjësi i autorizuar", "Pala", each with
  its symbol, the soonest contract first. A name opens the contract through the address, as a line of the bell does.
  Nothing waiting is said: "Asgjë në pritje." No filter changes them.
- **The season** (September to June) has one row per sports place and the contracts as bands, a band under its own dates.
  **The material says the status, never a colour:** active is filled with the contract ground, check and approved a soft
  ground with a ring, preparation white with a dashed ring. The renewal that is not prepared yet is a ghost after the band
  that ends: only a dashed outline with a plus. It opens the contract that ends and leads to "Përgatit rinovimin". **≠ n**
  on the corner counts the open conflicts. **"Sot"** is a line in the main ink through every row, with the date under it.
  The legend says the materials in words. The open contract has a frame in ink inside its band; the focus is an outline
  outside it, so the two never take each other's place.
- **Filtered:** a band that does not match is pale (40%) and comes forward on hover and focus. Only "Ambienti" takes rows
  away. With no match at all, the empty season says why and has the button that clears it.
- **Under 40rem** of its own width the season becomes one block per place, a row per contract on the same material as its
  band, the status in words on every row, so there is no legend and no "Sot". Here the rows that do not match are left out.
- **The record** has a head on the contract ground: number and status, the party, the place and the weekly pattern, then
  the four steps of the client's document as dots. Done is a full disc with a check, now a ring with a dot and the word,
  later a dashed ring. Then **"Hapi i radhës"**: a sentence, the buttons, and under them the reason, the demo note, the
  renewal line. What is the work now is open; the rest is folded at the end (Të dhënat, Dokumentet, Historiku, or
  Versionet dhe ndryshimet for an active contract). From 1280px the record stands beside the season, narrower it opens in
  the white sheet.
- **A locked button** stays in view, grey, with a lock. It has `aria-disabled` and stays in the Tab order, described by its
  reason, which stands under it in a full sentence. **A demo step is tinted, not solid:** "Regjistro aktin" is done here in
  the place of the authorised person, and its dialog says so.
- **A conflict is a card** with an ink frame: the day and the hour, "Përplaset me …" with the icon of what is there, and on a
  phone or in the sheet an hour strip with the two lanes and the overlap framed. Two tinted answers, each one press:
  "Zhvendos datën" to the free time written under them, or "Lëre jashtë kontratës". The card leaves, the next card or "Hapi i
  radhës" takes the focus, and the toast keeps "Kthe mbrapsht" for 8 seconds. What was solved stays below, under "Të
  zgjidhura".
- **The dates** are squares of 28px, one row per month, the day written in them. Past is the contract ground, coming is
  white with a ring, proposed and moved the soft ground with a ring (moved has an arrow on its corner), a conflict an ink
  frame with ≠, a date left out dashed and struck through. A legend shows only the kinds that are there. A month is also one
  sentence for a screen reader. Three months show at first; "Shfaq … muaj" shows the rest. An active contract has the
  amount and the payment of each month on its right.
- **The week view** stands under the season while the record shows a contract in check or approved, from 40rem of its own
  width. One week of the place, the other entries in their calendar look, the dates of this contract framed, ≠ where they
  clash. The free time suggested for a conflict is a dashed slot, "I lirë": one press moves the date there, as the card
  does.
- **"Kontratë e re"** opens in the white sheet: the number is given, then the party, the place and the hours, the weekly
  pattern and the period. The summary of the dates under them counts what the pattern gives, the holidays left out and
  the conflicts, and changes as the person types, without movement. The footer stays in view with the dates, the total and
  "Ruaj kontratën". A saved contract is in preparation and becomes the open one.

## Motion

The shapes are toys and answer when a person touches what they belong to. Everything else is quick and plain. Movement
lives inside the symbol; a parent with `data-play` starts it on hover, keyboard focus and press (`play:`), and
`data-cheer` after something good has been done. Only `transform`, `opacity` and colour, and in the charts of Paneli a
clip or a mask. Only shapes swing past their end (`--ease-settle`, `--ease-pluck`). Transitions, so that a second
movement starts where the first one is.

| Trigger | What moves | Time, curve | Reduced motion |
|---|---|---|---|
| Welcome loads, once | the sun and the four shapes hop up from behind the wall, one after another | 520ms each, 80ms apart, 840ms in all, `--ease-rise` | they stand there |
| Button of the welcome: hover, focus, press | the round light under the arrow grows until it fills the button, the arrow steps on, the shape of the person grows by 3% and plays its own movement | light 280ms, arrow 200ms `--ease-out`, shape 300ms `--ease-settle`, out 200ms | the button takes the colour of the light |
| Another person in the demo strip | name, role and button change at once, nothing moves its place; the shape of the new person plays once | 400ms | only the text |
| Shape: hover, or its row, filter or focus | the ball rolls, the guitar trembles and its strings ring (strings only on the welcome), the set square slides and its marks stretch one after another, the brush dabs. It ends upright and whole, because a hand can rest there | in 300ms (the marks finish at 380ms), out 200ms | nothing |
| A row is chosen | the ground runs into the head of the record, the figure steps up. The text is there at once | 240ms `--ease-out`, 300ms `--ease-settle` | nothing |
| Another tab or page | the mark under the tab, the field behind the menu item slides | 220 and 250ms | it jumps |
| An action takes a row out | the rows after it close the gap | 240ms `--ease-out` | they jump |
| A place is offered, held or given | its circle fills | 300ms `--ease-settle` | colour only |
| A family moved forward | the figure in the record plays once | 300ms | nothing |
| **A family accepts an offer**, the warmest moment | the card stays, a sun comes up behind the figure and remains, the figure jumps, the payment stands under it | sun 700ms `--ease-rise`, figure 300ms | the sun is there |
| A child is marked | the disc lands in the button and in the line of discs | 300ms `--ease-settle` from half size | it is there |
| The attendance is submitted | the head comes into view, the discs jump one after another, a wave through the group, and the figure with them | 28ms apart, 200ms each way | nothing |
| **Something new has come** for the person of the page | the bell rings once, softly | 700ms, once per notification | only the number; its card opens without a fade |
| **Paneli: a card comes into view**, once | the symbols and the children land one after another, then the queue steps in; a ring opens clockwise; columns grow from the floor and their total fades in after; the hours come as a wave from the top left | at most 900ms per chart; landing `--ease-settle`, rings `--ease-in-out`, the rest `--ease-out` | everything stands there |
| Slice of a ring: hover, focus | it steps 3px out of the ring with its number; what answers the pointer stays | in 180ms, out 150ms `--ease-out` | it gets lighter on hover |
| Link with a chevron in Paneli | the chevron steps 2px on | in 280ms `--ease-settle`, out 200ms | nothing |
| **Kontratat: a contract moves to its next step** while its record is open | the check of the step just done lands in its dot; the band takes its new ground | check 300ms `--ease-settle` from half size; ground 150ms `ease-out` | the check fades in |
| Kontratat: a conflict is solved (moved or left out) | its card fades and shrinks to 98%, the cards after it close the gap, the ≠ of its date square fades and shrinks to 80% | card 150ms, gap 240ms, ≠ 150ms, `--ease-out` | opacity only; the cards jump |
| Kontratat: "Kthe mbrapsht" | the card comes back where it was, from 98%; the others make room | 200ms, gap 240ms, `--ease-out` | opacity only |
| Kontratat: a folded part opens or closes | its chevron turns over; the content is not animated | 200ms `ease-out` | nothing |
| Tooltip of a chart | it fades in when it appears, from mark to mark it jumps | 125ms | fade |
| Button pressed | 3% smaller | 150ms | colour only |
| Dialog, sheet, drawer | as in `components/ui` | 100 to 300ms | fade |

Never animated: typing in the search, filtering, text, the logo. Numbers are never counted up. No loops. Hover only where there is a mouse.
In Kontratat also: choosing another contract (the record changes at once), stepping weeks, the season turning into
blocks, the date squares changing kind, "Shfaq … muaj", the summary of a new contract.

## Do's and Don'ts

- Put first what the person can move forward, last what waits for somebody else.
- Keep the record on screen after an action, so the person sees what happened.
- Families are told about an absence only after the instructor submits the attendance.
- No progress bars or percentages for places: count them. A percent is only for attendance, and the sentence beside it says
  out of what. Charts are only in Paneli. No row of big numbers on top of a page, also not there.
- No second solid button in view. No gradients, glass or blur. No outlines around the shapes.
- No shape that is only decoration on a working screen, except the town in the menu.
- No edits in `src/components/ui/`.
