---
id: T-20261229-010
title: Okno zgody u góry na telefonie, bez pól na pierwszym widoku
channel: pm-local
requested_by: owner
status: w-przegladzie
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
Wyniki w opisie PR.

## Wycofanie
Revert PR. Bez zmian konfiguracji serwera i danych.
