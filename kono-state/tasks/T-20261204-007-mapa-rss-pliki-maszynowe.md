---
id: T-20261204-007
title: Blog /wiedza/ — mapa strony, RSS, llms* i pliki dla agentów
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-c27jp1
base: main (ae7b2b1) + szkielet bloga 65985fa (PR #136, scalony do claude/project-thread-yl0mk0, jeszcze nie na main)
pr: —
sha: —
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

(uzupełniane na końcu pracy)
