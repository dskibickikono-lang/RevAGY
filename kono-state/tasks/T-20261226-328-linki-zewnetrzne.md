---
id: T-20261226-328
title: Kontrola odnośników zewnętrznych we wpisach (#328)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #488)
created: 2026-12-26
updated: 2026-12-26
branch: agent/linki-zewnetrzne-328
base: main (ff42fcb)
---

# T-20261226-328 — Kontrola odnośników zewnętrznych we wpisach (#328)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Czytelnik wpisu prawnego może sprawdzić źródło, bo odnośnik do niego działa. Zgłoszenie #328.

## Zmiana
- `tools/check-linki-zewnetrzne.cjs`: zbiera obce adresy z `dist/`, sprawdza je (HEAD, potem GET) i robi raport. 404, 410 i brak serwera
  to „nie działa”; odmowa automatom (403, 429), błąd 5xx i brak odpowiedzi to „do sprawdzenia ręcznie”.
- Workflow „Odnośniki zewnętrzne”: na PR zmieniających `src/content/wiedza/` i ręcznie. Informacja, nie blokuje. Bez harmonogramu.

## Wynik pierwszego przebiegu (26.12.2026)
20 adresów, 20 działa.

## Wycofanie
Revert. Strona bez zmian.
