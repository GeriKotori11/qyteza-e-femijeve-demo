# Product

Facts only, from the client's document "Platforma digjitale e Qytezës së Fëmijëve", version 1.0, and the demo plan.

## Platform

web

## Stack

Next.js 16, React 19 with the React Compiler, TypeScript, Tailwind CSS v4, shadcn/ui (`radix-nova`). The demo keeps its
data in memory: no login, no API, and a page reload resets everything.

## Users

| Who | Screen | Where they sit | What they came to do |
|---|---|---|---|
| Qyteza staff (Stafi i Qytezës) | Aplikimet | Desk, large screen, all day | Review applications, offer free places from the waiting list, confirm registrations |
| Instructor (Instruktori) | Prezenca | Tablet, standing in the room with the children | Mark attendance for today's sessions and submit it |
| Reception (Recepsioni) | Kalendari i ambienteve | Desk, with a citizen in front or on the phone | See what is free, take a booking, confirm the paid ones |
| Parent or guardian (Prindi) | Fëmijët e mi | Phone, between other things | Answer what is asked: an offer, a payment, missing information. See the next sessions |
| Finance (Financa) | Pagesat | Desk, large screen | Compare what is owed with the bank statement, verify what matches, open a case for what does not |
| QSK staff (Stafi i QSK-së) | Kontratat | Desk, large screen | Prepare the periodic contracts of the clubs and schools on the sports places, solve the conflicts of their dates, see what waits for the authorised person and for the party, prepare renewals |
| Management (Drejtimi i QSK-së) | Paneli | Desk, large screen, a few minutes | See who things wait for, where there is room, whether the children come, what takes the hours of the places. It acts by asking a person, so the screen has no action |

The demo is shown to the people who run the centre: the Municipality of Korçë, Qendra Sportive Korçë SH.A. (QSK) and
partner staff (World Vision, the cultural centre "Mihal Grameno"). It must earn their trust at first sight.

## Product Purpose

One shared system for courses, places, registrations, attendance, payments and contracts. Today registrations, absences,
payments and notices are handled by hand. Every action gets a reference, a status and a person responsible for it.

## Operating Context

- A place in a group is scarce. Who gets it is decided by a public rule, and the family must be able to trust the order.
- The waiting list is ordered by the moment of submission, then by the application number.
- Staff approve that a place is offered. The offer goes to the first family in the queue, with a deadline, and the place
  is held meanwhile.
- A child is registered only after two things: the payment is verified by Finance and the staff confirm.
- A booking is final only after three things: the time is held, the payment is verified, Reception confirms.
- A family never sees another family's name or the contents of a queue. The public calendar shows only "I zënë".
- Families are told about an absence only after the instructor submits the attendance.
- The management sees totals only: no name of a child, a parent or a citizen, also not in a tooltip or a hidden table.
- A periodic contract goes through the four steps of the client's document: preparation, check and approval,
  activation, change or closing. It is active only after the signed act is registered by the authorised person in charge.
  From then on its dates are blocked in the calendar of places in every channel, and what is owed is created month by month.
- The dates are generated from the weekly pattern when the contract is sent to check. Every conflict is solved before
  approval, and one that comes after it before activation: the date is moved to a free time or left out of the contract.
  Public holidays are left out by themselves.
- Percent present = present out of all marks, excused absences included. Only submitted attendance counts. This reading is
  our proposal. How full a place is has no percent, because its opening hours are not known.

## Capabilities and Constraints

- The interface is in Albanian. `docs/fjalori.md` holds the words and wins over any other source.
- Application statuses keep the exact names of the client's document.
- Not decided by the client: brand colour, prices, deadlines for offers and payments, rules for returning to the
  queue. For contracts: the list of public holidays, when a renewal starts (the demo asks for it 30 days before the
  end), the payment plans (the demo pays every month for the dates of the month), and who does each step (in the demo the
  staff of QSK register the act in the place of the authorised person). Nothing on a screen may look like a promise about
  them. Names, phones and amounts in the demo are invented, and
  every screen says "Të dhëna demo".
- The phone number pattern of the demo (069 000 00 xx) is not real on purpose.

## Brand Commitments

The centre has sent its logo (`docs/brand/logo-nga-klienti.png`, 447px). The app shows a trace of it until the original
vector file arrives. The logo is never recoloured, redrawn or taken apart. The colours of the product are our own proposal,
not taken from the logo, and the centre has not confirmed them as its brand.

## Product Principles

1. The next step is always visible, with the one person who must take it.
2. The order of the queue can be checked by looking at it.
3. A decision about a child is never one careless click: refusals and corrections ask for a reason.
4. What the system does and what only the demo does are never mixed.

## Accessibility & Inclusion

WCAG 2.1 AA. Keyboard, screen readers, zoom, contrast and understandable error messages are named as goals in the client's
document. Touch targets are at least 44px on the instructor's and the parent's screens.
