---
id: T-20261228-070
title: Cofnięcie zgody naprawdę zatrzymuje pomiar (#509, #540, #541, #603, #604, #605)
channel: pm-local
requested_by: owner
status: wdrozone (9aa6820, wydanie T-20261228-100)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-7678sj
base: main (8375bf1)
sha: 525987a (kod)
---

# T-20261228-070 — Cofnięcie zgody naprawdę zatrzymuje pomiar

Zlecenie: właściciel 28.12.2026, „Rób” na plan jednego PR w wątku projektu. Scala właściciel, wydanie za osobną zgodą.

## Problem
Po „Odrzucam” Matomo wysyłało jeszcze zdarzenia i zakładało ciasteczka od nowa, choć polityka prywatności obiecuje, że znikną.

## Zmiana (`public/assets/js/analytics.js`)
- #509: od decyzji do przeładowania nic nie wychodzi, także linki, błędy JS i odsłona czekająca w kolejce.
- #540: ciasteczka `_pk_*` kasowane też wtedy, gdy zgoda wygasła i Matomo nie działa.
- #541: przy nieważnej zgodzie pola panelu są niezaznaczone. Przy ważnej panel pokazuje obecny wybór.
- #604: gdy przeglądarka blokuje zapis, wszystkie narzędzia widzą tę samą decyzję, a odmowa je zatrzymuje.
- #605: cofnięcie zgody w jednej karcie zatrzymuje też pozostałe; tak samo powrót przyciskiem „Wstecz”.
- #603: sekcje wyższe od ekranu są mierzone.
- Bez zmian: teksty i wygląd panelu, polityka prywatności, Clarity, Meta, formularz, konfiguracja Matomo.
- `docs/pomiar.md`: czego nie porównywać sprzed wydania i po nim.

## Kontrole (Linux, Node 26.15.1)
- `js-zgoda.test.cjs`: 7 nowych testów i zmieniony test wygasłej zgody czerwone na starym kodzie, zielone na nowym.
- Próba z prawdziwym `matomo.js` 5.14.2 na atrapach (na serwerze jest 5.14.4): po odmowie 0 żądań i 0 ciasteczek.
- Build, check:dist 6/6, typecheck, lint, test formularza 26 grup, test dymny 687 z 689 (0 błędów, 2 pominięte).
- test:tools bez błędów; `validate-dist.test.cjs` (37 z 37) uruchomiony osobno, bo pierwszy przebieg uciął limit czasu.

## Ryzyka
- Cofnięcie zgody przeładowuje też inne otwarte karty strony, więc niewysłany tekst w formularzu może zniknąć.
- Mniej wizyt ze zgodą po jej wygaśnięciu i inne liczby `Sekcja` / `Widok` niż przed wydaniem.

## Wycofanie
Revert PR i ponowne wydanie. Bez zmian danych.
