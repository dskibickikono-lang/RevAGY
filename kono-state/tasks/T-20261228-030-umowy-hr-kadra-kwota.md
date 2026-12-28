---
id: T-20261228-030
title: Umowy z pracownikami w HR KADRA, 36 000 zł rocznie
channel: pm-local
requested_by: owner
status: wdrozone (ec83de3, wydanie T-20261228-050)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-67fr0g
base: main (008388e)
---

# T-20261228-030 — Umowy z pracownikami w HR KADRA, 36 000 zł rocznie

Zlecenie: właściciel 28.12.2026 w wątku projektu: „Tak” dla liczb (12 godzin, 10 minut), potem „Tak” dla obu tekstów,
scalenia po zielonych testach i wydania. Decyzja D-111.

## Cel
Klient widzi, ile firma oszczędza na umowach bez przepisywania, a osoby z kadr widzą, że pracują na wyjątkach zamiast na przepisywaniu.

## Zmiana
- Strona wdrożenia „Umowy bez przepisywania” i `/kadry-i-place.html`: zatwierdzony akapit i wyliczenie pod kwotą.
- `/wdrozenia.html` i `case-studies.json`: zdanie z kwotą.
- Szablon strony wdrożenia: zdanie o zakresie kwoty jest opcjonalne. Test kwot przyjmuje zatwierdzone, krótkie wyliczenie.
- Bez zmian: metoda pomiaru, cytat, skala, podpis spółki, strona główna, menu, ceny, formularz.

## Podstawa kwoty
12 godzin × 47 tygodni × 65 zł = 36 660 zł, podajemy 36 000 zł. Godziny z pomiaru T-036; stawka przyjęta do wyliczenia (D-024).
Kwoty nie sumujemy z D-107 i D-108.

## Wycofanie
Revert PR. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26.15.1)
Build (91 stron), check:dist 6/6, typecheck 0 błędów, lint czysty. test:tools: 500 testów; w pierwszym przebiegu 491 zielonych, 8 pominiętych bez przeglądarki
i 1 błąd, bo build powstał bez klucza Turnstile (brak formularza); po poprawnym buildzie ten test zielony. Test dymny: 687 z 689, 0 błędów, 2 pominięte.
Zrzuty 390 i 1280 px bez przewijania w bok. Pełny przebieg: CI.
