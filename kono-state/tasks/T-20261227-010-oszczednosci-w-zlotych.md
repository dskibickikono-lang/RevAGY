---
id: T-20261227-010
title: Kwota w złotych przy raportach działów i droga do kalkulatora
channel: pm-local
requested_by: owner
status: wdrozone (PR #503, 145ef79)
created: 2026-12-27
updated: 2026-12-27
branch: skibiai/project-thread-c8mma6
base: main (5052ab9)
---

# T-20261227-010 — Kwota w złotych przy raportach działów i droga do kalkulatora

Zlecenie: właściciel 27.12.2026 („To ma być tak, że klient widzi, ile zaoszczędzi”), plan zatwierdzony tego samego dnia
w wątku projektu. Decyzja D-107. Scalone i wydane 27.12.2026 za zgodą właściciela (T-20261227-020).

## Cel
Klient widzi przy prawdziwym wdrożeniu, ile firma oszczędza bez raportów działów dla prezesa, i jednym kliknięciem przechodzi do policzenia swojej kwoty.

## Zmiana
- Strona wdrożenia „Jeden raport zarządu z kilku źródeł”: 110 000 zł rocznie obok „0 h”, osiągnięta korzyść, sposób liczenia
  i przycisk „Policz swoją kwotę” do kalkulatora strony głównej.
- `/wdrozenia.html` i `/finanse.html`: zdanie o osiągniętej oszczędności z kwotą; na `/finanse.html` także odnośnik do kalkulatora.
- Dane w osobnym polu `wartoscCzasu` (`src/data/dowody.mjs`); to samo zdanie w `wynik`, więc także w `case-studies.json`.
- Bez zmian: strona główna, kalkulator, formularz, analityka, menu, ceny.

## Podstawa kwoty
Dane właściciela z 27.12.2026: sześć działów, codzienny raport w każdym, menedżer pół godziny, średnio dwóch współpracowników
po 10 minut. Przy 250 dniach roboczych:
- menedżerowie: 750 godzin × 110 zł = 82 500 zł,
- współpracownicy: 500 godzin × 65 zł = 32 500 zł,
- razem 1 250 godzin i 115 000 zł, podajemy 110 000 zł (decyzja właściciela, zaokrąglenie w dół).

Stawki są przyjęte do wyliczenia; 65 zł to także stawka domyślna kalkulatora (D-024). Kwota zastępuje 31 000 zł z planu.
Właściciel potwierdził 27.12.2026 po przeczytaniu PR: od września menedżerowie i pracownicy nie raportują do prezesa, a prezes
czyta dashboard. Korzyść jest osiągnięta i tak ją opisujemy. Pomiar (ok. 6 godzin tygodniowo do zera) dotyczy składania
jednego raportu zarządu, więc przy kwocie stoi jedno zdanie, że to osobna liczba.

## Wycofanie
Revert PR. Bez zmian konfiguracji i danych.

## Testy lokalne (Linux, Node 26.15.1)
Build, check:dist 6/6, typecheck, lint. test:tools: 497 testów; 1 błąd nowego testu (rodzaj spacji) poprawiony i powtórzony
z wynikiem zielonym. 8 testów wymagających przeglądarki pominiętych w tym przebiegu uruchomiono osobno. Test dymny: 687 z 689, 0 błędów, 2 pominięte.
Zrzuty 390 i 1280 px: bez przewijania w bok, przycisk prowadzi do kalkulatora. Pełny przebieg: CI.

Po zmianie brzmienia (korzyść osiągnięta): build, check:dist 6/6, typecheck, lint; test:tools 497 testów, 489 zielonych, 0 błędów, 8 pominiętych
bez przeglądarki (przebieg w CI). Zrzuty 390 i 1280 px bez przewijania w bok.
