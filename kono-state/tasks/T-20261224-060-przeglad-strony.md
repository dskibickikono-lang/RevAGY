---
id: T-20261224-060
title: Przegląd całej strony revagy.pl oczami klienta i drobne poprawki po nim
channel: pm-local
requested_by: owner
status: zmergowane (a9289dc)
created: 2026-12-24
updated: 2026-12-26
branch: skibiai/project-thread-ptbbtv
base: main (e42b789)
depends_on: brak
---

# T-20261224-060 — przegląd strony

**Cel klienta:** osoba odpowiedzialna za wynik firmy 50–250 osób szybko znajduje swój problem, dowód, warunki i termin rozmowy.
**Zgoda:** właściciel, 24.12.2026: „Sprawdzaj stronę, zrób review” i „nie czekaj na mnie (…) tylko ty pracuj”. Przegląd, potem jeden mały PR z punktami 2 i 5–9 raportu. Bez zmiany oferty, cen, liczb i rejestru decyzji, bez wysyłania prawdziwego formularza, bez SSH.

## Wynik

Raport z 10 problemami w kolejności wpływu jest w plikach projektu (`przeglad-strony-2026-12-24/przeglad-strony.md`).
Punkt 4 (odnośniki w kaflach) realizuje T-20261226-060. Punkt 3 (wynik klienta na stronie głównej) czeka na zgodę właściciela (D-089). Terminy konsultacji według D-082.

## Poprawki (PR 457)

- Pkt 2, `/produkcja-i-logistyka.html`: nagłówek „Kto ma dostęp do danych z pilota” zamiast „Wasze dane zostają w REVAGY”; zdanie D-086 bez zmian.
- Pkt 5, `/dla-firm.html`: „Zapytaj o Start” i „Zapytaj o Scale” ustawiają w formularzu temat „Wdrożenie” i wiadomość z nazwą pakietu (mechanizm D-081).
- Pkt 6, finanse, sprzedaż, integracja systemów: odnośnik „Pakiety i ceny” przy pytaniu „Ile to kosztuje?”.
- Pkt 7: „1 990 zł netto” wszędzie, gdzie była sama kwota (D-061; kwota bez zmian). `kwotaAudytu` w `src/data/oferta.mjs` i dwa wpisy bloga. Zmienia też zwinięte pytanie na stronie głównej, `/wdrozenia.html` i pliki dla agentów AI.
- Pkt 8, `/dla-firm.html`: „Pytania przed pierwszym wdrożeniem” zamiast „Pytania, które zadaje mała firma”.
- Pkt 9, `/kontakt.html`: „odpiszemy w ciągu jednego dnia roboczego” (obietnica z potwierdzenia formularza) i przycisk pocztowy „Napisz e-mail”.

Poza zakresem: przyciski pakietów i blok kontaktu na stronie głównej (`index.astro` należy do PR 454), angielska strona kontaktu (teksty zatwierdzone, D-103).

## Kontrole (Linux, Node 26.15.1, baza main e42b789)

- build OK; `check:dist` 6/6, ostrzeżenia o tłumaczeniach EN: marketing-revops i kontakt (oba były przed zmianą).
- typy i lint OK; `test:tools` 440 z 447, 7 pominiętych, 0 błędów.
- test dymny 677 z 678, 1 pominięty, 0 błędów; test formularza na atrapach 26 grup OK.
- Zrzuty strony głównej względem bazy: 0 różnych pikseli przy 320, 390, 844 i 1280 px.
- Lighthouse tylko w CI.

## Wycofanie

Revert PR 457. Scalać dopiero po wydaniu e42b789.
