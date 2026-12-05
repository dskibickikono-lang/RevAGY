---
id: T-20261205-002
title: Blog /wiedza/ — podpięcie wiedza.css i komponentów karty 010 w szablonach (integrator)
channel: pm-local
requested_by: owner
status: zmergowane (079b4ef)
created: 2026-12-05
updated: 2026-12-05
branch: claude/blog-010-integracja-1796484156
base: main (1c8415b)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/146
sha: c3427e2
---

# T-20261205-002 — podpięcie stylów i komponentów bloga

Karta 010 (PR #142, wątek C) dała `public/assets/css/wiedza.css` i `src/components/wiedza/**`; pliki wspólne
(layout i szablon wpisu) zmienia integrator (plan 004, sekcja 2).

## Zakres

- Łatka wątku C `/mnt/project-files/blog-009/lacze-integracji-010.patch` (przeczytana i zastosowana bez zmian):
  `WiedzaLayout.astro` ładuje `assets/css/wiedza.css` po `podstrony.css`; `[strona].astro` używa `RamkaWSkrocie`
  zamiast własnego `aside.w-skrocie` i owija treść w `TrescWpisu` (#123).
- Uwaga Reviewera z PR 142: wyróżniona karta na listingu dostaje linię metadanych (Zespół REVAGY, czas czytania,
  aktualizacja) i etykietę „<klaster> · tekst filarowy” dla tekstu filarowego (makieta-wiedza.html). Karta filaru
  w hubie dostaje tę samą linię metadanych (makieta-hub-finanse.html).

## Testy (Linux, kontener chmurowy, 05.12.2026)

- Build produkcyjny: `dist/` bajtowo identyczny z main 1c8415b (`diff -r`), `dist/index.html` = migawka.
- `npm run check:dist` 6/6 (298 testów, 0 błędów, 0 pominiętych).
- Podgląd szkiców (REVAGY_SZKICE=1): zrzuty listingu, wpisu filarowego i hubu w 320×800, 390×844, 844×390,
  1280×900 (bez przewijania poziomego), zgodne z makietami i zrzutami z `kono-state/notes/2026-12-blog-makiety/zrzuty/`.
  Zrzuty: /mnt/project-files/blog-010-integracja/.
