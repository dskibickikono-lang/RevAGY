---
id: T-20261204-006
title: Dane strukturalne i okruszki bloga /wiedza/
channel: pm-local
requested_by: owner
status: zmergowane (60fbbc2)
created: 2026-12-05
updated: 2026-12-05
branch: (gałąź wątku integratora, od main po scaleniu PR #138)
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/141
sha: f286ad9 (zmiany), 1ca7593 (karty)
---

# T-20261204-006 — Dane strukturalne i okruszki bloga

Etap 2 planu 004 (wątek A, integrator). Zakres z planu 002, sekcja 6. Okruszki 2–4-poziomowe (P-2) weszły w kartach 005 (PR 1a, 1b).

## Zmiany

- `src/lib/wiedza/graf.mjs` → `src/lib/wiedza/schema.mjs` (jeden moduł, #109):
  - wpis: WebPage (`datePublished`, `mainEntity`) + **BlogPosting** (`headline` = H1, `articleSection` = klaster, autor i wydawca
    = organizacja `#organizacja` (D-062), `publishingPrinciples` = strona o redakcji (E0-3), `about` → `Service` strony usługi,
    `wordCount`, `image` = og.jpg do czasu karty 008);
  - listing i huby: CollectionPage + **ItemList** (kolejność = karty na stronie);
  - strona o redakcji: AboutPage; FAQPage przy polu `pytania`.
- `WiedzaLayout.astro` (props `artykul`, `lista`), `src/pages/[wiedza].astro`, `src/pages/wiedza/[strona].astro`.
- Test `tools/tests/wiedza-schema.test.cjs`: moduł na danych testowych + build ze szkicami (spójność @id, ItemList = karty,
  headline = H1, `about` = „Dotyczy usługi” i Service na stronie usługi, FAQPage tylko przy widocznych pytaniach).

Migracja 4 poradników `Article` → `BlogPosting` (to samo `@id`) należy do karty 012.

## Testy (Linux, kontener chmurowy, 05.12.2026)

- Od main a8207ad: `npm run build` 17 stron, produkcyjny `dist/` bez zmian (same szkice); `npm run check:dist` 6/6 (268 testów, 0 błędów).
- `wiedza-schema.test.cjs` 4/4, `szkielet-bloga.test.cjs` 7/7.
- Uwaga wątku B (PR 140): `BlogPosting` ma te same `datePublished`/`dateModified` co `WebPage` (jedno źródło dat), `headline` = H1 wpisu.
