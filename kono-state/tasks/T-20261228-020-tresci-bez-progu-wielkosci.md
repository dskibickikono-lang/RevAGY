---
id: T-20261228-020
title: Treści strony bez progu wielkości firmy
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-wyorlg
base: main (5029a52)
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

## Testy lokalne (Linux, Node 26.15.1)
Build (91 stron), check:dist 6/6, typecheck 0 błędów, lint czysty, test formularza 26/26 grup.
test:tools: 557 testów, w pierwszym przebiegu 1 błąd (stary przykład odnośnika agenta w teście); po poprawce ten plik 26/26.
Test dymny: 690 sprawdzeń, w pierwszym przebiegu 2 błędy (wstęp bloga na głównej krótszy o wiersz); po deklaracji zmiany sekcja 2/2.
Pełny przebieg na końcowym SHA: CI.
