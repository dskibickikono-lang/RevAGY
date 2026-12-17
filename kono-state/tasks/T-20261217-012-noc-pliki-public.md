---
id: T-20261217-012
title: Plik .html z public/ (weryfikacja Google) nie zatrzymuje builda ani kontroli (reszta #114)
channel: pm-local
requested_by: owner
status: zmergowane (3b99b22)
created: 2026-12-17
updated: 2026-12-17
branch: agent/noc-sitemap-public
base: main (e7edf13)
issue: "#114"
---

# T-20261217-012 — reszta #114

Zlecenie właściciela 16.12.2026 23:38 UTC (noc 16/17.12, „ogarnij issues”). Karta zbiorcza nocy: T-20261217-010.

## Problem

Plik weryfikacyjny Google Search Console (`public/google….html`, bez `<link rel="canonical">`) zatrzymywał build
(`integrations/sitemap.mjs`: „nie ma noindex ani adresu kanonicznego”), a po obejściu builda także `validate-dist`
(mapa witryny) i `check-tresc` („strona bez kontroli treści”).

## Zmiana

- `integrations/sitemap.mjs`: `zPublic()` — plik `.html` identyczny z plikiem w `public/` pomijany w mapie.
- `tools/validate-dist.cjs`: `checkSitemap` pomija pliki z `public/` (ich zgodność z repozytorium sprawdza istniejąca
  kontrola plików publicznych).
- `tools/check-tresc.cjs`: plik z `public/` nie wymaga profilu kontroli treści.
- `tools/tests/sitemap-wiedza.test.cjs`: test pominięcia i testu odwrotnego (bez kopii w `public/` dalej błąd).

## Co z #114 było już zrobione wcześniej

Tolerancyjny odczyt bloku JSON-LD (`id`, `nonce`), `jestDataKalendarzowa` w `agentic-web.mjs` i `sitemap.mjs`,
lista skryptów podstron poza `tools/podstrony.json`, wspólne `atrybuty`/`dekoduj` z `llms-txt.mjs`.
Decyzja nocna (techniczna): odczyt `tools/podstrony.json` i `tools/mcp-revagy/definicje.mjs` przez integracje zostaje —
to dane, nie narzędzia; przeniesienie nie daje korzyści.

## Testy (Linux, kontener, 17.12.2026)

- Próba z `public/google0123abcd.html`: build OK, `check:dist` 4/4 (przed zmianą: build błąd).
- Bez pliku: `dist/` identyczny z main. `test:tools` 349/354 (5 pominiętych js-* bez headless shell), `check:dist` 4/4.
- ESLint: 4 błędy w zmienionych plikach istniały przed zmianą (te same na main), nowych brak.

## Wynik

PR [#292](https://github.com/dskibickikono-lang/RevAGY/pull/292), scalony nocą 17.12 po niezależnym przeglądzie (subagent) i zielonym CI na tym samym SHA; zmergowane (3b99b22).
