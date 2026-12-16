# Kontratat: what drawing C does not show

The build spec for everything the two pictures of direction C (`C-1440.png`, `C-conflicts-1440.png`) leave open. C and
this file together are the design; where they differ, this file wins (it carries the words of `docs/fjalori.md`,
section "Kontratat", which came after C). DESIGN.md stays the law for everything not named here.

Words: `docs/fjalori.md`. Three words of the C pictures are replaced everywhere: **Lëre jashtë kontratës** (not "Hiqe nga
kontrata"), **Rinovimi, ende pa u përgatitur** (not "Rinovimi, pa përgatitur"), a month waiting for payment says
**Në pritje pagese** (not "Pret pagesën"). "Projektkontrata" is one word.

## Pictures

| Picture | What it shows |
|---|---|
| `C-states-1440.png` | Board: the head and "Hapi i radhës" of the record in all nine rows of the status table |
| `C-approved-conflict-1440.png` | Veterans approved, then a booking made on 23 Dec: the record, the band with ≠ 1, the week of 21–27 Dec |
| `C-dialogs-1440.png` | Board: "Regjistro aktin", "Shto përjashtim" (error state, date list open), the "Ndrysho kontratën" menu, three toasts |
| `C-new-contract-1440.png` | The "Kontratë e re" sheet, filled, with a live summary that has 24 conflicts |
| `C-dark-1440.png` | C-conflicts in the dark theme |
| `C-phone-390.png` | The page on a phone: the season as one block per place |
| `C-phone-record-390.png` | The record of the veterans on a phone, conflict cards with the hour strip |

Sources: `src/spec.py` (uses `src/common.py`). Rebuild one picture with `src/shot-spec.sh <name> [width]`, for example
`./shot-spec.sh C-phone 390`. Captions in English on the two boards are for the builders and are not screen text.

---

## 1. The record

### 1.1 Parts, in this order

| Part | preparation | check | approved | active |
|---|---|---|---|---|
| Head (contract ground, number, status, name, place · pattern, the four steps) | yes | yes | yes | yes |
| Hapi i radhës | yes | yes | yes | yes |
| Dokumentet | **open**, it is the work | folded | folded | folded |
| Konfliktet | no | when one is open or resolved | when one is open or resolved | no (an active contract never has one) |
| Datat (a sentence, no squares) | yes | no | no | no |
| Datat e gjeneruara (squares, no amounts) | no | yes | yes | no |
| Datat dhe detyrimet (squares with amounts and payment) | no | no | no | yes |
| Të dhënat | folded | folded | folded | **open** (as drawn in C) |
| Historiku / Versionet dhe ndryshimet | folded "Historiku" | folded "Historiku" | folded "Historiku" | folded "Versionet dhe ndryshimet" |

- Docked (≥ 1280px) the record is the white sheet of C at 28.75rem (460px), sticky like Aplikimet
  (`top-[calc(var(--top-bar-height)+--spacing(5))]`, own scroll, `rounded-2xl`, `ring-1 ring-border`,
  `shadow-(--shadow-sheet)`). It is an `<aside aria-labelledby>` on its title. Section padding 20px 28px, the head
  22px 28px 20px, hairline `border-t` between sections. Title 28px/34px `display` in `text-main-ink`.
- A folded part is a `Collapsible` from `components/ui/collapsible.tsx`, as in `prindi/_components/applications-list.tsx`:
  the trigger is a full-width row of at least 48px with the title (17/600), a one-line muted summary that truncates, and
  a chevron. Folds keep their open/closed state per section while the person moves between contracts.
- The head ground is `KIND_GROUNDS.contract` from `ambientet/_components/entry-look.tsx` in every status (it is the colour
  of a contract, not of a state). The state is the icon and the word on its first line.
- **Steps** are an `<ol aria-label="Hapat e kontratës">`. Done = full disc with a check, now = ring with a dot and the
  word, later = dashed ring. In the 460px record only the current step shows its word; the others keep their word in
  `sr-only` with the state: "Përgatitje, kryer", "Aktivizim, në vijim". The current one has `aria-current="step"`.

### 1.2 The head line, per status

`{number}  [icon] {status}{ · extra}` in `text-on-ground-muted` 15/500, the icon in `text-main-ink`, 17px.

| Row | Icon (lucide) | Status text |
|---|---|---|
| preparation, document missing | `file-pen-line` | Në përgatitje · mungon 1 dokument (`{n} dokumente` for more) |
| preparation, complete | `file-pen-line` | Në përgatitje |
| preparation, renewal (`renewalOf`) | `file-pen-line` | Në përgatitje · rinovim |
| check, conflicts open | `calendar-search` | Në kontroll · 1 konflikt / {n} konflikte |
| check, none open | `calendar-search` | Në kontroll · pa konflikte |
| approved, none open | `stamp` | Miratuar · Në pritje aktivizimi |
| approved, a new conflict | `stamp` | Miratuar · Në pritje aktivizimi · 1 konflikt / {n} konflikte |
| active, ends within `DEMO_RENEWAL_DAYS` | `file-check` | Aktive · mbaron më {d} {month} |
| active | `file-check` | Aktive |

The line wraps (`flex-wrap`, `row-gap: 2px`); it never truncates.

### 1.3 "Hapi i radhës" in each row of the status table

Structure everywhere (DESIGN "Next step"): the sentence (15/400, `text-pretty`, max 62ch), then the buttons in a row
(`flex flex-wrap gap-2`, 14px above), then under them at most two lines: the reason a button is locked (`info` icon in
`text-main-ink`, 15/500) and the demo note (`flask-conical` icon, `text-muted-foreground`, 15/400, starts with
"Vetëm në demo:"). On a phone every button takes the full width (`max-sm:flex-1`, as the booking sheet).

| # | Row | Sentence | Buttons | Locked reason / demo note | Extra line |
|---|---|---|---|---|---|
| 1 | preparation, document missing (waits for Pala) | Mungon autorizimi i përfaqësueses. Kur pala ta sjellë, kontrata mund të dërgohet në kontroll. | tinted **Shëno dokumentin të marrë** (`file-check`) | Vetëm në demo: dokumentin e sjell pala. | none |
| 2 | preparation, complete | Dokumentet janë gati. Dërgojeni në kontroll: datat gjenerohen dhe kontrollohen për konflikte. | solid **Dërgo në kontroll** (`calendar-search`) | none | none |
| 3 | preparation, renewal just prepared | as row 2 | as row 2 | none | `history` icon: "Rinovim i {link K-2026-004}, që mbaron më 31 dhjetor." |
| 4 | check, conflicts open (drawn) | Zgjidhni 2 konfliktet: zhvendoseni datën ose lëreni jashtë kontratës. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim. One: "Zgjidhni konfliktin: zhvendoseni datën ose lëreni jashtë kontratës. Pastaj …" | solid **Mirato kontratën**, locked | Nuk mund të miratohet ende: 2 data përplasen me një mirëmbajtje dhe me një rezervim. Kontrata nis më 16 dhjetor, pas 2 ditësh. | none |
| 5 | check, none open | Asnjë konflikt. Kontrata mund të miratohet. Pas miratimit, kalon te përgjegjësi i autorizuar për aktivizim. | solid **Mirato kontratën** (`check`) | none | none |
| 6 | approved, none open (waits for Përgjegjësi i autorizuar) | Pret aktin e nënshkruar. Kur akti regjistrohet, {n} data zënë vend në kalendar dhe krijohen detyrimet e {m} muajve. (one month: "e 1 muaji") | tinted **Regjistro aktin** (`stamp`), opens §2.1 | Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar. | none |
| 7 | approved, a new conflict | Një datë përplaset me një rezervim të ri. Zgjidheni para aktivizimit. (more: "{n} data përplasen me rezervime ose kontrata të reja. Zgjidhini para aktivizimit."; one with another contract: "Një datë përplaset me një kontratë tjetër. …") | tinted **Regjistro aktin**, locked | Nuk mund të aktivizohet ende: 23 dhjetori përplaset me një rezervim të ri. (more: "{n} data përplasen me rezervime ose kontrata të reja.") · Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar. | none |
| 8 | active, ending, no renewal (drawn) | Kontrata mbaron më 31 dhjetor, pas 17 ditësh. Nëse pala vazhdon, përgatitni rinovimin: datat e reja kontrollohen për konflikte si në një kontratë të re. | solid **Përgatit rinovimin** (`refresh-cw`) + tinted **Ndrysho kontratën** ▾ | none | none |
| 9 | active, otherwise (waits for nobody) | Asnjë hap në pritje. | tinted **Ndrysho kontratën** ▾ | none | only when a renewal exists: `refresh-cw` icon, "Rinovimi: {link K-2026-018}, në përgatitje." (or "në kontroll", "i miratuar", "aktiv") |

Rules behind the sentences:

- **Days:** "nis sot" / "nis nesër" / "nis më {d} {month}, pas {n} ditësh"; "mbaron më …, pas {n} ditësh". The start
  clause of row 4 is there only while the start is today or later.
- **Kinds in a reason**, each once, in the order of the dates: "me një mirëmbajtje", "me një rezervim", "me një kurs",
  "me mësimin e shkollës", "me një aktivitet publik", "me një kontratë tjetër". Two: "X dhe me Y"; three: "X, me Y dhe me Z".
- **Counts:** "1 datë përplaset" / "{n} data përplasen"; "1 konflikt" / "{n} konflikte"; "Konfliktet, 1 i hapur" /
  "Konfliktet, {n} të hapura".
- **A date as a subject** is the month with the article: "23 dhjetori", "14 marsi", "2 maji" (month + "i").
- Row 7 is the only place where a demo step stands beside a locked reason; both lines show, reason first.
- **Zero dates left** (every date left out): row 4/5 become "Kontrata nuk ka asnjë datë." with Mirato locked and the
  reason "Nuk mund të miratohet: të gjitha datat janë lënë jashtë kontratës."
- The waiting sentence at the top of the page for row 7: "{link}: 1 konflikt i ri, para aktivizimit" ("{n} konflikte të
  reja"), under Stafi i QSK-së.

**Locked buttons.** `aria-disabled="true"`, never `disabled`, so the button stays in the Tab order and a screen reader
reaches it; `aria-describedby` points to the reason line; a press does nothing. Look: `bg-(--no-course-ground)
text-muted-foreground`, a `lock` icon (17px) before the word, no hover change, no press scale (checked 4.78:1 light,
6.35:1 dark). A locked tinted and a locked solid look the same: locked is locked.

**Why "Regjistro aktin" is tinted, not solid** (the plan's table put it in the solid column): the step belongs to the
authorised person and the page belongs to QSK staff. Everywhere else a step done in someone else's place in the demo is
tinted with a "Vetëm në demo:" line ("Shëno pagesën të kryer", "Hap pagesën te Financa"). PRODUCT principle 4.

**After a status action** (Shëno, Dërgo, Mirato, Regjistro, Përgatit): the record stays on screen; focus goes to the
"Hapi i radhës" heading (`tabIndex={-1}`), so a screen reader reads the new state; a toast says what happened (§2.5).

### 1.4 The demo note about the calendar of the demo

School lessons, courses and bookings of the demo exist only up to 23 Dec. Every record in preparation, check or approved
whose dates go past 23 Dec has this line at the end of its dates part (`flask-conical` 16px, 14/20 muted):

> Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor. Datat pas 23 dhjetorit kontrollohen
> vetëm me kontratat e tjera.

A contract whose **every** date is after 23 Dec (K-2026-013 from 7 Jan) gets instead, and its dates sentence ends with
"Asnjë konflikt me kontratat e tjera." (never a bare "Asnjë konflikt", which would promise too much):

> Vetëm në demo: mësimi në shkolla, kurset dhe rezervimet janë deri më 23 dhjetor, prandaj datat nga 7 janari
> kontrollohen vetëm me kontratat e tjera.

The same first sentence stands in the new-contract summary (§3.3). Active contracts show neither.

### 1.5 Documents (preparation)

`<ul>` of rows 40px: icon, name, right the source in muted 14px ("PDF · 9 dhjetor 2026"). A missing one is a dashed
row (`border-[1.5px] border-dashed border-input rounded-lg`, `file-question` icon, all muted) with "Mungon" on the right.
The section title counts: "Dokumentet 1 nga 2". When "Shëno dokumentin të marrë" is pressed, the dashed row becomes a
normal row with "Shënuar sot, 16:40" as its source.

### 1.6 Dates

**Preparation** ("Datat · nga modeli javor"): one sentence, no squares, because the dates are generated in the check:
"Modeli jep 48 data, nga 12 janari deri më 25 qershor 2027. Gjenerohen dhe kontrollohen për konflikte kur kontrata
dërgohet në kontroll." With holidays: "… 2027, 2 festa zyrtare lënë jashtë. Gjenerohen …".

**Check and approved** ("Datat e gjeneruara · {n} nga modeli javor"): sentence (as drawn), legend, the first 3 months,
then the link button "Shfaq {n} muaj të tjerë" (one: "Shfaq 1 muaj tjetër"), which shows all and becomes "Shfaq më pak".
No amounts per month here; the total is in the sentence.

**Active** ("Datat dhe detyrimet · {n} data në kalendar"): sentence, legend, months with amount and payment. Up to 4
months all show; more: from the current month the next 3, then "Shfaq {n} muaj të tjerë" (all, in order).

Payment line of a month (14px, icon 15px): `check` "Paguar" · `landmark` "Pagesë në verifikim" · `wallet` "Në pritje
pagese" · a month not yet due: muted "{n} data", no icon.

**The date squares** (28px in the 460px record, 30px wider; radius 8px; 13/600 tabular):

| Kind | Look | Legend word |
|---|---|---|
| past, in the calendar | `KIND_GROUNDS.contract` ground, no ring | E kaluar |
| coming, in the calendar | card + 1.5px ring `main-ink` | E ardhshme |
| proposed (check, approved) | main 9% over card (light), 22% (dark) + 1.5px ring `main-ink` | E propozuar |
| moved (new) | as proposed + a 16px disc in `bg-main` on the top-right corner with `arrow-right` 10px white | E zhvendosur |
| with a conflict | card + 2.5px ring `foreground` + a 16px disc `bg-foreground text-background` with "≠" on the corner | Me konflikt |
| left out (holiday, exception, conflict left out) | 1.5px dashed `muted-foreground`, muted 500, line-through | E lënë jashtë (check: "Festë zyrtare, lënë jashtë" when only holidays) |

The legend shows only the kinds present in this record. Squares are `aria-hidden`; each month row carries one
`sr-only` sentence: "Dhjetor: 17, e zhvendosur nga 16; 20, e lënë jashtë; 23, me konflikt; 27 dhe 30, të propozuara."
Mouse users also get `title` on a square ("e mërkurë, 23 dhjetor, me konflikt").

### 1.7 Conflicts

Each open conflict is a card (drawn): white, 1.5px `border-foreground`, radius 14px, padding 14px 16px 16px.

1. Line 1: "{E mërkurë, 16 dhjetor}" 16/600 + the contract's time muted.
2. Line 2: the icon of the other entry's kind (`KIND_ICONS`) + "Përplaset me …":
   maintenance "me mirëmbajtjen **“{title}”**, {time}." · booking "me një rezervim {të konfirmuar | në pritje pagese |
   me pagesë në verifikim | që pret Recepsionin}, {time} ({name in muted})." · course "me kursin {name}, {time}." ·
   school "me orarin e shkollës: {title}, {time}." · event "me aktivitetin publik “{title}”, {time}." · contract "me
   kontratën: {party}, {time}."
3. Only when the record is **not docked** (sheet, phone): the two-lane hour strip of `common.py` `strip()` (see
   `C-phone-record-390.png`), lane labels above it with a 16×10 swatch each, `aria-hidden` (line 2 says it in words).
4. Buttons, small tinted (`h-11` on touch, 36px with a fine pointer as drawn): **Zhvendos datën**
   (`calendar-arrow-right`) and **Lëre jashtë kontratës** (`calendar-x-2`). On a phone each takes the full width.
5. Hint, 14px muted: "I lirë: e enjte, 17 dhjetor, 10:00–11:30" or "I lirë po atë ditë: 11:00–12:30". With no
   suggestion: "Nuk u gjet kohë e lirë këtë javë." and **Zhvendos datën is not rendered** (the hint is the reason).
   "Zhvendos datën" has `aria-describedby` on the hint, so its name reads with the target.

Under the open cards, once something was resolved, "Të zgjidhura" (15/600 muted) and one line each, icon in
`text-main-ink`: "16 dhjetor, zhvendosur te e enjtja, 17 dhjetor, 10:00–11:30" · "20 dhjetor, lënë jashtë kontratës".
The section head then reads "Konfliktet · asnjë i hapur" when all are done. The section disappears only when the
contract is activated.

**Focus after resolving:** the first button of the next open card; when none is left, the "Hapi i radhës" heading
(Mirato is now unlocked there).

---

## 2. Dialogs, the menu, the toasts

All dialogs: `AlertDialog` (a click outside never loses what was typed) with `dialogLook`; buttons `actionLook`:
the keeping one tinted on the left, the action solid on the right; focus opens in the first field; on close focus
returns to the button that opened it (the "Ndrysho kontratën" trigger for the menu path). Picture: `C-dialogs-1440.png`.

### 2.1 "Regjistro aktin" (approved, no open conflict)

- Title: **Regjistro aktin e nënshkruar**
- Description: "{Party} bëhet kontratë aktive: {n} data zënë vend në kalendarin e {place in genitive: Palestrës 1,
  Palestrës 2, Sportit të Vogël, Fushës 2, Fushës së Qytezës} dhe krijohen detyrimet e {m} muajve."
- Field (required): label **Numri i aktit ose referenca zyrtare**, `Input` h-11, placeholder "p.sh. Nr. prot. 1207",
  `maxLength 60`. Empty on press: "Shkruani numrin e aktit ose referencën zyrtare." (`FieldError`, focus back in the
  field). The field sits in a `<form>`: Enter = the action.
- A tinted fact line, not a field (`calendar-check`): "Data e aktit: sot, 14 dhjetor 2026".
- Demo note: "Vetëm në demo: aktin e regjistron përgjegjësi i autorizuar. Data është ajo e demos."
- Buttons: **Mos e regjistro** / **Regjistro aktin**. Then `activateContract`; history "Aktivizuar nga përgjegjësi i
  autorizuar, akt {text}."; toast "Kontrata u aktivizua: 25 data u shtuan në kalendar."

### 2.2 "Shto përjashtim" (active, from the "Ndrysho kontratën" menu)

- Title: **Shto përjashtim për një datë**
- Description: "Data hiqet nga kalendari dhe {place} lirohet për atë orë. Datat e tjera të kontratës nuk ndryshojnë."
- Field **Data** (required): `Select`, placeholder "Zgjidhni një datë", no date chosen at the start (an exception is
  deliberate). Items: only the contract's dates still in the calendar that are later than now, grouped by month with a
  `SelectLabel` ("Dhjetor 2026"), each "E martë, 15 dhjetor" with the time right-aligned and muted. Trigger shows
  "E martë, 22 dhjetor 2026, 17:00–18:00". Missing: "Zgjidhni datën që hiqet."
- Field **Arsyeja** (required): `Textarea` min-h-24 like `TextActionDialog`. Missing: "Shkruani arsyen e përjashtimit."
- Demo note: "Vetëm në demo: pala nuk njoftohet." (the client's document says the parties are told; nothing is sent here).
- Buttons: **Mos e shto** / **Shto përjashtimin**. Then `addContractException`; toast "Përjashtimi u shtua: 22 dhjetori u
  hoq nga kalendari."; the square becomes "left out"; the month's figures follow the data (what happens to an amount
  already paid is client question 37, the screen says nothing about it).
- No coming date left: the menu item is disabled and reads "Shto përjashtim (asnjë datë e ardhshme)".

### 2.3 "Ndrysho kontratën" ▾

`DropdownMenu` (align start, 8px offset, min-w 260px) on the tinted button with a chevron:
**Shto përjashtim** (`calendar-x-2`), a separator, a `DropdownMenuLabel` "Jo në këtë demo", then three disabled items:
**Shto aneks** (`file-plus-2`), **Pezullo kontratën** (`pause`), **Mbyll kontratën** (`archive`). They show the client's
step "Ndryshim ose mbyllje" whole without pretending it works. Arrow keys skip the disabled ones (Radix).

### 2.4 Decisions on the other actions

- **Zhvendos datën: one press, no dialog, undo in the toast.** The card already names the target ("I lirë: e enjte, 17
  dhjetor, 10:00–11:30") and the week view shows it as the dashed slot, so a dialog would ask the same question twice.
  The rule picks one free time; a person who wants another time leaves the date out or solves it with the party.
  Pressing the dashed free slot in the week view does exactly the same. A wrong press is cheap to repair: the toast keeps
  "Kthe mbrapsht" for 8 seconds.
- **Lëre jashtë kontratës: one press, undo in the toast**, for the same reason (nothing is blocked or paid yet in check
  or approved).
- **Përgatit rinovimin: direct, no confirmation.** It creates a contract in preparation: nothing is blocked, nothing is
  sent, nothing is paid. The toast carries "Hap rinovimin". The volleyball record stays selected and shows the renewal
  line (row 9); the dashed ghost in the season becomes a preparation band.
- **Dërgo në kontroll, Mirato kontratën: direct.** Both are the expected next step, reversible in substance (the check
  can still leave dates out). Only the act, which blocks the calendar and creates obligations, gets a dialog.

**Dependency on T3:** undo needs a store action that puts one date back as it was before a move or a leave-out
(for example `restoreContractDate(contractId, originalDate)`, allowed in check and approved, `false` once the old slot
is busy for any other reason, writing its own history line "Kthyer mbrapsht: …"). If T3 does not add it, the toasts drop
the action button and keep only the sentence. Nothing else changes.

### 2.5 Toasts (sonner, as elsewhere; the action button `h-11! px-3! text-sm!` as in Prezenca)

| After | Text | Action |
|---|---|---|
| Shëno dokumentin të marrë | Autorizimi u shënua i marrë. | none |
| Dërgo në kontroll | Kontrata u dërgua në kontroll: 57 data, 2 me konflikt. / …: 48 data, pa konflikte. | none |
| Zhvendos datën, another day | 16 dhjetori u zhvendos te e enjtja, 17 dhjetor, 10:00–11:30. | Kthe mbrapsht (8 s) |
| Zhvendos datën, same day | 20 dhjetori u zhvendos në 11:00–12:30, po atë ditë. | Kthe mbrapsht (8 s) |
| Lëre jashtë kontratës | 20 dhjetori u la jashtë kontratës. | Kthe mbrapsht (8 s) |
| Kthe mbrapsht | Data u kthye si ishte. | none |
| Mirato kontratën | Kontrata u miratua. Tani pret aktin e nënshkruar. | none |
| Regjistro aktin | Kontrata u aktivizua: 25 data u shtuan në kalendar. | none |
| Përgatit rinovimin | Rinovimi u përgatit: K-2026-018, 1 janar – 30 qershor 2027. | Hap rinovimin |
| Shto përjashtimin | Përjashtimi u shtua: 22 dhjetori u hoq nga kalendari. | none |
| Ruaj kontratën | Kontrata K-2026-018 u ruajt në përgatitje. | none |
| Any action returned `false` | Kontrata nuk u miratua. / Akti nuk u regjistrua. / Data nuk u zhvendos: koha nuk është më e lirë. / Veprimi nuk u krye. — each followed by " Shikoni hapin e radhës dhe provoni përsëri." | none |

---

## 3. The new-contract sheet ("Kontratë e re")

Picture: `C-new-contract-1440.png`. Built like `ambientet/_components/new-booking-sheet.tsx`: `Sheet` with
`sheetLook.content`, a tint head (`sheetLook.header` + `bg-tint min-h-0`), the form scrolls, the footer stays.

### 3.1 Head

Title **Kontratë e re**. Description (on-ground muted): "Ruhet në përgatitje. Datat kontrollohen për konflikte kur e
dërgoni në kontroll." Close `X` with `sheetLook.close`, name "Mbyll".

### 3.2 Fields, in this order (the order of the client's "Përgatitje" row)

Gap between groups 26px, inside a group 14px; group titles are `<fieldset><legend>` 17/600. Controls as in the booking
sheet (`control`, `label`, `option` constants: h-11, 16px, rounded-lg).

| # | Field | Control | Default | Required |
|---|---|---|---|---|
| 0 | Numri | text, not a field: "K-2026-018, jepet vetë" (the next number after the highest) | | |
| | **Pala** (legend) | | | |
| 1 | Emri i palës | `Input`, maxLength 80 | empty | yes |
| 2 | Lloji | `Select`: Klub sportiv · Shkollë sportive · Shkollë private · Institucion | Klub sportiv | yes |
| 3 | Përfaqësuesi | `Input`, maxLength 60, half width | empty | yes |
| 4 | Telefoni (nëse e keni) | `Input type="tel"`, half width | empty | no; checked when filled |
| | **Ambienti dhe orari** (legend) | | | |
| 5 | Ambienti | `Select` of `sportsPlaces(state)` only | the first sports place | yes |
| 6 | Ditët e javës | `ToggleGroup type="multiple"`, 7 items 52×44, visible "hën … die", `aria-label` "e hënë" … "e diel"; on = `bg-tint`, 1.5px inset ring `main-ink`, 600, `aria-pressed` | none chosen | at least one |
| 7 | Fillimi / Mbarimi | two `Select`s side by side: start 08:00–21:30, end 08:30–22:00, every 30 min | 17:00 / 18:00 | yes |
| 8 | Nga / Deri | two `DateField`s (`ambientet/_components/date-field.tsx`, imported across routes like `KIND_GROUNDS`) | 1 Jan 2027 / 30 Jun 2027 (the season's end) | yes |
| 9 | Summary "Datat nga modeli javor" | §3.3 | | |
| 10 | Tarifa, Plani i pagesave | text rows: "1 500 lekë në orë · 2 250 lekë për datë" (the place's demo price × length), "Çdo muaj, për datat e muajit" | | |
| 11 | Demo note | "Vetëm në demo: tarifa është ajo e ambientit dhe dokumentet shënohen të marra." | | |

### 3.3 The live summary

A box inside the form after the dates (`bg-background border rounded-[14px] p-4`), recomputed on every change, never
animated. Its lines, each with an icon in `text-main-ink`:

1. `calendar-days` "**{n} data**, nga 11 janari deri më 30 qershor 2027." (the first and the last generated date)
2. `calendar-x-2` "Lënë jashtë: 22 marsi, festë zyrtare." / "… 14 marsi dhe 28 marsi, festa zyrtare." Hidden when none.
3. A ≠ disc (18px, `bg-foreground text-background`) "**{k} data përplasen**, …":
   - all in one group (same weekday and same other entry): "…, të gjitha të hënave, me kontratën: Klubi i basketbollit,
     19:00–20:30. Ndryshoni ditën ose orën që t’i shmangni, ose zgjidhini në kontroll." (weekdays: të hënave, të
     martave, të mërkurave, të enjteve, të premteve, të shtunave, të dielave; the "me …" part as in §1.7)
   - otherwise: "…, me {j} rezervime ose bllokime të tjera në kalendar. Do t’i shihni një nga një në kontroll."
   - none: `check` "Asnjë konflikt me atë që është sot në kalendar."
   Conflicts never block saving: the client's rule is that they are solved in the check.
4. The demo note of §1.4, when the period goes past 23 Dec.

**The footer** (sticky, `border-t p-5 sm:px-7`): left "{n − left out} data në kontratë" (600) and under it muted "{k} me
konflikt, zgjidhen në kontroll" (or "pa konflikte"); right the total `display text-2xl` "110 250 lekë" with muted "me
tarifën demo" under it. This block is `aria-live="polite"`; the box of §3.3 is not (it would read too much). Buttons:
solid **Ruaj kontratën**, tinted **Mbyll**.

### 3.4 Validation

Time, day and period problems show **live** under their pair as soon as they exist (like the booking sheet); text and
weekday problems show **after the first press** of "Ruaj kontratën". The button is never disabled: a press with problems
shows all of them and moves focus to the first one in form order. Every message is a `FieldError` with an id, linked by
`aria-describedby`, `aria-invalid` on the control.

| Check | Message |
|---|---|
| Emri i palës empty | Shkruani emrin e palës. |
| Përfaqësuesi empty | Shkruani emrin e përfaqësuesit. |
| Telefoni filled but not a phone | Shkruani numrin e telefonit vetëm me shifra. |
| No weekday | Zgjidhni të paktën një ditë të javës. |
| End not after start | Ora e mbarimit duhet të jetë pas fillimit. |
| Outside 08:00–22:00 (guard; the lists do not offer it) | Orari duhet të jetë brenda orëve 08:00–22:00. |
| From in the past | Data e nisjes ka kaluar. Zgjidhni sot ose një ditë më vonë. |
| To before from | Data e mbarimit nuk mund të jetë para datës së nisjes. |
| Zero dates (pattern or holidays) | Ky model nuk jep asnjë datë në këtë periudhë. Zgjidhni ditë të tjera ose një periudhë më të gjatë. (in place of line 1 of the summary, in `text-destructive`) |
| Not a sports place (only reachable by a prefill) | Kontratat bëhen vetëm për ambientet sportive. Zgjidhni një palestër, fushë ose Sportin e Vogël. |

**Saved:** `createContract` → toast → the sheet closes → the new contract is selected. Docked: focus on the record
title. Not docked: no second sheet opens by itself; focus goes to the new band or row, which carries the selected ring.
Closing the sheet with typed text loses it, as the booking sheet does today (see trade-offs).

---

## 4. Narrow layouts

Breakpoints: the record docks by **viewport** (`useIsDocked`, 80rem) like Aplikimet; everything else by **container**
(`@container/season` on the season part, DESIGN "Content decides the columns").

| Width | Record | Season | Week view | Waiting list |
|---|---|---|---|---|
| ≥ 1280px viewport | docked column 28.75rem, gap 24px, `items-start` | timeline | under the timeline, when the selected contract is in check or approved | 3 columns: icon 32, person 200, the things |
| < 1280px, season ≥ 40rem | `Sheet` over the page, `sheetLook.content` (full width, `sm:max-w-lg`), close returns focus to the band (`data-contract`) | timeline, full width | under the timeline, same rule; it stays in the page behind the sheet | as above from 48rem, else stacked |
| season < 40rem (phone) | `Sheet`, full width | **one block per place** | **not rendered**: the conflict cards carry the hour strip | stacked |

- At < 1280px nothing opens by itself; at ≥ 1280px the first contract that waits for Stafi i QSK-së is selected on load
  (the veterans in the demo).
- A waiting-list link selects the contract: docked, focus moves to the record title; not docked, the sheet opens.
- **Header** (`PageHeader`): from `@[64rem]` search (280px), "Filtro" and "Kontratë e re" stand beside the title as
  drawn. Narrower: "Kontratë e re" (tinted, `plus`) is the `aside` beside the title, search and Filtro are the row under
  it (search `flex-1`, Filtro icon-only under `sm` with its name kept, like Aplikimet).
- **Waiting list, stacked:** icon and person on one line (600), each linked thing on its own line under it, indented
  to the text (`C-phone-390.png`); the " · " between things is dropped.
- **Bands on a narrow timeline** (≈ 600px of lanes at 1024): name and pattern truncate with an ellipsis; a band with
  ≠ n keeps 44px on the right for the badge; the accessible name stays whole.

### 4.1 One block per place (season < 40rem)

Picture: `C-phone-390.png`. A `<section aria-labelledby>` per place in the order of the timeline, 22px apart:

- Head: place name 16/600, count right in 14 muted ("2 kontrata", "1 kontratë", nothing when none).
- Then `<ul>` of rows, 6px apart, ordered by start date, the renewal ghost right after the contract it renews. Each row is
  a `<button>` (min-h 64px, radius 12px, padding 10px 12px) on the **same material as its band**: active = contract
  ground; check/approved = 9% ground with a 1.5px ring; preparation = card with a 1.5px dashed ring; ghost = dashed
  `input` ring, `text-main-ink` 600, `plus` icon, 52px, text "Rinovimi i {short party}, ende pa u përgatitur" (for the
  demo "Rinovimi i volejbollit, ende pa u përgatitur"; the full name is in the accessible name).
- Row text: name 15/600 (`pr-11` when it has a badge), "{short pattern} · {period}" 14 on-ground muted, then the status
  icon and the status text of §1.2 in 14/500. The ≠ n badge top-right as on the band. Selected = 2.5px `foreground` ring.
- A place with nothing: "Pa kontrata" in muted under its head, no box. No legend and no "Sot" line in this layout: every
  row says its state in words.

### 4.2 The week view

- **≥ 40rem:** as drawn in C-conflicts and `C-approved-conflict-1440.png`. Title "{Place}, java e {d}–{d} {month}it"
  (`dhjetorit`), `StepButtons` ("Java e mëparshme" / "Java tjetër") on the right, the note sentence of C under it. It
  opens on the week of the first open conflict, else the week of the next coming date. A public holiday has "festë
  zyrtare" (12px muted) under its date in the column head.
- Only the **suggested** free slot of each open conflict in the shown week is dashed; it is a `<button>` named "Zhvendos
  {16 dhjetorin} këtu: e enjte, 17 dhjetor, 10:00–11:30" and does exactly what the card's button does.
- The contract's own dates are framed (2px `foreground` ring with "≠" when they clash, 1.5px `main-ink` ring when they
  do not). Every entry has `sr-only` text: "e mërkurë 16, 08:00–12:00, mirëmbajtje: Riparimi i ndriçimit".
- **Phone:** the week view is not on the page. Each conflict card in the record shows the two-lane hour strip instead
  (`C-phone-record-390.png`): it answers the same question, beside the buttons, without scrolling between a sheet and
  a grid. The suggestion stays in the hint line.

### 4.3 The record on a phone

Picture: `C-phone-record-390.png`. Full-width sheet, head padding 18px 20px with `pr-12` on the first line for the close
button (44px, top 8px right 8px), title 28/32. Sections 18px 20px. Buttons of "Hapi i radhës" and of the conflict cards
take the full width, one per line. A month row: name left and amount right on the first line, the squares wrap on a line
of their own under them.

---

## 5. Dark theme

Picture: `C-dark-1440.png`. Every value comes from `.dark` in `globals.css`; nothing new is needed.

| Part | Light | Dark |
|---|---|---|
| Active band, record head, past square, contract block in the week | `KIND_GROUNDS.contract`: main 24% over card | the same class: main 62% over card |
| Check/approved band, proposed and moved square, framed date in the week | main 9% over card | main **22%** over card (write it as `dark:bg-[color-mix(in_oklab,var(--main)_22%,var(--card))]`) |
| Rings of those (1.5px) | `main-ink` (= main) | `main-ink` (light petrol) |
| Preparation band, coming square | card + 1.5px dashed / solid `main-ink` | the same |
| Ghost "Rinovimi, ende pa u përgatitur" | 1.5px dashed `input`, text `main-ink` | the same |
| ≠ badge (band, square, week, summary) | `bg-foreground text-background` | the same classes: it turns light with dark ink |
| Selected band, clash square | 2.5px `foreground` ring | the same |
| Locked button | `bg-(--no-course-ground) text-muted-foreground` | the same |
| Maintenance stripes, bookings in the week | as in the calendar (`KIND_GROUNDS`, `BookingGround`) | the same |

Use `foreground`/`background`/`card`/`main-ink` classes, never `#fff` or `white`, in the bands, badges and squares (the
C sources use `#fff` in places; the build must not).

Checked contrast (WCAG, computed from the oklch values; script in the T4 scratchpad):

| Pair | Light | Dark |
|---|---|---|
| Text on active band / its second line | 8.86 / 5.27 | 8.14 / 6.08 |
| Text on 9%/22% band / second line | 11.44 / 6.80 | 12.84 / 9.58 |
| Ring `main-ink` against the soft band | 6.46 | 8.60 |
| Title `main-ink` on the record head | 5.00 | 5.46 |
| Dashed ghost ring against the page | 3.25 | 4.94 |
| ≠ badge, ink on its disc | 12.78 | 16.93 |
| Locked button text | 4.78 | 6.35 |

The fill of an active band against the page is 1.44 (light) and 2.08 (dark), under 3:1. That is acceptable because the
band never relies on its fill alone: the name and pattern are written in it and every band's accessible name says
place, period and status in words. Do not darken the fill to fix it: it would read as a course or as "taken" in the
calendar language.

---

## 6. Empty, filtered and searched

- **Filtro** (`FilterMenu`): block "Gjendja" (Në përgatitje, Në kontroll, Miratuar · Në pritje aktivizimi, Aktive) and
  block "Ambienti" (the five places). One line of chosen values over the season, each removable ("Hiq filtrin …"),
  as on other screens.
- **Search** "Pala, ambienti ose numri": matches the party, the representative, the place and the number, case- and
  ë/ç-insensitive (`localeCompare` base), from the first letter. Never animated.
- **Timeline under a filter or search:** bands that do not match are pale (`opacity-40`), come forward on hover and
  focus, stay pressable (the calendar rule: without them the lane would look free). Only "Ambienti" takes place rows
  away. The ghost follows its contract.
- **Blocks under a filter or search:** rows that do not match are left out, and a place with no match is left out.
- **The waiting list and the week view are never filtered** (as "who things wait for" in Paneli). The selection is
  kept by id; a filtered-out contract stays open in the record.
- **No match at all** (timeline or blocks): the season part is replaced by the empty block used in Aplikimet/Pagesat:
  - search only: title "Asnjë kontratë nuk përputhet me kërkimin.", button "Pastro kërkimin"
  - filters only: "Asnjë kontratë nuk përputhet me filtrat.", button "Pastro filtrat"
  - both: "Asnjë kontratë nuk përputhet me kërkimin dhe filtrat.", button "Pastro kërkimin dhe filtrat"
  - one muted line under the title: "Kërkohet te pala, përfaqësuesi, ambienti dhe numri i kontratës."
  - after the button, focus goes to the search field (the button disappears with the empty block).
- **A place without contracts:** "Pa kontrata" in its lane (drawn) or under its block head.
- **Nobody waits for a person:** that line of the waiting list reads "Asgjë në pritje." in muted, the three lines stay.
- **No contracts at all** (not in the demo data, still built): "Ende nuk ka kontrata. Krijoni të parën me “Kontratë e
  re”." in place of the season.

---

## 7. Keyboard and screen reader

- The season is one `<section aria-labelledby="sezoni">`; per place a `role="group"` named by the place; each band is a
  `<button>` in reading order (place, lane, start), `aria-pressed` for the selected one. Its name: "{party}, {place},
  {çdo të martë, 17:00–18:00}, {1 shtator – 31 dhjetor 2026}, {status text of §1.2}". The ghost: "Rinovimi, ende pa u
  përgatitur: {party}"; pressing it selects the ending contract and moves focus to "Përgatit rinovimin" (docked) or opens
  the record sheet. Month labels, the "Sot" line and the legend are `aria-hidden`; the legend's meaning is in the names.
- Focus ring on a band: `focus-visible:ring-2 ring-ring ring-offset-2 ring-offset-background`, separate from the
  selected 2.5px inset ring.
- Hover on a band (fine pointer only): the ground one step deeper (active 30%, soft 14%), `transition-colors 150ms`.
- Escape closes a sheet or a dialog (ui). Tab never enters the folded content until it is opened.

---

## 8. Motion

Contracts are worked through a few at a time, not hundreds a day, but selection and resolving are repeated: those stay
instant or very short. Only `transform`, `opacity` and colour.

| Trigger | Element | Properties | Duration | Easing | Interruption | Reduced motion |
|---|---|---|---|---|---|---|
| A band, row or waiting link is chosen (docked) | record content, selected ring | none: the record swaps at once and scrolls to its top; the ring appears at once | 0 | — | — | same |
| Record opens over the page (< 1280) | `Sheet` | as `components/ui/sheet` (slide from the right) | as ui | as ui | Radix | fade (global rule in `globals.css`) |
| New-contract sheet | `Sheet` | as ui | as ui | as ui | Radix | fade |
| Dialogs (act, exception) | `AlertDialog` | as ui | as ui | as ui | Radix | fade |
| "Ndrysho kontratën" menu | `DropdownMenu` | as ui (scale 95→100 from the trigger, opacity) | as ui | as ui | Radix | fade |
| Status advances (Shëno, Dërgo, Mirato, Regjistro, a renewal prepared) | the disc of the step just done | the check lands: scale 0.5→1, opacity 0→1 (like `AttendanceDisc`) | 300ms | `--ease-settle` | a transition: a second advance retargets | it is there |
| same | the band in the season and the row in the blocks | background-color to the new material; ring and dash change at once | 200ms | `ease` | transition | colour only (already) |
| A conflict is resolved (move or leave out) | its card | opacity 1→0, scale 1→0.98 | 150ms | `--ease-out` | WAAPI, cancelled by undo and reversed from where it is | opacity only |
| same | the cards and "Të zgjidhura" after it | close the gap: `useCloseGap` (`data-row` on each card) | 240ms | `--ease-out` | as the hook | they jump |
| same | ≠ disc on the date square | opacity 1→0, scale 1→0.8; the ground changes at once | 150ms | `--ease-out` | transition | opacity only |
| same, the move is visible in the shown week | the framed block of the date | translate from the old slot to the new (FLIP) | 240ms | `--ease-in-out` | WAAPI from the current position | it jumps |
| Kthe mbrapsht | the card coming back | opacity 0→1, scale 0.98→1; others make room with `useCloseGap` | 200ms | `--ease-out` | as above | opacity only |
| ≠ n count reaches 0 on a band | the badge | opacity 1→0, scale →0.8 | 150ms | `--ease-out` | transition | opacity only |
| A contract is saved or a renewal prepared | its new band or row | opacity 0→1 | 200ms | `--ease-out` | — | it is there |
| Ghost becomes a preparation band | the band | border-color and background-color | 200ms | `ease` | transition | same |
| A folded part opens or closes | the chevron | rotate 180° | 200ms | `ease-out` | transition | none |
| Hover on a band (fine pointer) | ground | background-color | 150ms | `ease` | transition | same |
| Any button pressed | the button | `actionLook`: scale 0.97 | 150ms | `ease-out` | — | none |

**Not animated, on purpose:** changing the selected contract, stepping weeks, typing in the search, choosing filters
(pale or hidden at once), the timeline turning into blocks, every number (counts, amounts, ≠ n) and every sentence, the
live summary of the new contract, the date squares changing kind, "Shfaq … muaj", the "Sot" line, the content of a fold
(no height animation, as elsewhere in the app).

---

## 9. Trade-offs and open points for the lead

1. **Undo needs one store action from T3** (§2.4). Without it the toasts lose "Kthe mbrapsht" and the two one-press
   actions have no way back in the demo.
2. **"Regjistro aktin" tinted** instead of solid (§1.3). Cheap to change if the lead prefers the table.
3. **The new-contract sheet loses typed text** when closed by a click outside, as the booking sheet does. An
   `onInteractOutside` guard would be consistent only if added to both; not in this run.
4. **Sentences of §1.3 vs T3's `contracts.ts`:** T3 writes the sentences in parallel. Rows 1, 5, 6 and 7 here are
   longer than the table's; the builders of T6 should take these, and T3 should match them, or the lead picks one.
5. The disabled items "Shto aneks / Pezullo kontratën / Mbyll kontratën" show scope the demo does not have. If the lead
   would rather hide scope, the menu becomes a plain tinted "Shto përjashtim" button and the chevron goes.
6. **Exception and amounts:** the screen does not say what happens to an amount already paid when a date is excepted
   (client question 37).
7. The week view's moving block (FLIP) is the most expensive piece of motion here; it may be cut without loss of meaning
   (the card and the toast already say where the date went).
