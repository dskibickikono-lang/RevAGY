---
id: T-20261230-670
title: Wyniki u góry strony wdrożeń prowadzą do opisów (#670)
channel: pm-local
requested_by: owner
status: wdrozone (PR #676, wydanie b3e812c, T-20261230-050)
created: 2026-12-30
updated: 2026-12-30
branch: agent/670-wyniki-odnosniki
base: main (ab3ec7b)
---

# T-20261230-670 — Wyniki u góry strony wdrożeń prowadzą do opisów

Zlecenie: właściciel 30.12.2026 w rozmowie projektu, po liście z #670 oznaczonym „wymaga zgody”: „robisz wszystko, do każdego
spawn sesji, tutaj zrzuty”. Scalenie i wydanie robi właściciel.

## Cel
Klient zainteresowany konkretnym wynikiem otwiera jego opis jednym kliknięciem, bez szukania na liście.

## Zmiana
- `/wdrozenia.html`, cztery wyniki w pierwszym ekranie: liczba i podpis to jeden odnośnik. Teksty i liczby bez zmian.
  - „ok. 12 h” → `/wdrozenia/umowy-bez-przepisywania.html`
  - „0 h” → `/wdrozenia/raport-zarzadu-z-kilku-zrodel.html`
  - „30 dni” → `/wdrozenia/alert-o-koncu-zezwolenia.html`
  - „ok. 5 min” → `/wdrozenia/kontakt-z-kandydatem.html`
- `podstrony.css`: podkreślony podpis, cel dotyku co najmniej 48 px, biały obrys fokusu 2 px.
- `tools/tests/wyniki-odnosniki.test.cjs`: odnośnik musi prowadzić do wdrożenia z tą samą liczbą i podpisem w `dowody.mjs`.

## Testy lokalne (Linux, Node 26.15.1)
Build, check:dist 6/6, typecheck 0 błędów, lint czysty, test:tools 494 z 503, 0 błędów, 9 pominiętych (brak wersji przeglądarki
w kontenerze; przebieg w CI), test dymny 690 z 692, 0 błędów, 2 pominięte. Kliknięcie liczby i podpisu, Wstecz, Tab i Enter
sprawdzone przy 320, 390, 1280 i 1440 px; wysokość pierwszego ekranu bez zmian, bez przewijania w bok.

## Na później (poza zakresem, bez zmiany w kodzie)
`public/assets/css/podstrony.css`: selektor `.dowod-scena + .dowod-ujawnienie` jest rozcięty wklejonym komentarzem i regułą
`.jak-mierzone .autor`. Przez to `.dowod-ujawnienie { max-width: none; }` działa na każdej podstronie, a nie tylko pod sceną
dowodu, i nadpisuje wcześniejsze 880 px. Naprawa zmieni szerokość zdania ujawnienia, więc wymaga zrzutów przed i po.

## Wycofanie
Revert PR-a. Bez zmian konfiguracji i danych.
