---
id: T-20261224-343
title: Strona 404 z odnośnikami do oferty, wdrożeń i kontaktu (#343)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #460)
created: 2026-12-24
updated: 2026-12-26
branch: agent/strona-404-odnosniki-343
base: main (e42b789)
---

# T-20261224-343 — Strona 404 z odnośnikami do oferty, wdrożeń i kontaktu

Zlecenie: właściciel 24.12.2026 13:51 UTC (głosowo: zająć się backlogiem bez czekania). Plan: pierwszy komentarz w issue #343.
Bez scalania i wydania.

## Zmiana

- `src/pages/404.astro`: pod przyciskami pięć odnośników (automatyzacja procesów, integracja systemów, przykłady wdrożeń,
  artykuły, konsultacja). Etykiety i adresy z `src/config/nawigacja.mjs`, istniejące klasy, bez nowego CSS.
- Zmienia się tylko `dist/404.html`.

## Poza tym PR

Podpowiedź najbliższego adresu i zdarzenie „404 / adres” wymagają nowego skryptu na liście w `tools/validate-dist.cjs`,
a ten plik zmienia otwarty PR #455. Zostaje w issue #343. Angielska strona 404 (w budowie) bez zmian.

## Testy lokalne (Linux, Node 26.15.1)

Build, check:dist 6/6, typecheck, lint, test:tools 499/499, test dymny 675 z 677 (2 pominięte, 0 błędów).
Bez poziomego przewijania przy 320, 390 i 1280 px.

## Wycofanie

Revert PR.
