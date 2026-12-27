---
id: T-20261224-332
title: Osobny pomiar telefonu, e-maila i wyboru terminu (#332)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #459)
created: 2026-12-24
updated: 2026-12-26
branch: agent/pomiar-kontaktu-332
base: main (e42b789)
---

# T-20261224-332 — Osobny pomiar telefonu, e-maila i wyboru terminu

Zlecenie: właściciel 24.12.2026 13:51 UTC (głosowo: zająć się backlogiem bez czekania). Plan: pierwszy komentarz w issue #332.
Bez scalania i wydania.

## Zmiana

- `public/assets/js/analytics.js`: kliknięcie `tel:`, `mailto:` i strony rezerwacji wysyła dodatkowe zdarzenie Matomo
  `Kontakt` / `Telefon`, `E-mail` albo `Termin` z nazwą sekcji, bez adresu i numeru. Ogólne `Klik` bez zmian.
- `docs/pomiar.md`: zdarzenia, cele do ustawienia w panelu i ograniczenia odczytu.
- Bez zmian: zgody i ich teksty (działa tylko po zgodzie na statystyki, D-039), Clarity, Meta, formularz, wygląd.

## Do zrobienia po wydaniu (panel, poza repo)

Trzy cele w Matomo według `docs/pomiar.md`. Do tego czasu zdarzenia widać w raporcie zdarzeń. Issue zostaje otwarte.

## Testy lokalne (Linux, Node 26.15.1)

Build, check:dist 6/6, typecheck, lint, test:tools 501/501 (w tym brak zdarzeń bez zgody, na atrapie Matomo).
Test dymny: w CI.

## Wycofanie

Revert PR.
