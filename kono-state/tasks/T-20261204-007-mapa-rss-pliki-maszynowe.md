---
id: T-20261204-007
title: Blog /wiedza/ — mapa strony, RSS, llms* i pliki dla agentów
channel: pm-local
requested_by: owner
status: zmergowane (25a1266)
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-c27jp1
base: main (a8207ad, scalone przez merge)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/140
sha: e30543f (poprawki po przeglądzie), 446959e (kod)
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
  pole `wiedza` w `offerings.json` (data wpisu w polu `dataPublikacji`), umiejętność „wiedza” w karcie agenta, RSS w manifeście MCP i OpenAPI, ścieżka
  `/wiedza/{strona}.html.md`; kontrola cytatów tylko na `<main>`. Bez wpisów pliki bez zmian.
- Przegląd @ e67f4f0: CHANGES (pole `opublikowano` i „Kanał RSS 2.0.” jako liczby bez rejestru w check-tresc).
  Poprawka e30543f: `dataPublikacji`, „Kanał RSS.”, test `agentic-wiedza` przepuszcza pliki z wpisami przez `sprawdzJsonTresc`
  (sprawdzone, że wykrywa „2.0”).
- Testy (Linux, kontener, 05.12.2026, po e30543f na main a8207ad): build produkcyjny → `dist/` bajtowo identyczny z `main`
  (`diff -r`, w tym `index.html`); `test:tools` 282/282; `check:dist` 6/6 OK; próba z opublikowanymi szkicami: `check-tresc` kod 0. Smoke nie uruchamiany: `dist/` identyczny z `main`, więc wynik się nie zmienia.
  Próba z 3 szkicami przestawionymi na `szkic: false` (kopia robocza, bez commita): mapa 21 adresów, RSS 3 wpisy,
  `offerings.json` 3 wpisy, OpenAPI z `/wiedza/rss.xml`.

## Zależności poza zakresem (do integratora)

1. `tools/validate-dist.cjs`: dopuścić pliki `wiedza.html`, `wiedza/**` (strony, lustra `.md`, `rss.xml`) i w kontroli
   `linksMatchSitemap` pominąć adresy `.xml` (`/\.(txt|md|json|xml)$/`) — inaczej pierwszy opublikowany wpis zatrzyma `check:dist`.
2. `src/layouts/WiedzaLayout.astro`: `<link rel="alternate" type="application/rss+xml" title="Wiedza | REVAGY" href="/wiedza/rss.xml">`
   na listingu, hubach i wpisach oraz `<link rel="alternate" type="text/markdown" href="/<plik>.md">` (lustra już powstają).
3. `tools/dom-contract.json` / kontrakt: wpisy dla nowych `<link>` po zmianie layoutu.
