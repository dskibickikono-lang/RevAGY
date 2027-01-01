---
id: T-20261230-671
title: Skróty do działów na liście wdrożeń, wygodne na dotyk (#671, #625 pkt 14)
channel: pm-local
requested_by: owner
status: wdrozone (PR #673, wydanie b3e812c, T-20261230-050)
created: 2026-12-30
updated: 2026-12-30
branch: agent/671-skroty-dzialow
base: main (ab3ec7b)
sha: a9052a6 (kod)
---

# T-20261230-671 — Skróty do działów na liście wdrożeń

Zlecenie: właściciel 30.12.2026, „robisz wszystko, do każdego spawn sesji” (poprawki agenta UI/UX). Scala właściciel,
wydanie za osobną zgodą.

## Zmiana
- `public/assets/css/podstrony.css`: na ekranach dotykowych skróty do działów mają 44 px wysokości zamiast 34 px (#671).
  Z myszą bez zmian.
- Ten sam plik: usunięte `scroll-margin-top: 96px` działów i kart wdrożeń. Sumowało się z `scroll-padding-top` strony,
  więc dział po kliknięciu lądował 112 px pod paskiem; teraz 16 px (#625 pkt 14).
- `tools/smoke-test.cjs`: sekcja 8g pilnuje obu rzeczy przy 320, 390, 768 i 1440 px.

Poza zakresem: ta sama podwójna przerwa we wpisach bloga i słowniku (`wiedza.css`, reszta #625 pkt 14).

## Kontrole (Linux, Node 26.15.1)
- Sekcja 8g: na starym kodzie 7 z 8 z błędem, na nowym 8 z 8.
- Test dymny: 698 zielonych, 0 błędów, 2 pominięte. check:dist 6/6, typy i lint bez błędów, test:tools 493 zielone,
  0 błędów, 9 pominiętych.

## Kolejność scalania
Najpierw PR #672 (#668), potem ten. Bez wspólnych plików.

## Wycofanie
Revert PR. Bez zmian danych i serwera.
