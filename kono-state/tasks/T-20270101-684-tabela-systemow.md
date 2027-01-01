---
id: T-20270101-684
title: Tabela połączonych systemów na telefonie pokazuje, że ma trzecią kolumnę (#684)
channel: pm-local
requested_by: owner
status: wdrozone (PR #685, wydanie 913b0fb, T-20270101-690)
created: 2027-01-01
updated: 2027-01-01
branch: skibiai/project-thread-s5awkk
base: main (0ee4540)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/685
sha: c694751 (kod)
---

# T-20270101-684 — Tabela bez przewijania na telefonie

Zlecenie: właściciel 01.01.2027, naprawa #684. Pierwszą wersję (wskazówka „Przewiń tabelę w bok…” według planu z #684)
właściciel odrzucił tego samego dnia: „Trzeba znaleźć inne rozwiązanie”. Wskazówka usunięta.
Scala właściciel po obejrzeniu zrzutów, wydanie za osobną zgodą.

## Zmiana
- `src/pages/wdrozenia/[slug].astro`: nazwa systemu jest nagłówkiem wiersza, pola mają podpisy, role ARIA tabeli wprost.
- `public/assets/css/podstrony.css` (`.doc-table-pola`): do 640 px każdy system to blok z nazwą na beżowym pasku
  i polami „Droga łączenia” i „Kierunek danych”. Szerzej zwykła tabela jak dotąd.
- `tools/tests/tabela-wdrozenia.test.cjs`: podpis pola równy nagłówkowi kolumny, role zachowane.

Układ zgodny z zaleceniem z `kono-state/notes/audyt-design/komponenty.md` (karta 17: „wiersz po wierszu” na telefonie).
Koszt: na telefonie sekcja jest dłuższa. Takie same tabele w rozwijanych „Szczegółach technicznych” (`OpisWdrozenia`) bez zmian.

## Kontrole (Linux, Node 26.15.1)
- 4 opisy z tabelą przy 320, 390, 640, 641, 768 i 1440 px: bez przewijania w bok, bez uciętego tekstu.
- Drzewo dostępności w Chromium przy 390 px: tabela, nagłówki kolumn i wierszy, komórki; podpisy nie są czytane podwójnie.
- check:dist 6/6, typy i lint bez błędów, test:tools 496 zielonych, 0 błędów, 9 pominiętych; po ostatniej poprawce odstępów
  powtórzone check:dist i testy stylów oraz tabeli. Lustra Markdown bez zmian. Test przeglądarkowy i Lighthouse: w CI.

## Wycofanie
Revert PR. Bez zmian danych i serwera.
