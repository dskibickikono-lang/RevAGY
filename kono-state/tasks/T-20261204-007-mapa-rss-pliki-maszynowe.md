---
id: T-20261204-007
title: Blog /wiedza/ — mapa strony, RSS, llms* i pliki dla agentów
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-c27jp1
base: main (ae7b2b1) + szkielet bloga 65985fa (PR #136, scalony do claude/project-thread-yl0mk0, jeszcze nie na main)
pr: —
sha: 446959e
---

# T-20261204-007 — mapa strony, RSS, llms* i pliki dla agentów

Zlecenie właściciela z 05.12.2026 („Budujemy”), etap 2 planu 004, wątek B. Zakres z planu 002, sekcja 8, i planu 004,
sekcje 4 i 7 (#108). Pliki na wyłączność: `integrations/sitemap.mjs`, `integrations/llms-txt.mjs`,
`integrations/agentic-web.mjs`, `src/pages/wiedza/rss.xml.*`, `tools/tests/{sitemap,llms*,agentic*,rss}*.test.cjs`.

## Zakres

- `sitemap.xml`: listing, huby indeksowane, wpisy; `lastmod` = `dateModified`; szkic i `noindex` poza mapą.
- `/wiedza/rss.xml` (RSS 2.0): 20 najnowszych wpisów, `pubDate` z `datePublished`.
- `llms.txt`: sekcja „Wiedza” z listingiem i wpisami; `llms-full.txt` i lustra `.md` z treści `<main>`.
- `agentic-web.mjs`: lista wpisów z kolekcji (przez zbudowane strony), bez ręcznej kopii treści (#108); kontrola cytatów na `<main>`.

## Wynik

- `integrations/sitemap.mjs`: blog na końcu mapy (listing, huby w kolejności klastrów, strona o redakcji, wpisy),
  `BlogPosting` w typach strony; `zbudujRss()` i `dataRss()` (RSS 2.0, 20 najnowszych, północ czasu polskiego z +0100/+0200).
- `src/pages/wiedza/[rss].xml.ts`: `/wiedza/rss.xml` z kolekcji, tylko opublikowane wpisy (szkic nigdy). Trasa z parametrem
  jak listing `[wiedza].astro`, bo zwykły `rss.xml.ts` tworzyłby plik także przy samych szkicach.
- `integrations/llms-txt.mjs`: sekcja „Wiedza” w `llms.txt` (z wierszem RSS), lustra `.md` stron z `/wiedza/`.
- `integrations/agentic-web.mjs` (#108): lista wpisów z JSON-LD zbudowanych stron (tytuł, opis, adres, klaster, daty, lustro),
  pole `wiedza` w `offerings.json`, umiejętność „wiedza” w karcie agenta, RSS w manifeście MCP i OpenAPI, ścieżka
  `/wiedza/{strona}.html.md`; kontrola cytatów tylko na `<main>`. Bez wpisów pliki bez zmian.
- Testy (Linux, kontener, 05.12.2026): build produkcyjny → `dist/` bajtowo identyczny z `main` (`diff -r`, w tym `index.html`);
  `test:tools` 281/281; `check:dist` 6/6 OK. Smoke nie uruchamiany: `dist/` identyczny z `main`, więc wynik się nie zmienia.
  Próba z 3 szkicami przestawionymi na `szkic: false` (kopia robocza, bez commita): mapa 21 adresów, RSS 3 wpisy,
  `offerings.json` 3 wpisy, OpenAPI z `/wiedza/rss.xml`.

## Zależności poza zakresem (do integratora)

1. `tools/validate-dist.cjs`: dopuścić pliki `wiedza.html`, `wiedza/**` (strony, lustra `.md`, `rss.xml`) i w kontroli
   `linksMatchSitemap` pominąć adresy `.xml` (`/\.(txt|md|json|xml)$/`) — inaczej pierwszy opublikowany wpis zatrzyma `check:dist`.
2. `src/layouts/WiedzaLayout.astro`: `<link rel="alternate" type="application/rss+xml" title="Wiedza | REVAGY" href="/wiedza/rss.xml">`
   na listingu, hubach i wpisach oraz `<link rel="alternate" type="text/markdown" href="/<plik>.md">` (lustra już powstają).
3. `tools/dom-contract.json` / kontrakt: wpisy dla nowych `<link>` po zmianie layoutu.
4. Szkielet bloga (PR #136) jest na gałęzi `claude/project-thread-yl0mk0`, nie na `main`; ten PR zawiera go przez merge 65985fa.
