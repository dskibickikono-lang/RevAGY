---
id: T-20261205-003
title: Blog /wiedza/ — Lighthouse dla listingu, hubów i każdego wpisu w CI
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-lighthouse-1796487411
base: main (079b4ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/147
sha: ea69171 (merge c0b5dfc)
---

# T-20261205-003 — Lighthouse stron bloga

Uwaga z recenzji PR #145 (karta 009): bramka planu 004 „Lighthouse 90/95/100 dla listingu, huba i każdego wpisu”
nie była mierzona w CI, bo `tools/lighthouse.json` zna tylko podstrony.

## Zakres

- `tools/lighthouse.json`: pole `wiedza.progi` = performance 90, accessibility 95, seo 100.
- `tools/lighthouse.cjs`: `stronyBloga(dist)` wykrywa w zbudowanym `dist/` `wiedza.html` i `wiedza/*.html` bez noindex
  (listing, huby od progu 3 wpisów, wpisy, redakcja) i dokłada je do pomiaru z progami z `wiedza`. Bez ręcznej listy:
  nowy wpis jest mierzony od pierwszego builda. Przy samych szkicach lista jest pusta, przebieg jak dotąd.
  Strona bloga wpisana ręcznie w `strony` zachowuje własne progi.
- `.github/workflows/lighthouse.yml`: `timeout-minutes` 15 → 30 (liczby niżej).
- `tools/podstrony.json` bez zmian (blog nie jest podstroną).
- Karty etapu 2 → zmergowane: T-20261204-008 (aba4c78), T-20261204-009 (fda9353), T-20261205-002 (079b4ef), T-20261205-PR137 (56c8d34).

## Testy (Linux, kontener chmurowy, 05.12.2026)

- Od main 079b4ef: `check:dist` 6/6 (312 testów, 1 pominięty); `tools/tests/lighthouse.test.cjs` 20/20 (2 nowe: walidacja pola `wiedza`, wykrywanie stron bloga).
- Próba (bez commita, z PR #146 i 3 szkicami na `szkic: false` + obrazy): Lighthouse 13.6.0, 1 przebieg na stronę:
  `wiedza.html`, `wiedza/jak-powstaja-materialy.html`, 3 wpisy — 100/100/100 (huby z noindex poza pomiarem).
- Czas: job CI na 11 stronach × 3 przebiegi = 7 min 15 s (PR #146), ~12 s na przebieg. Fala 1 (8 wpisów + listing
  + redakcja + 1–2 huby ≈ 12 stron × 3) doda ok. 7 min → ~15 min, stąd limit 30 min.
