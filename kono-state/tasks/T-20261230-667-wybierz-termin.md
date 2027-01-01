---
id: T-20261230-667
title: Większe pole dotyku linku „Wybierz termin” na stronie głównej (#667)
channel: pm-local
requested_by: owner
status: wdrozone (PR #675, wydanie b3e812c, T-20261230-050)
created: 2026-12-30
updated: 2026-12-30
branch: agent/667-wybierz-termin
base: main (ab3ec7b)
---

# T-20261230-667 — Większe pole dotyku linku „Wybierz termin” (#667)

Zlecenie: właściciel 30.12.2026, „robisz wszystko, do każdego spawn sesji, tutaj zrzuty” (poprawki #667–#671).
Drobna poprawka dostępności strony głównej (D-089).

## Cel
Na telefonie łatwo trafić kciukiem w link do kalendarza w sekcji kontaktu.

## Zmiana
- `public/assets/css/styles.css`: na ekranach dotykowych link ma pole 46 px zamiast 20 px (padding w wierszu).
- Odstępstwo od planu z issue: zamiast `inline-flex` użyto paddingu w wierszu, więc akapit nie zyskuje wysokości i nic się nie przesuwa.
- Przy fokusie z klawiatury obrys zostaje jak dotąd, żeby nie przecinał drugiej linii akapitu.
- Bez zmian: tekst, układ, film w hero, analityka, formularz.

## Wycofanie
Revert PR-a. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26.15.1)
- Pomiar 320, 390 i 844 px (dotyk): 121 × 46 px, dotknięcie 2 px od górnej i dolnej krawędzi otwiera kalendarz; 1440 px z myszą bez zmian (138 × 24 px).
- Tab pokazuje obrys, Enter otwiera kalendarz.
- Zrzuty strony głównej (320, 390, 844, 1280): 0 różnych pikseli względem bazy.
- build, check:dist 6/6, typecheck 0 błędów, lint czysty, test:tools 493 z 502 i 0 błędów (9 pominiętych bez przeglądarki przeszło w osobnym przebiegu z przeglądarką), test dymny 692 z 693, 0 błędów, 1 pominięty.
- Lighthouse: tylko w CI.
