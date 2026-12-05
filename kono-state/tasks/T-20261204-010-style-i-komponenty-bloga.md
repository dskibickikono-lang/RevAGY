---
id: T-20261204-010
title: Style i komponenty bloga /wiedza/ według makiet (plan 003)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-afmrej
base: main (ae7b2b1) + merge szkieletu 65985fa (PR #136 scalony do gałęzi 005, nie do main)
pr: —
sha: —
---

# T-20261204-010 — Style i komponenty bloga

Zlecenie: etap 2 planu 004 (wątek C), „Budujemy” właściciela z 05.12.2026. Źródła: plan 003 (sekcje 3–5, makiety),
plan 004 (sekcje 4, 6, 7: #123, #107).

## Zakres na wyłączność

- `public/assets/css/wiedza.css` — style listingu, huba, wpisu i strony o redakcji; tylko tokeny i wartości ze `styles.css`.
- `src/components/wiedza/**` — komponenty treści wpisu.

## Zależności poza zakresem (do integratora, zgłoszone koordynatorowi 05.12.2026)

1. `src/layouts/WiedzaLayout.astro`: ładowanie `wiedza.css` po `podstrony.css`.
2. `src/pages/wiedza/[strona].astro`: użycie `RamkaWSkrocie` i `TrescWpisu`.
3. `src/data/oferta.mjs`: pola ceny audytu i terminu pierwszej automatyzacji (#107).
