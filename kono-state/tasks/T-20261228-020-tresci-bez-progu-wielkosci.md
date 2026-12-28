---
id: T-20261228-020
title: Treści strony bez progu wielkości firmy
channel: pm-local
requested_by: owner
status: wdrozone (ec83de3, wydanie T-20261228-050)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-wyorlg
base: main (a54a103)
---

# T-20261228-020 — Treści strony bez progu wielkości firmy

Zlecenie: właściciel 28.12.2026 00:57 czasu lokalnego w wątku projektu; plan zatwierdzony 01:00 („Tak, cały plan”). Decyzja D-110.

## Cel
Osoba z firmy dowolnej wielkości widzi swój proces i pierwszy krok, a nie liczbę pracowników.

## Zmiana
- Strona główna: etykieta w hero i wstęp sekcji bloga. Podstrony: dla-firm, finanse, sprzedaz, kadry-i-place, wdrozenia, przed-decyzja, wycieki-pieniedzy.
- Wpisy: obieg faktur kosztowych, AI Act w firmie, komu zlecić automatyzację. Adresy bez zmian.
- Dane dla maszyn: facts.json bez pola `zakres`, nazwa usługi, przykład odnośnika agenta.
- Rejestr twierdzeń: 6 wierszy mniej. Test pilnuje, że próg nie wróci.
- Bez zmian: formularz, bramka, CRM, analityka, menu, ceny, filmy.

## Wycofanie
Revert PR. Bez zmian konfiguracji i danych.

## Testy lokalne po połączeniu z main a54a103 (Linux, Node 26.15.1)
Build, check:dist 6/6, typecheck 0 błędów, lint czysty. test:tools 559/559. Test dymny 689 z 690, 0 błędów, 1 pominięty.
Test formularza 26/26 grup. Zrzuty strony głównej: różnice zgodne z deklaracją. Pełny przebieg na końcowym SHA: CI (PR #647).
