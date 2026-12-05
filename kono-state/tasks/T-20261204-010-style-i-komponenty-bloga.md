---
id: T-20261204-010
title: Style i komponenty bloga /wiedza/ według makiet (plan 003)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-05
updated: 2026-12-05
branch: claude/project-thread-afmrej
base: main (a8207ad, po PR #138 szkielet i #139 pola oferty)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/142
sha: 8d654ad (HEAD PR), merge 1c8415b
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

## Wynik (05.12.2026)

- `wiedza.css` według `makieta-blog.css`; 5 wartości makiety spoza `styles.css` zamienione na istniejące
  (padding etykiety 5px 12px, odstęp karty wyróżnionej 24px 40px, `margin-top` h2 24px, interlinia 1.65,
  padding ramek `clamp(24px, 3vw, 40px)`). `check-podstrony-css --css=wiedza.css`: OK.
- `RamkaWSkrocie` (#107: `{{oferta.<pole>}}` z `src/data/oferta.mjs`, brak pola = błąd builda),
  `TrescWpisu` + `tresc.mjs` (#123: tabela w `div.doc-table[tabindex=0][role=region]` z `caption`, `scope="col"`, listy `.ticks`).
- Zrzuty 320 / 390 / 844×390 / 1280 (listing, hub, wpis, strona o redakcji): `/mnt/project-files/blog-010-zrzuty/`.

## Testy (Linux, kontener chmurowy, Node 22.23.5)

- Stan PR: build 17 stron, `dist/index.html` identyczny z `main` (`cmp`); `test:tools` 264/264, 0 pominiętych;
  `check:dist` 5/6 — `validate-dist`: „Nadmiarowy plik: assets/css/wiedza.css” (wpis w `tools/dom-contract.json`
  czeka na decyzję właściciela; z wpisem 6/6 lokalnie).
- Z łatką podpięcia i szkicem pełnego wpisu (`REVAGY_SZKICE=1`): axe-core 4 (WCAG 2.x A/AA) 0 naruszeń na 4 stronach
  × 4 szerokościach; bez przewijania w poziomie; bez JS treść widoczna; `prefers-reduced-motion`: 0 animacji w `<main>`;
  tabela z klawiatury (Tab, strzałka przewija 0 → 80 px, widoczny obrys).

- 05.12.2026: wpis `assets/css/wiedza.css` w `tools/dom-contract.json` za zgodą właściciela (karta decyzji), commit 8d654ad;
  `check:dist` 6/6, `test:tools` 290/290. PR #142 zmergowany przez właściciela (1c8415b).
- Podpięcie w `WiedzaLayout.astro` i `[strona].astro` (pliki integratora): łatka `/mnt/project-files/blog-009/lacze-integracji-010.patch`.
