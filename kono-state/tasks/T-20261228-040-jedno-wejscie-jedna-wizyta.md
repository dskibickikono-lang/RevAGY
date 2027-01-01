---
id: T-20261228-040
title: Matomo, jedno wejście liczone jako jedna wizyta
channel: pm-local
requested_by: owner
status: wdrozone (29427f0, wydanie T-20261228-080)
created: 2026-12-28
updated: 2027-01-01
branch: skibiai/project-thread-8agjd6
base: main (ec83de3)
---

# T-20261228-040 — Matomo, jedno wejście liczone jako jedna wizyta

Zlecenie: właściciel 28.12.2026 na karcie w wątku projektu: „Tak, przygotuj PR”. Scala właściciel, wydanie za osobną zgodą.

## Problem
Próba właściciela 28.12.2026: jedno wejście na stronę dało w Matomo 3 wizyty (188 → 191). Tak samo było 22.12, przed aktualizacją
Matomo do 5.14.4. Liczba wizyt i odsetek odrzuceń są więc zawyżone.

## Przyczyna
Po zgodzie strona wysyła odsłonę i zdarzenia. Wizytę zakłada pierwsze zapisane zgłoszenie. `matomo.js` wstrzymuje kolejne tylko przez
800 ms, a potem wysyła je co 50 ms. Gdy odsłona dociera później, zdarzenia trafiają na serwer równolegle, nie widzą jeszcze żadnej
wizyty i zakładają własne. Pomaga w tym mały ruch: po 5 minutach ciszy Matomo buduje pamięć podręczną od nowa.
Odtworzone na Matomo 5.14.4 poza serwerem (prawdziwy `matomo.js`, zimna pamięć, odsłona opóźniona o 1,5 s): 3 z 4 wejść rozbite.
Że to samo zaszło na produkcji 28.12, jest wnioskiem z odtworzenia, nie pomiarem czasu tamtych zgłoszeń.

## Zmiana
- `public/assets/js/analytics.js`: odsłona od razu, zdarzenia czekają 3 s od załadowania `matomo.js`. Ukrycie karty albo wyjście ze strony
  wypuszcza je od razu. Wycofanie zgody w tym czasie je kasuje.
- Bez zmian: treść zdarzeń, cele, zgody, Clarity, Meta, formularz, konfiguracja Matomo.
- Testy: nowy test w `js-zgoda.test.cjs`; test dymny i test formularza czekają na wypuszczenie zdarzeń.
- `docs/pomiar.md`: dane sprzed wydania są zawyżone.

## Ograniczenie
Odsłona, która idzie dłużej niż 3 s, albo wyjście ze strony, zanim odsłona dotrze, nadal może rozbić wizytę.

## Wycofanie
Revert PR i ponowne wydanie. Bez zmian danych.

## Po wydaniu
Bez próbnego wejścia: właściciel zrezygnował z niego 01.01.2027. Działania na żywo nie sprawdzono.

## Testy lokalne (Linux, Node 26.15.1), SHA d97fec3
Matomo 5.14.4 poza serwerem, trudne warunki: przed zmianą rozbite 3 z 4 wejść, po zmianie 0 z 10. Nowy test czerwony na starym kodzie,
zielony na nowym. Build (91 stron), check:dist, typecheck i lint bez błędów. test:tools 560 z 560. Test dymny 687 z 689, 0 błędów,
2 pominięte. Test formularza zielony po dodaniu przesunięcia zegara o czas czekania. Pełny przebieg: CI.
