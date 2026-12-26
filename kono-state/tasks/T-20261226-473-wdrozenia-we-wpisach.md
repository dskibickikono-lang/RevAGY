---
id: T-20261226-473
title: Karta podobnego wdrożenia we wpisach bloga (#473)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #481)
created: 2026-12-26
updated: 2026-12-26
branch: agent/wdrozenia-we-wpisach-473
base: main (33dbeaf)
---

# T-20261226-473 — Karta podobnego wdrożenia we wpisach bloga (#473)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Zmiana

- Opcjonalne pole wpisu `wdrozenie` (slug) i jedna karta pod treścią, przed wezwaniem: dział, tytuł, odnośnik.
- 10 wpisów z kartą; lista par z uzasadnieniem w opisie PR. Bez liczb, nazw spółek i etykiet (D-034), więc karta nie
  wymaga zdania ujawnienia (D-055): stoi ono na stronie wdrożenia.
- Nieistniejący slug, strona z noindex albo liczba w tytule zatrzymują build (`src/lib/wiedza/wdrozenie.mjs`).

## Testy (Linux, Node 26.15.1)

Build, check:dist 6/6, typecheck, lint, test:tools 525/525. Test dymny i Lighthouse: w CI.

## Wycofanie

Revert PR.
