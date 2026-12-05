---
id: T-20261205-001
title: Blog /wiedza/ — walidator wydania i odnośniki RSS/Markdown (zgłoszenia z PR #140, karta 007)
channel: pm-local
requested_by: owner
status: zmergowane (2a29f13)
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-007-integracja-1796482434
base: main (25a1266)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/143
sha: f22cf16
---

# T-20261205-001 — walidator wydania i odnośniki alternatywne bloga

Integrator bloga (wątek A, pliki wspólne wg planu 004, sekcja 2) wprowadza zależności zgłoszone w PR #140
(karta T-20261204-007), zanim wyjdzie pierwszy opublikowany wpis.

## Zakres

- `tools/validate-dist.cjs`: pliki bloga (`wiedza.html`, `wiedza/<slug>.html`, ich lustra `.md`, `wiedza/rss.xml`)
  dopuszczone wzorcem, bez wpisów w `dom-contract.json`; sprawdza je nowa funkcja `sprawdzBlog`: skrypty z `?v=`,
  odnośniki lokalne, link do kanału RSS na każdej stronie bloga (gdy kanał jest) i brak linku, gdy go nie ma,
  lustro `.md` i link do niego tylko dla stron bez noindex (reguły `sprawdzLustro` jak dla podstron),
  kanał RSS 2.0 z deklaracją XML i wpisami wskazującymi strony bloga z mapy. `linksMatchSitemap` pomija `.xml`
  i sprawdza, że podlinkowany `.xml` istnieje.
- `src/layouts/WiedzaLayout.astro`: `<link rel="alternate" type="application/rss+xml" href="/wiedza/rss.xml">`
  na wszystkich stronach bloga, gdy jest ≥1 opublikowany wpis (wtedy powstaje kanał), oraz
  `<link rel="alternate" type="text/markdown">` do lustra na stronach bez noindex.
- Kontrakt DOM: bez zmian, bo strony bloga nie są w `dom-contract.json` (sprawdza je `sprawdzBlog`).
- Test `tools/tests/validate-dist-blog.test.cjs` (8 przypadków na katalogu tymczasowym).
- Karta T-20261204-007 → zmergowane (25a1266).

## Testy (Linux, kontener chmurowy, 05.12.2026)

- Build produkcyjny: `dist/` bajtowo identyczny z main 25a1266 (`diff -r`), bo wszystkie wpisy są szkicami.
- `npm run check:dist` 6/6 (290 testów, 0 błędów, 0 pominiętych).
- Próba z 3 szkicami ustawionymi na `szkic: false` (bez commita): `validate-dist` OK (116 plików), `check-tresc` OK;
  przed zmianą ta sama próba dawała 14 błędów („Nadmiarowy plik” × 13 i RSS w `llms.txt`).
