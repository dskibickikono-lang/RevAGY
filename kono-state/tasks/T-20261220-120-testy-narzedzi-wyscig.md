---
id: T-20261220-120
title: Niestabilne testy narzędzi — obcięte wyjście i równoległe buildy Astro
channel: pm-local
requested_by: owner
status: zmergowane (PR #429 2e85cb8)
created: 2026-12-20
updated: 2026-12-26
branch: agent/testy-narzedzi-wyscig
base: main
---

# T-20261220-120 — niestabilne `npm run test:tools`

Zlecenie: koordynator po czerwonym CI w PR 427 (20.12.2026); plan zatwierdzony przez właściciela na karcie
decyzji 20.12.2026 21:17 lokalnie: „Tak, A i B oraz C”. Zakres: `tools/tests/`, 8 skryptów `tools/*.cjs` (C).

## Diagnoza

1. Testy uruchamiały `validate-dist` przez potok, a skrypt kończył się `process.exit(1)` przed opróżnieniem
   stderr. Pomiar (40 uruchomień pod obciążeniem CPU): obcięte wyjście w 15/40 przez potok, 0/40 przez plik.
   Skutek: losowo padały testy szukające komunikatu z końca listy (podstrona.test.cjs:125, film.test.cjs:76).
2. Dwa pliki testów (szkielet-bloga, wiedza-schema) budowały Astro równolegle z katalogu repo i dzieliły
   `.astro/` oraz `node_modules/.astro` → losowy błąd builda „Cannot read properties of undefined (reading 'setInternals')”.

## Zmiany

- A: `uruchom()` w `tools/tests/pomoc.cjs` zbiera stdout/stderr do plików.
- B: `zbudujZeSzkicami()` + `podBlokada()` w pomoc.cjs (blokada katalogiem w os.tmpdir, przejęcie blokady
  martwego procesu); oba testy buildu korzystają z niej, buildy idą po kolei. Wspólny jeden build dla obu
  plików nie wszedł (brak bezpiecznego sprzątania i ryzyko starego builda), więc czas testów bez zmian.
- C: `validate-dist`, `update-contract`, wczesne wyjścia `render-kadr`: `process.exitCode` + return;
  `indexnow-ping`, `media-plan`, `render-images`, `render-kadr`, `render-videos`, `smoke-test`:
  `zakoncz(kod)` = exit dopiero po opróżnieniu stdout i stderr. Bez zmian logiki.

## Wynik

- Linux (kontener, Node 22): `npm run test:tools` 6 przebiegów (3 zwykłe, 3 pod obciążeniem 4 rdzeni) 372/372,
  44 pominięte lokalnie bez dist/; ESLint zmienionych plików czysty; próba obcięcia po C: 0/40 przez potok.
- Poza zakresem (to samo ryzyko, nie ruszane): `process.exit(main())` w check-all, check-tresc,
  check-podstrony-css, check-produkcja, test-wydanie; `smoke-test` wyjście 2 przy złych `--sekcje`.
