---
id: T-20261229-010
title: Okno zgody u góry na telefonie, bez pól na pierwszym widoku
channel: pm-local
requested_by: owner
status: wdrozone (PR #657, wydanie b3e812c, T-20261230-050)
created: 2026-12-29
updated: 2026-12-29
branch: skibiai/project-thread-mgwsst
base: main (0f89e12)
---

# T-20261229-010 — Okno zgody u góry na telefonie, bez pól na pierwszym widoku

Zlecenie: właściciel 28.12.2026 (porównanie ze znanymi serwisami, „Racja, paska nie chowajmy”), 29.12.2026 wybór
„U góry, jak u Microsoftu” na karcie decyzji. Decyzja D-114. Scala właściciel; wydanie wymaga osobnej zgody.

## Cel
Dwa puste pola sugerowały, że trzeba je zaznaczyć przed „Zgadzam się”. Na 22 znanych serwisach obejrzanych w widoku telefonu
tylko jeden pokazuje pola na pierwszym ekranie. Okno na telefonie nie zasłania już strony.

## Zmiana
- `panel-zgody.js` (nowy, bez `defer`, zaraz za `<body>`): teksty PL i EN, budowa okna, ważność decyzji (12 miesięcy). Do 900 px
  wstawia okno nad paskiem REVAGY przed pierwszym malowaniem. Niczego nie zapisuje i nie wysyła sam z siebie. Gdy `analytics.js` się
  nie wczyta (blokada reklam, podgląd PR), okno znika, a naciśnięcie sprzed jego wczytania zostaje wykonane po starcie.
- `analytics.js`: przejmuje okno; widoki „główny” i „ustawienia”; „Ustawienia prywatności” ze stopki otwierają od razu pola.
- `styles.css`: „Odrzucam” i „Zgadzam się” mają ten sam rozmiar i kolor.
- Kontrakt `validate-dist`: nowy skrypt jako pierwszy na stronie i jedyny bez `defer`; niezmienniki okna.
- Bez zmian: zasady pomiaru, klucze zapisu, zapisane decyzje odwiedzających, polityka prywatności, film i animacja w hero.

## Testy (Linux, Node 26.15.1)
Build, check:dist 6/6, typecheck, lint. test:tools 574 z 575; po poprawieniu listy skryptów w teście bloga ponownie uruchomione 3 pliki, 79 z 79.
Test dymny 692 z 693, 0 błędów, 1 pominięty (strona bez FAQ). Testy formularza: 26 grup. Pełny przebieg: CI przy PR 657.
Kod: d84cc22.

## Wycofanie
Revert PR. Bez zmian konfiguracji serwera i danych.
