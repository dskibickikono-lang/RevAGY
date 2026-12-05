---
id: T-20261204-005
title: Szkielet bloga /wiedza/ — fundament (PR 1a) i szablony (PR 1b)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-yl0mk0
base: main (d02fa4a)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/134 (PR 1a)
sha: 8a19006 (PR 1a)
---

# T-20261204-005 — Szkielet bloga /wiedza/

Zlecenie właściciela z 05.12.2026 („Budujemy”, odpowiedzi P-1…P-12 w `kono-state/notes/2026-12-blog-plan-budowy.md`, sekcja 12).
Etap 1 planu 004: PR 1a (przygotowanie, bez zmiany wyglądu), potem PR 1b (kolekcja i szablony).
Gałąź: wątek może pushować tylko na `claude/project-thread-yl0mk0` (nie `agent/blog-005-*`).

## PR 1a — adresy od / (#110) i liczby stron z podstrony.json (#119)

- `BaseLayout.astro`: `base = isHome ? '' : '/'` — kontakt, polityka, 404 z adresami od `/`; strona główna bez zmian.
- `PodstronaLayout.astro`, `MiejsceNaFilm`, `ScenaPodstrony`, `Clarity`: zasoby, favicony, kroje, lustro `.md` od `/`.
- 16 stron (bez `index.astro`): odnośniki w treści i w `odnosnik` FAQ od `/` (`Pytania` przyjmuje `/…` i `/katalog/…`;
  względny zapis zostaje tylko dla strony głównej).
- `src/config/podstrony.mjs`: wzorzec `PLIK` z podkatalogami (`wiedza/finanse.html`).
- `src/config/nawigacja.mjs`: `okruszkiStrony(nazwa, adres, posrednie)` — poziomy pośrednie dla stron bloga (P-2), `Okruszki.astro` z właściwością `posrednie`.
- `tools/validate-dist.cjs`: nowa kontrola — każdy `href`/`src`/`poster`/`srcset` na stronach poza główną zaczyna się od `/`, `#` albo schematu
  (wszystkie pliki `.html` w `dist/`, także w podkatalogach). Oczekiwane skrypty i lustro `.md` od `/`.
- `tools/podstrony.json` (skrypty od `/`), `tools/dom-contract.json` (odtworzony `update-contract.cjs`, bez `--snapshot`), `tools/lib/tresc.cjs` (film od `/`).
- #119: `tools/tests/nawigacja.test.cjs` liczy oczekiwane strony z `tools/podstrony.json` (rekurencyjnie po `dist/`), bez liczb 17/15.
  Poza zakresem (pliki innego wątku): `smoke-test.cjs:1347` (nazwa kontroli z „13 adresów”), serwer TLS i parser argumentów.
- Zależność: `tools/smoke-test.cjs:1153` sprawdza `script[src^="assets/js/clarity.js"]`; poprawkę `src*=` robi wątek #96/#104.
  Kolejność merge: najpierw PR #96/#104, potem PR 1a.

## Testy PR 1a (Linux, kontener chmurowy, 05.12.2026)

- `npm run build` (klucz Turnstile z migawki): 17 stron. `dist/index.html` bajtowo identyczny z `main` (`cmp`).
- `npm run check:dist`: OK, 6/6 kroków; `npm run test:tools`: 257/257.
- `test:smoke` (Chromium z kontenera): 598/598 — na lokalnej kopii z selektorem `src*=` (bez commitu tej zmiany).
- `test:form`: OK (15 grup); `test:deploy`: 16/16.

## PR 1b — kolekcja i szablony

(w toku)
