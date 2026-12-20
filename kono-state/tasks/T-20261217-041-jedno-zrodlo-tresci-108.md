---
id: T-20261217-041
title: Jedno źródło treści oferty dla stron i plików agentów (#108)
channel: pm-local
requested_by: owner
status: zmergowane (PR #307, 65d6b06; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/jedno-zrodlo-tresci-108
base: main (42a1b3b)
issue: "#108"
---

# T-20261217-041

Zlecenie właściciela 17.12.2026 (głosowo, „Dokładnie tak”): refaktor #108 bez zmiany wyniku builda. Wyjątkowo dla
tego PR scala wątek po niezależnym przeglądzie, zielonym „Typy i lint” na tym samym SHA i symulacji merge z main.
Bez wdrożenia. Zakres rozszerzony przez koordynatora o 6 plików `src/pages/` (warunek: dist bajt w bajt).

## Problem

Zdania oferty (pakiety, kroki współpracy, zasady, drogi łączenia, pilot, segment, kalkulator) stały w trzech
miejscach: `integrations/agentic-web.mjs` (ok. 170 wierszy stałych) i ręcznie w stronach `.astro`
(lista pakietu Start w `index.astro`, `dla-firm.astro` i integracji). Druga połowa #108 (kontrola cytatów
tylko w `<main>`) była już na main.

## Zmiana

- Nowy `src/data/tresc-oferty.mjs`: stałe przeniesione bez zmiany treści; `KALKULATOR_STRONY` (teksty i suwaki),
  pola tylko dla /dla-firm (`dodatkiDlaFirm`, `odnosnikiDlaFirm`), pomocnicze `warunek()`, `pakiet()`, `wdrozenieDlaFirm()`.
- Strony renderują te bloki z danych: `index` (pakiety, zasady, etykiety i suwaki kalkulatora, FAQ konsultacji),
  `dla-firm` (h1 segmentu, 4 kroki, pakiety, tor produkcji), `integracja-systemow` (zdanie i tabela dróg),
  `sprzedaz` (FAQ dróg), `kadry-i-place` (segment, FAQ ceny), `produkcja-i-logistyka` (opis, tabela, „nie obejmuje”, FAQ).
  Wiersze tabel i kroki wypisane po indeksie, żeby zostały znaki nowej linii (bajtowa zgodność).
  Przyciski udziału 40/60/80% zostają w HTML (`map()` sklejał je bez odstępów); test pilnuje zgodności z danymi.
- `agentic-web.mjs` importuje dane (eksport bez zmian), sam składa tylko wzór i stałe kalkulatora.
- Testy `tools/tests/agentic-web.test.cjs`: kontrole „zdanie w src/pages” zamienione na (a) brak kopii zdań
  w integracji i dosłownie w stronach, (b) test na gotowym `dist/` (znaczniki list, tabel, suwaków; w CI wymagany).

## Weryfikacja (kontener, Linux)

- `diff -r` dist main 42a1b3b vs gałąź: 0 różnic (216 plików: HTML, llms, JSON-LD, pliki agentów); build deterministyczny.
- `zrzuty-glownej.cjs --baza`: 0 różnych pikseli w 320, 390, 844x390, 1280.
- `check:dist` z bazą: 4/4 OK. `test:tools`: 368, wszystkie zielone (5 testów przeglądarkowych przez systemowy Chromium).
- `astro check` 0 błędów, ESLint 0. Testy mutacyjne: usunięcie punktu z dist i ręczna kopia zdania w stronie są wykrywane.

## Wynik

- PR: https://github.com/dskibickikono-lang/RevAGY/pull/307 (przegląd subagenta: APPROVE; CI zielone na d04202b; merge z main 5a60510: dist bajt w bajt = main)
- Numer karty zmieniony z T-20261217-040 na -041: ten sam numer dostała równolegle karta #95 (PR 305).
