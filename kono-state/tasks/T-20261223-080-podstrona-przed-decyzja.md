---
id: T-20261223-080
title: Podstrona „Co warto wiedzieć przed decyzją” (/przed-decyzja.html)
channel: pm-local
requested_by: owner
status: wdrozone (e42b789, 25.12.2026)
created: 2026-12-23
updated: 2026-12-25
branch: skibiai/project-thread-5bxsjm
base: main (a5af809)
depends_on: PR 447 (scalony, a5af809)
---

# T-20261223-080 — podstrona „Co warto wiedzieć przed decyzją”

**Cel:** jeden adres, który osoba po stronie klienta przekazuje zarządowi, finansom, IT i kierownikowi procesu.

**Zgoda:** właściciel, 23.12.2026: tekst zatwierdzony 23:42 czasu lokalnego, podstrona 23:44 („Wszystko ma iść”),
osoba techniczna na zastępstwie i jej zgoda na podanie nazwiska 23:44. Merge i wydanie to osobne zgody.

## Zakres

- nowa strona `src/pages/przed-decyzja.astro` (kierunek A, bez filmu)
- wiersze w `tools/podstrony.json` i `tools/lighthouse.json`
- `tools/rejestr-twierdzen.json`: nowa strona przy istniejących liczbach i wiersze `pd-*` dla skróconych fraz
- odnośnik na `/dla-firm.html` pod czterema krokami współpracy
- wiersz D-106 w rejestrze decyzji (D-105 zajmuje PR 450)

PR 449. Bez zmian: menu, stopka, strona główna, oferta i ceny, wersja angielska.

## Miara

Zapytania i kliknięcia konsultacji z `/przed-decyzja.html` w Matomo, liczone od wydania.

## Wycofanie

Cofnięcie PR usuwa stronę i odnośnik.
