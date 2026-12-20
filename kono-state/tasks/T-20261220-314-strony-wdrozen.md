---
id: T-20261220-314
title: Osobne strony wdrożeń /wdrozenia/<slug>.html i lista z filtrem działów (#314)
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-20
updated: 2026-12-20
branch: agent/wdrozenia-314
base: main (3617b50)
---

# T-20261220-314 — strony wdrożeń i lista na /wdrozenia

Zlecenie: decyzja właściciela 18.12.2026 17:21 UTC na #314 („Tak, plus lista na /wdrozenia”); 20.12.2026 16:13 UTC
wybór wydania W2 „oferta i dowody”, start od #314. Merge PR: tylko właściciel. Bez wydania na serwer.

## Etap 1: plan i makieta (ten commit)

- Plan: `kono-state/notes/2026-12-20-plan-wdrozenia-314.md` (kopia i zrzuty 390/1280 w `/mnt/project-files/wdrozenia-314/`).
- Makieta zbudowana prawdziwym buildem Astro z niezacommitowanego prototypu (`makieta-prototyp.patch` w folderze projektu).
- Czeka na: zgodę właściciela na szablon i listę (reguła 8) oraz zgodę koordynatora na pliki spoza zakresu (sekcja 4 planu).

## Etap 2: kod

Po zgodzie. Wiersz rejestru `D-099` (projekt w planie, sekcja 3).

## Wynik

- PR: #410 (plan; kod dojdzie do tego samego PR)
- SHA: c4abd94 (plan)
- Testy: — (pełny pytest/CI przed merge robi KONO Boss)
