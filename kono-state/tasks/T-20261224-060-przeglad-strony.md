---
id: T-20261224-060
title: Przegląd całej strony revagy.pl oczami klienta (telefon i komputer)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-24
updated: 2026-12-24
branch: skibiai/project-thread-ptbbtv
base: main (e42b789)
depends_on: brak
---

# T-20261224-060 — przegląd strony

**Cel klienta:** osoba odpowiedzialna za wynik firmy 50–250 osób szybko znajduje swój problem, dowód, warunki i termin rozmowy.
**Zgoda:** właściciel, 24.12.2026: „Sprawdzaj stronę, zrób review”. Tylko przegląd: bez zmian w kodzie, bez wysyłania formularza, bez SSH.

## Wynik

Raport z 10 problemami w kolejności wpływu jest w plikach projektu (`przeglad-strony-2026-12-24/przeglad-strony.md`).
Poprawki wymagają osobnych kart; zmiany strony głównej według D-089, terminy konsultacji według D-082.

## Kontrole (Linux, Node 26.15.1, main e42b789)

- build: 86 stron; `check:dist` 6/6 (2 ostrzeżenia: tłumaczenia do ponownego sprawdzenia).
- Własny skrypt Playwright: 86 stron przy 320, 360, 390 i 1280 px, bez przewijania w poziomie i bez błędów JavaScript.
- Brak martwych odnośników wewnętrznych i kotwic.
- `test:tools`, test dymny, test formularza i Lighthouse nie były uruchamiane, bo kod się nie zmienił.

## Wycofanie

Revert commita tej karty.
