---
id: T-20261205-009
title: Krok 1: raport zmian strony głównej zamiast blokady, testy narzędzi w CI raz
channel: pm-local
requested_by: owner
status: zmergowane (131d027)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-1-raport-glownej
base: main (e9ee248)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/159
sha:
---

# T-20261205-009 — Krok 1: raport zmian strony głównej zamiast blokady, testy narzędzi w CI raz

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Zakres (krok 1)

- `tools/compare-home.cjs`: porównanie migawki z bazą tylko raportuje (tabela w podsumowaniu PR), nie zmienia kodu wyjścia (D-068). Bajtowa zgodność builda z migawką zostaje do kroku 4.
- `tools/lib/porownanie.cjs`: usunięte `sprawdzListe`, `dopasuj` (liczniki „razy”); tabela bez kolumny „Wpis listy”.
- `tools/etapy/zmiana-strony-glownej.json` usunięty; wyjątki geometrii w `tools/etapy/geometria-glownej.json` (`sekcje`, pusta lista = pełna kontrola). `tools/lib/dane.cjs` czyta nowy plik.
- `tools/check-all.cjs`: bez kroku testów narzędzi (CI uruchamiał je dwa razy).
- Testy: `compare-home.test.cjs`, `smoke-lib.test.cjs`, `check-all.test.cjs`; `README.md` (procedura zmiany głównej).

## Testy (Linux, kontener, build z kluczem z migawki)

- `npm run test:tools`: 315 testów, 314 OK, 1 pominięty, 0 błędów (main przed zmianą: 320/319/1).
- `REVAGY_BAZA_REF=origin/main npm run check:dist`: 5/5 kroków OK, raport: 0 zmian głównej.
- `npm run test:smoke -- --serve=dist` (z `REVAGY_BAZA_REF=origin/main`): 508 z 509, 0 błędów, 1 pominięty, 4 min 29 s.

## Wycofanie

`git revert` commita merge.
