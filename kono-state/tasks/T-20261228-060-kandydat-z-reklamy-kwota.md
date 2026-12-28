---
id: T-20261228-060
title: Kontakt z kandydatem z reklamy, 15 000 zł rocznie
channel: pm-local
requested_by: owner
status: wdrozone (9aa6820, wydanie T-20261228-100)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-67fr0g
base: main (8375bf1)
---

# T-20261228-060 — Kontakt z kandydatem z reklamy, 15 000 zł rocznie

Zlecenie: właściciel 28.12.2026 w wątku projektu: „5 godzin tygodniowo”, potem „Tak” dla tekstu i scalenia po zielonych testach.
Wydanie na revagy.pl wymaga osobnej zgody. Decyzja D-112.

## Cel
Klient widzi, ile firma oszczędza na zgłoszeniach kandydatów, a rekruterzy widzą, że mają więcej czasu na rozmowy.

## Zmiana
- Strona wdrożenia „Kontakt z kandydatem w ok. 5 minut”: zatwierdzony tekst i wyliczenie pod kwotą. W polu wyniku
  „do niego” zmieniono na „do rekrutera”, bo zdanie stoi tam osobno.
- `/wdrozenia.html` i `case-studies.json`: zdanie z kwotą.
- Bez zmian: metoda pomiaru, 30% więcej kontaktów, brak nazwy firmy, strona główna, menu, ceny, formularz.

## Podstawa kwoty
5 godzin × 47 tygodni × 65 zł = 15 275 zł, podajemy 15 000 zł. Godziny podał właściciel; stawka przyjęta do wyliczenia (D-024).

## Wycofanie
Revert commita z kodem. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26.15.1)
Build (91 stron), check:dist 6/6, typecheck 0 błędów, lint czysty, test:tools 492 zielone i 8 pominiętych z 500,
test dymny 687 z 689, 0 błędów, 2 pominięte. Zrzuty 390 i 1280 px bez przewijania w bok. Pełny przebieg: CI.
