---
id: T-20261228-090
title: Formularz — wynik wysyłki widoczny i trwały, opis procesu poza Matomo (#542, #543, #606)
channel: pm-local
requested_by: owner
status: wdrozone (0f89e12, wydanie T-20261228-120)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-7678sj
base: main (9aa6820)
sha: a5cdde0 (kod)
---

# T-20261228-090 — Formularz: wynik wysyłki i opis procesu

Zlecenie: właściciel 28.12.2026, „Tak” na przygotowanie PR z trzema poprawkami, bez zmian wyglądu i treści.
Scala właściciel, wydanie za osobną zgodą.

## Zmiana (`public/assets/js/kontakt.js`)
- #542: gdy ochrona przed spamem zawiedzie już po wysłaniu, „Dziękujemy” z linkiem do terminu (albo komunikat błędu)
  zostaje. Ostrzeżenie o ochronie wraca, gdy klient zacznie pisać następne zapytanie.
- #543: `temat`, `wielkosc` i `proces` znikają z adresu po wypełnieniu pól, zanim Matomo go odczyta. Kampania (`utm_*`,
  `fbclid`), inne parametry i kotwica zostają. Działanie odnośnika agenta (D-081) bez zmian.
- #606: po nieudanej wysyłce fokus przechodzi na komunikat, więc telefon go pokazuje. Przy błędnym polu fokus zostaje
  na polu.
- Bez zmian: teksty, układ, treść zapytania, bramka, zgody.

## Poza zakresem
- Pierwsze żądanie strony ma pełny adres, więc trafia on do logów serwera i do `Referer` własnych zasobów strony.
  Logi to osobna zmiana nginx (#543 razem z #526), za osobną zgodą.
- #626 pkt 10 (komunikat z chwili przed wysłaniem) zostaje w swoim zgłoszeniu.

## Kontrole (Linux, Node 26.15.1)
- `js-kontakt.test.cjs`: 3 nowe testy i rozszerzony test odpowiedzi bramki czerwone na starym kodzie, zielone na nowym
  (22 z 22). Test formularza na 390×844 po 429: czerwony na starym kodzie, zielony na nowym.
- Próba na zbudowanej stronie z prawdziwym `matomo.js` i atrapami: Matomo dostaje adres z `utm_source`, bez `proces`.
- Build, check:dist 6/6, typecheck, lint, test formularza 26 grup, test:tools 572 z 572, test dymny 687 z 689
  (0 błędów, 2 pominięte).

## Wycofanie
Revert PR i ponowne wydanie. Bez zmian danych.
