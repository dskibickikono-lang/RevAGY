---
id: T-20261224-368
title: Wynik kalkulatora przechodzi do wiadomości w formularzu (#368)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #458)
created: 2026-12-24
updated: 2026-12-26
branch: agent/kalkulator-do-formularza-368
base: main (e42b789)
---

# T-20261224-368 — Wynik kalkulatora przechodzi do wiadomości w formularzu

Zlecenie: właściciel 24.12.2026 13:51 UTC (głosowo: zająć się backlogiem bez czekania). Plan: pierwszy komentarz w issue #368.
Bez scalania i wydania.

## Zmiana

- `public/assets/js/app.js`: po zmianie suwaka lub udziału odnośnik „Sprawdź to na konsultacji” dostaje opis wyniku.
  Bez zmiany ustawień opisu nie ma: wartości startowe nie są danymi odwiedzającego.
- `public/assets/js/kontakt.js`: kliknięcie wpisuje opis do pustego pola wiadomości. Tekstu klienta nie zmienia;
  nietkniętą podpowiedź zastępuje nowszy wynik. Klient widzi treść i może ją skasować przed wysłaniem.
- Przykład: „Z kalkulatora: osoby: 20, godziny tygodniowo na osobę: 10, koszt godziny: 65 zł, automatyzacja: 80% tej pracy.
  Szacunek: 693 h miesięcznie, 540 000 zł rocznie.”
- Różnica wobec planu: bez parametru `?proces=` w adresie, bo formularz jest na tej samej stronie.
- Bez zmian: pola formularza, kontrakt lead.v2, bramka, wygląd, teksty strony, analityka.

## Testy lokalne (Linux, Node 26.15.1)

Nowe testy nie przechodziły na starym kodzie. Po zmianie: build, check:dist 6/6, typecheck, lint, test:tools 501/501,
test formularza 26 grup (atrapy, bez prawdziwych zgłoszeń), zrzuty strony głównej 0 różnych pikseli w 4 szerokościach.
Test dymny: w CI.

## Wycofanie

Revert PR. Bez zmian konfiguracji i danych.
