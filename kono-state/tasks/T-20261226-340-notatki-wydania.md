---
id: T-20261226-340
title: Notatki wydania z historii PR (#340)
channel: pm-local
requested_by: owner
status: zmergowane (PR #487 841e771)
created: 2026-12-26
updated: 2026-12-26
branch: agent/notatki-wydania-340
base: main (ff42fcb)
---

# T-20261226-340 — Notatki wydania z historii PR (#340)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Właściciel w jednym miejscu widzi, co wchodzi na stronę z danym wydaniem i czy wymaga ono też zmian na serwerze. Zgłoszenie #340.

## Zmiana
- `tools/notatki-wydania.cjs <poprzedni-sha> <nowy-sha> [--data=…]`: lista PR z podziałem „Strona”, „Serwer (osobny krok wydania)”,
  „Narzędzia i dokumentacja”. Czyta tylko lokalną historię gita.
- Testy na tymczasowym repozytorium i wiersz w README.

## Użycie przy wydaniu
Wynik wkleić do karty wydania i do GitHub Release z tagiem `wydanie-RRRR-MM-DD`. Narzędzie samo niczego nie publikuje.

## Wycofanie
Revert. Strona bez zmian.
