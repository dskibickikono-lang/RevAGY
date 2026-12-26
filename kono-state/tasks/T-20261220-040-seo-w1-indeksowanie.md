---
id: T-20261220-040
title: SEO W1 krok 1 — indeksowanie nowych wpisów (linki zwrotne, IndexNow po wydaniu)
channel: pm-local
requested_by: owner
status: zmergowane (PR #404 a566db2)
created: 2026-12-20
updated: 2026-12-26
branch: agent/seo-w1-indeksowanie
base: main
---

# T-20261220-040 — indeksowanie nowych wpisów

Decyzja właściciela 20.12.2026 (plan SEO W1 oparty na analityce, dane GSC + Matomo + logi): start od kroku 1,
czyli indeksowania nowych wpisów. Dowód z GSC 20.12: wpis z 19.12 (`/wiedza/przydzielanie-leadow-handlowcom.html`)
nieznany Google; mapa (51 adresów) wysłana 13.12, pobrana 18.12; dziś mapa ma 56 adresów.

## Zakres

- Linki zwrotne: „Czytaj dalej” wpisu dostaje do 2 najnowszych wpisów, które wskazują go w `powiazane`
  (`src/pages/wiedza/[strona].astro`). Nowy wpis ma linki ze starszych wpisów w dniu publikacji, bez edycji
  starszych plików. Opublikowany wpis nie linkuje do szkicu.
- #342 IndexNow: `tools/indexnow-ping.cjs` ma `--z-produkcji` i `--ostatnie-dni=N`; workflow „Kontrola produkcji”
  (uruchamiany po każdym wydaniu) zgłasza adresy z mapy produkcji z `lastmod` z ostatnich 7 dni. Test w
  `tools/tests/indexnow.test.cjs`. README: procedura po wydaniu.
- Google nie korzysta z IndexNow: prośbę o zindeksowanie nowych wpisów i nowych podstron ofertowych składa
  Grokbot w Search Console w rutynie po wydaniu (decyzja właściciela 20.12.2026).
- #324 (daty `lastmod`): kontrola wariantu B w osobnej karcie T-20261220-060.

## Test (20.12.2026, lokalnie)

- `npm run build`, `npm run check:dist`: OK. W `dist/` nowy wpis `przydzielanie-leadow-handlowcom` ma linki
  z `lead-z-formularza-w-crm`, `oferta-z-danych-crm`, `raport-sprzedazy-z-crm`; `obieg-faktur-kosztowych`
  linkuje do nowego `zamkniecie-miesiaca-bez-recznego-zbierania`.
- `node --test tools/tests/indexnow.test.cjs`: 5/5. `--z-produkcji --ostatnie-dni=7 --dry-run`: 8 z 56 adresów.

## Pomiar

Po 2 tygodniach (ok. 03.01.2027): stan indeksu wpisów opublikowanych po wydaniu (`gsc_inspect_url`), data
pobrania mapy. Wnioski o CTR dopiero po 4–6 tygodniach.
