---
id: T-20261223-030
title: Formularz kontaktowy — błąd znika po poprawieniu pola, temat z kalkulatora
channel: pm-local
requested_by: owner
status: wdrozone (PR #445, 6ec3e86, wydanie T-20261223-040)
created: 2026-12-23
updated: 2026-12-23
branch: agent/formularz-bledy-pol (PR #445)
base: main (c5d1a14)
sha: 1af13e7 (kod i testy)
---

# T-20261223-030 — oznaczenia błędów i temat w formularzu kontaktowym

Zlecenie: właściciel 23.12.2026. Zgoda na plan: karta decyzji 23.12.2026 18:55 UTC, „Oba punkty”. Bez merge, wydania i SSH.
Źródło obserwacji: przebiegi próbne agenta UI/UX (T-20261223-020), potwierdzone w kodzie i w przeglądarce.

## Ustalenia

1. `aria-invalid` i komunikat pola czyściła tylko kolejna próba wysłania. Dotyczy `/`, `/kontakt.html` i `/en/contact.html`.
2. „Sprawdź to na konsultacji” w kalkulatorze prowadzi do `#kontakt`, ale nie ustawia tematu, choć lista ma `kalkulator-roi`.

## Zmiana

- `public/assets/js/kontakt.js`: przy edycji pola z błędem sprawdza je tymi samymi regułami co wysyłka; poprawne traci
  oznaczenie, a po ostatnim znika „Sprawdź zaznaczone pola.”. Nowych błędów w trakcie pisania nie pokazuje.
- `kontakt.js` i `src/pages/index.astro`: odnośnik z `data-kontakt-temat` ustawia temat tylko w pustym polu i tylko na wartość z listy.
- Bez zmian: treść zapytania, Turnstile, Matomo, Meta CAPI, teksty, CSS, zależności.
- Skutek w CRM: temat `kalkulator-roi` oznacza też wejście z kalkulatora, nie tylko świadomy wybór klienta.

## Testy lokalne (Linux, Node 22; repo wymaga 26, rozstrzyga CI)

Nowe testy najpierw nie przechodziły na starym kodzie. Po zmianie: build, check:dist (6/6), typecheck i lint bez błędów,
test:tools 499/499, test formularza 26 grup, test dymny 632 z 633 (1 pominięty, 0 błędów), zrzuty strony głównej 0 różnych
pikseli w 4 szerokościach. Wszystko na atrapach, bez prawdziwych zgłoszeń.

## Wycofanie

Revert PR. Bez zmian konfiguracji i danych.
