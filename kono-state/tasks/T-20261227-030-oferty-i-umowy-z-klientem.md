---
id: T-20261227-030
title: Oferty handlowców (170 000 zł) i umowa z klientem w 2 minuty
channel: pm-local
requested_by: owner
status: wdrozone (PR #504, main 1abfa79)
created: 2026-12-27
updated: 2026-12-27
branch: skibiai/project-thread-67fr0g
base: main (145ef79)
---

# T-20261227-030 — Oferty handlowców (170 000 zł) i umowa z klientem w 2 minuty

Zlecenie: właściciel 27.12.2026 (rozmowa głosowa przekazana w wątku projektu): „I teraz proszę mi to wdrożyć” (oferty)
i „Tak, wdrażamy” (umowa z klientem). Decyzje D-108 i D-109.

## Cel
Klient widzi dwa kolejne osiągnięte wyniki w sprzedaży: ile czasu i pieniędzy oszczędza zespół handlowy i jak umowa
z klientem powstaje bez ręcznego przepisywania.

## Zmiana
- Dwie nowe strony wdrożeń: `/wdrozenia/oferta-w-kwadrans.html` i `/wdrozenia/umowa-z-klientem-w-tle.html`, z obrazami OG.
- `/sprzedaz.html`: oba opisy; `/wdrozenia.html`: dwie karty; `/agenci-ai.html`: akapit o HR Brand Sell przy Agencie Ofert.
- Dane w `src/data/dowody.mjs`, wpisy w `tools/rejestr-twierdzen.json`, testy.
- Bez zmian: strona główna, menu, stopka, ceny, formularz, analityka.

## Podstawa kwoty
Dane potwierdzone przez właściciela 27.12.2026, tylko oferty, bez Lead Engine i premii: 4–5 ofert tygodniowo na osobę,
1 godzina i 45 minut mniej na każdej, czyli ok. 8 godzin; 7 osób × 8 godzin × 47 tygodni × 65 zł = 171 080 zł, podajemy 170 000 zł.
Stawka 65 zł jest przyjęta do wyliczenia (D-024). Umowa z klientem: co najmniej pół godziny ręcznie, 2 minuty dziś, bez kwoty.

## Wycofanie
Revert PR. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26.15.1)
Build (91 stron), check:dist 6/6, typecheck 0 błędów, lint czysty. test:tools: 498 testów, 490 zielonych, 0 błędów, 8 pominiętych
bez przeglądarki. Test dymny: 687 z 689, 0 błędów, 2 pominięte. Zrzuty 390 i 1280 px bez przewijania w bok. Pełny przebieg: CI.
