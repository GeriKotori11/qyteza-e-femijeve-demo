# Qyteza e Fëmijëve

Digital platform for Qyteza e Fëmijëve in Korçë: course applications, attendance, places and bookings.

Phase 1 is a demo of the screens with sample data. There is no database and no real login. Changes stay in memory, and a page reload resets them.

## Screens

| Address | Screen | For |
|---|---|---|
| `/` | Opening screen | Everyone |
| `/dashboard/aplikimet` | Applications | Qyteza staff |
| `/dashboard/prezenca` | Attendance | Instructor |
| `/dashboard/ambientet` | Calendar of places | Reception |
| `/prindi` | My children | Parent or guardian |

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things live

| Path | What it holds |
|---|---|
| `src/data/qyteza/` | Sample data, types and the in-memory store |
| `src/components/qyteza/` | Components shared by the screens |
| `src/app/page.tsx`, `src/app/_components/` | Opening screen |
| `src/app/(main)/dashboard/` | Staff, instructor and reception screens |
| `src/app/(main)/prindi/` | Parent screen |
| `src/navigation/sidebar/` | Menu items |
| `docs/pyetje-per-qytezen.md` | Questions for the client |
| `docs/fjalori.md` | Word list |
| `docs/designs/` | Design directions |
| `DESIGN.md` | Design rules |
| `PRODUCT.md` | Product facts: who uses each screen and why |

Rules for working on the code are in `AGENTS.md`.

## Interface text

All interface text is in Albanian. Take the terms from `docs/fjalori.md`.

## Licences

Parts of this project come from an open source template. See [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
