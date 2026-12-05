---
id: T-20261204-005
title: Szkielet bloga /wiedza/ — fundament (PR 1a) i szablony (PR 1b)
channel: pm-local
requested_by: owner
status: zmergowane (ae7b2b1, 7e0f227)
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-yl0mk0
base: main (d02fa4a)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/134 (PR 1a), https://github.com/dskibickikono-lang/RevAGY/pull/136 (PR 1b do gałęzi wątku), https://github.com/dskibickikono-lang/RevAGY/pull/138 (PR 1b do main)
sha: ae7b2b1 (PR 1a, merge 05.12), 7e0f227 (PR 1b, merge #138 05.12)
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

- `src/content.config.ts`: kolekcja `wiedza` (glob `src/content/wiedza/*.md`), schemat pól z planu 002, sekcja 5 (+ `temaPrawny`).
- `src/lib/wiedza/klastry.mjs`: 7 klastrów (P-1 = A: „Automatyzacja procesów” → `/dla-firm.html`), wstępy i opisy hubów.
- `src/lib/wiedza/kolekcja.mjs`: reguły między wpisami (slug, zarezerwowane adresy, daty, usługa klastra, `powiazane`,
  jeden filar na klaster, temat prawny → źródła, `<title>` ≤ 60), tryb szkiców, czas czytania, noindex hubu < 3 wpisów.
- `src/lib/wiedza/graf.mjs`: WebPage/CollectionPage/AboutPage + BreadcrumbList + FAQPage z jednego modułu (#109); BlogPosting = karta 006.
- `src/layouts/WiedzaLayout.astro`, `src/pages/[wiedza].astro` (listing), `src/pages/wiedza/[strona].astro` (hub, wpis, strona o redakcji),
  `src/lib/wiedza/KartaWpisu.astro`. Znaczniki i klasy z makiet; style (`wiedza.css`) dokłada karta 010.
- Szkic niewidoczny w produkcji: strony bloga powstają tylko przy ≥ 1 widocznym wpisie. 3 szkice techniczne w `src/content/wiedza/`
  → produkcyjny `dist/` bez zmian; podgląd: `REVAGY_SZKICE=1 npx astro build --outDir <katalog>` albo `astro dev` (wszystko `noindex`).
- Listing jako trasa `[wiedza].astro` (nie `wiedza.astro`), bo zwykła strona powstawałaby zawsze, także bez wpisów.
- Test `tools/tests/szkielet-bloga.test.cjs`: reguły kolekcji + build ze szkicami do katalogu tymczasowego.

Dla kolejnych kart (poza zakresem 005): tabela z Markdown bez `doc-table`/`role="region"` (#123) i listy bez `ticks` → 010
(wtyczka rehype w `astro.config.mjs` zgłaszana integratorowi); CTA w środku treści (po 1.–2. sekcji) → 010/013; identyfikatory
nagłówków z polskimi znakami (slugger Astro) → 010; aktywna grupa „Wiedza” w nagłówku → 011; lustro `.md`, RSS, mapa → 007;
og:type=article i obraz wpisu → 008; BlogPosting, ItemList → 006. Tekst strony o redakcji do akceptacji właściciela.

## Testy PR 1b (Linux, kontener chmurowy, 05.12.2026)

- `npm run build`: 17 stron, `dist/` zgodny z kontraktem PR 1a (validate-dist OK), `dist/index.html` bajtowo jak `main`.
- Build ze szkicami: 24 strony (listing, 2 huby, 3 wpisy, strona o redakcji), 0 błędów JS, bez poziomego przewijania (1280, 390).
- `npm run check:dist`: 6/6; `npm run test:tools`: 264/264 (w tym `szkielet-bloga.test.cjs` 7/7).
- Smoke: produkcyjny `dist/` HTML identyczny z PR 1a (kontrakt htmlBaseline), więc wynik 598/598 z PR 1a obowiązuje.
