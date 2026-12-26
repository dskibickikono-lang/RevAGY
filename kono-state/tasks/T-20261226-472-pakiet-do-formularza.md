---
id: T-20261226-472
title: Pakiet ze strony głównej przechodzi do formularza (#472)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #490)
created: 2026-12-26
updated: 2026-12-26
branch: agent/pakiet-do-formularza-472
base: main (a408f43)
---

# T-20261226-472 — Pakiet ze strony głównej przechodzi do formularza (#472)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Klient wybiera pakiet raz: po „Zapytaj o Start” albo „Zapytaj o Scale” na stronie głównej formularz ma już temat i nazwę pakietu,
a handlowiec od razu wie, o co klient pyta. Zgłoszenie #472.

## Zmiana
- Oba przyciski ustawiają temat „Wdrożenie” i wiadomość „Pakiet Start” albo „Pakiet Scale”, jak odnośniki z `/dla-firm.html`.
- `kontakt.js`: nietknięty temat z podpowiedzi idzie za nowszym wyborem (np. kalkulator, potem pakiet). Temat i tekst klienta zostają.
- Bez nowych pól, bez zmiany bramki, bez zmiany wyglądu.

## Wycofanie
Revert.
