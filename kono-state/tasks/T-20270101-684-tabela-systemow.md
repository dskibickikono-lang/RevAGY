---
id: T-20270101-684
title: Tabela połączonych systemów na telefonie pokazuje, że ma trzecią kolumnę (#684)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2027-01-01
updated: 2027-01-01
branch: skibiai/project-thread-s5awkk
base: main (0ee4540)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/685
sha: 17f629a (kod)
---

# T-20270101-684 — Wskazówka o przewijaniu tabeli

Zlecenie: właściciel 01.01.2027, naprawa #684 według planu z tego zgłoszenia. Scala właściciel, wydanie za osobną zgodą.

## Zmiana
- `src/pages/wdrozenia/[slug].astro`: przed tabelą w sekcji „Co połączyliśmy” zdanie „Przewiń tabelę w bok, aby zobaczyć
  wszystkie kolumny.”, tylko w opisach z tabelą (4 strony) i poza lustrem Markdown.
- `public/assets/css/podstrony.css`: zdanie widać tylko, gdy sekcja jest węższa niż 562 px.
- `tools/tests/tabela-wdrozenia.test.cjs`: nowy test.

Różnica względem planu: odstęp zapisany jako `margin-top: 8px` zamiast `margin-block-start: .5rem`, bo kontrola stylów
podstron dopuszcza tylko wartości ze `styles.css`. Wygląd ten sam.

## Kontrole (Linux, Node 26.15.1)
- Nowy test czerwony na starym kodzie, zielony na nowym.
- 320 i 390 px: wskazówka widoczna, 8 px nad tabelą, po przesunięciu widać całą trzecią kolumnę, strona nie wychodzi poza okno.
  768 i 1440 px: wskazówka ukryta, tabela mieści się cała. Opis bez tabeli: bez wskazówki.
- Klawiatura 320 i 390 px: Tab wchodzi na tabelę z obrysem, strzałka w prawo przesuwa, kolejny Tab wychodzi dalej.
- check:dist 6/6, typy i lint bez błędów. test:tools: 494 zielone, 9 pominiętych, 2 błędy kontroli stylów z powodu `.5rem`;
  po poprawce na 8px ten plik testów zielony. Test przeglądarkowy i Lighthouse: w CI.

## Wycofanie
Revert PR. Bez zmian danych i serwera.
