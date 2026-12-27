---
id: T-20261226-333
title: Adres rezerwacji terminu w jednym miejscu
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #494)
created: 2026-12-26
updated: 2026-12-26
branch: agent/adres-rezerwacji-333
base: main (fe1e678)
---

# T-20261226-333 — Adres rezerwacji terminu w jednym miejscu

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Issue #333: adres strony rezerwacji terminu zmienia się w jednym miejscu, więc klient nie trafi ze strony głównej pod stary adres.

## Zmiana
`src/pages/index.astro` bierze adres z `src/config/kontakt.ts`; test pilnuje jednego źródła i zgodności kopii w `kontakt.js`. Adres i wygląd bez zmian.

## Wycofanie
Revert.
