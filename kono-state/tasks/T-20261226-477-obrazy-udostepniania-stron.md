---
id: T-20261226-477
title: Własne obrazy udostępniania podstron (#477, #326)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #482)
created: 2026-12-26
updated: 2026-12-26
branch: agent/obrazy-udostepniania-477
base: main (33dbeaf)
---

# T-20261226-477 — Własne obrazy udostępniania podstron (#477, #326)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Link do każdej strony REVAGY wklejony do komunikatora, na LinkedIn albo do e-maila ma pokazywać jej własny tytuł, a nie
wspólną planszę marki. Zgłoszenia #477 i #326. Podstawa: zlecenie właściciela z 26.12.2026 (backlog do 9:00).

## Zmiana
- `src/config/obrazy-stron.mjs`: jedna lista 22 stron (16 PL, 6 EN) z działem i tytułem na planszy; bez liczb i nazw firm.
- `npm run render:obrazy-stron [-- --plik=…]` i 22 pliki `public/assets/img/og/*.jpg` (1200×630, 27–49 kB).
- Układy: strona z filmem zostaje przy kadrze filmu, pozostałe biorą planszę z listy; `og:image:alt` opisuje planszę.
- Scena `og-wpis.html`: poprawka uciętych dołów liter (p, g, ę) w ostatnim wierszu; obrazy wpisów i hubów wyrenderowane ponownie
  (poza `ksef-faktury-kosztowe.jpg`, który zmienia PR #479).
- `check:dist`: strona z mapy witryny ze wspólnym `og.jpg` = błąd. Wyjątek: strona główna.

## Zostaje
- 2 wdrożenia z noindex mają `og.jpg`, dopóki nie zostaną opublikowane (#478).

## Wycofanie
Revert PR-a; `og.jpg` nie był zmieniany.

## Testy (Linux)
build, check:dist 6/6, typecheck 0 błędów, lint, test:tools 525/525.
