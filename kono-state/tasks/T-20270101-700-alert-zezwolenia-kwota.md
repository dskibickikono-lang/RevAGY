---
id: T-20270101-700
title: Alert o kończących się zezwoleniach w HR KADRA, 15 000 zł rocznie
channel: pm-local
requested_by: owner
status: zmergowane (PR 656, 9f59b37)
created: 2027-01-01
updated: 2027-01-02
branch: skibiai/project-thread-67fr0g
base: main (913b0fb)
---

# T-20270101-700 — Alert o kończących się zezwoleniach w HR KADRA, 15 000 zł rocznie

Zlecenie: właściciel 01.01.2027 w wątku projektu: „Tak, oszczędza 5 godzin tygodniowo”, potem „Akceptuję” dla tekstu,
obu miejsc i scalenia po zielonych testach. O wydanie na revagy.pl pytamy osobno. Decyzja D-115.

## Cel
Klient widzi, ile firma oszczędza dzięki alertowi, z kwotą i sposobem liczenia.

## Zmiana
- `/wdrozenia/alert-o-koncu-zezwolenia.html`: zatwierdzony opis, kwota i wyliczenie.
- `/wdrozenia.html`: zdanie z kwotą na karcie tego wdrożenia; `case-studies.json`, `llms-full.txt` i lustra Markdown z tych samych danych.
- Pod kwotą stoi podpis „oszczędności rocznie w dziale kadr”, taki sam jak przy umowach HR KADRA (D-111).
- Bez zmian: strona główna, menu, stopka, ceny, formularz, analityka, metoda pomiaru i podpis spółki.

## Podstawa kwoty
5 godzin tygodniowo × 47 tygodni × 65 zł = 15 275 zł, podajemy 15 000 zł. Stawka przyjęta do wyliczenia (D-024).

## Wycofanie
Revert commita z kodem. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26)
Build, check:dist, typecheck i lint bez błędów, test:tools 579 z 579, test dymny 700 z 702, 0 błędów, 2 pominięte.
Zrzuty 390 i 1280 px bez przewijania w bok. Pełny przebieg: CI.
