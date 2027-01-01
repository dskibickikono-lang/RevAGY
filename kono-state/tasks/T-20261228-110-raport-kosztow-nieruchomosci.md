---
id: T-20261228-110
title: Raport kosztów nieruchomości w KL Development, 12 000 zł rocznie
channel: pm-local
requested_by: owner
status: wdrozone (0f89e12, wydanie T-20261228-120)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-67fr0g
base: main (f4007b7)
---

# T-20261228-110 — Raport kosztów nieruchomości w KL Development, 12 000 zł rocznie

Zlecenie: właściciel 28.12.2026 w wątku projektu: „Tak” dla czasu 15 minut zamiast 2 dni, potem „Tak” dla tekstu, nowej strony,
odnośników i scalenia po zielonych testach. Wydanie na revagy.pl wymaga osobnej zgody. Decyzja D-113.

## Cel
Klient widzi wynik automatyzacji z działu finansów, z kwotą i sposobem liczenia.

## Zmiana
- Nowa strona `/wdrozenia/raport-kosztow-nieruchomosci.html` z zatwierdzonym tekstem i obrazem do udostępniania.
- `/wdrozenia.html`: karta z kwotą; `/finanse.html`: zdanie z kwotą i odnośnikiem; `case-studies.json`: 13. opis.
- Na stronie raportu zarządu w „Inne wdrożenia” stoi teraz ten opis zamiast umowy z klientem (ten sam dział ma pierwszeństwo).
- Bez zmian: strona główna, menu, stopka, ceny, formularz, analityka.

## Podstawa kwoty
2 dni robocze (16 godzin) minus 15 minut = 15,75 godziny × 12 raportów × 65 zł = 12 285 zł, podajemy 12 000 zł.
Czas podał właściciel; stawka przyjęta do wyliczenia (D-024).

## Wycofanie
Revert commita z kodem. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26.15.1)
Build, check:dist 6/6, typecheck 0 błędów, lint czysty, test:tools 572 z 572, test dymny 687 z 689, 0 błędów, 2 pominięte.
Zrzuty 390 i 1280 px bez przewijania w bok. Pełny przebieg: CI.
