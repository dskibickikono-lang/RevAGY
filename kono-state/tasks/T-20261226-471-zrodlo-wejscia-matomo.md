---
id: T-20261226-471
title: Matomo: źródło wejścia przy zgodzie na kolejnej stronie (#471)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #489)
created: 2026-12-26
updated: 2026-12-26
branch: agent/zrodlo-wejscia-471
base: main (ff42fcb)
---

# T-20261226-471 — Matomo: źródło wejścia przy zgodzie na kolejnej stronie (#471)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Właściciel widzi w Matomo, skąd naprawdę przyszedł klient, także gdy zgodził się na statystyki dopiero na drugiej stronie. Zgłoszenie #471.

## Zmiana
- `analytics.js`: gdy decyzja „tak” pada na stronie, na którą klient przeszedł z revagy.pl, pierwsza odsłona dostaje odsyłacz
  i `utm_*` z zapisu `fg_first_touch` (`setReferrerUrl`, `setCustomUrl`). Kolejne strony bez zmian, więc nie zaczynają nowej wizyty.
- Panel zgód, jego teksty, klucze i chwila startu pomiaru bez zmian. Bez zgody nadal zero żądań.
- `docs/pomiar.md`: od wydania tej zmiany udziały źródeł nie są wprost porównywalne z wcześniejszymi.

## Polityka prywatności
Sprawdzona, bez zmian: wiersz „Zgadzasz się na statystyki” wymienia już „źródło wejścia”, a akapit niżej opisuje zapis
`fg_first_touch` w `sessionStorage`, bez zawężania celu do formularza.

## Ryzyko
Test używa kolejki Matomo, nie prawdziwego panelu. Po wydaniu: jedno wejście próbne z `utm_source` i zgodą na drugiej stronie.

## Wycofanie
Revert.
