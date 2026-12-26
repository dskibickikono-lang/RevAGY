---
id: T-20261224-456
title: Strona główna na telefonie — przycisk pauzy nie zachodzi na etykietę w hero
channel: pm-local
requested_by: owner
status: zmergowane (PR #456 33dbeaf)
created: 2026-12-24
updated: 2026-12-26
branch: skibiai/project-thread-m6z92h
base: main (e42b789)
sha: fdcbd72 (kod i testy)
---

# T-20261224-456 — przycisk pauzy i etykieta w hero na telefonie

Zlecenie: właściciel 24.12.2026 (praca bez czekania), zakres od koordynatora. Podstawa: D-089 pkt 2 (drobna poprawka błędu).
Źródło: raport agenta UI/UX z 24.12.2026. Bez merge, wydania i SSH.

## Ustalenia (main e42b789)

Etykieta „Automatyzacja i AI dla firm 50–250 osób” ma w jednym wierszu ok. 291 px i stoi na wysokości przycisku pauzy.
Nakładanie: 5 px przy 390, 32 px przy 360, 72 px przy 320 (tam etykieta wychodziła też poza hero).
Przy 320 i 360 tekst łamał się na dwa wiersze, ale tło miało stałe 34 px.

## Zmiana

- `public/assets/css/styles.css`: do 410 px etykieta ma dwa wiersze i najwyżej 192 px, a przycisk stoi na środku jej
  wysokości. Odstęp: 24 px przy 320, 64 px przy 360, 94 px przy 390. Treść pod etykietą schodzi o 14 px.
- `tools/smoke-test.cjs`: sekcja 8c2 pilnuje odstępu co najmniej 12 px i tekstu w tle etykiety w 7 rozmiarach okna.
- `tools/etapy/strona-glowna.json`: deklaracja zmiany wyglądu (D-068), wpis D-105 już scalony i zastąpiony.
- Bez zmian: film i jego pliki, teksty, HTML, reszta strony głównej.

## Testy lokalne (Linux, Node 22; repo wymaga 26, rozstrzyga CI)

Nowy test na bazie: błąd przy 320, 360 i 390; po zmianie wszystkie rozmiary OK. Build, check:dist (6/6), typecheck i lint
bez błędów; test:tools 440 z 447 (7 pominiętych, 0 błędów); test dymny 684 z 685 (1 pominięty, 0 błędów).
Zrzuty strony głównej: 844x390 i 1280 bez różnic; 320 i 390 różne zgodnie z deklaracją (strona wyższa o 14 px).
Klawiatura przy 320 i 390: Tab pokazuje obrys, Enter i Spacja zatrzymują i wznawiają film.

## Poza zakresem

Do ok. 335 px szerokości przycisk „Umów bezpłatną konsultację” nie łamie się i rozpycha kolumnę hero: nagłówek, akapit
i przycisk są ucięte z prawej o ok. 16 px. Było tak przed zmianą. Podstrony mają już na to regułę w `podstrony.css`.

## Wycofanie

Revert commita fdcbd72 (kod i testy). Pierwszy commit ma w tytule stary numer karty T-20261224-020, zajęty przez PR #454. Bez zmian konfiguracji i danych.
