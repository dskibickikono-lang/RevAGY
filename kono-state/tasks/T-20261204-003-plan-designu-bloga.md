---
id: T-20261204-003
title: Plan architektury informacji i designu bloga
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-04
updated: 2026-12-05
branch: claude/project-thread-7ozn64
base: main (f27e012)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/133
sha: 2c4650a (plany, makiety, karty), 4c42103 (odpowiedzi właściciela); merge PR #133: d02fa4a (05.12.2026)
---

# T-20261204-003 — Plan architektury informacji i designu bloga

Zlecenie właściciela z 04.12.2026 (prompt planów bloga, strumień 0 zestawu „rój”). Numer karty z promptu
(seria T-20261204-001…015), nie z kolejnej numeracji T-0NN z `kono-state/tasks/README.md`.
Karty 001 i 005–015 nie istnieją w repo; ich zakres opisują plany 002–004.

## Zakres

- Plik: `kono-state/notes/2026-12-blog-plan-designu.md + kono-state/notes/2026-12-blog-makiety/`.
- Rozstrzyga: architektura informacji, szablony listingu, huba i wpisu, system wizualny na istniejących tokenach, makiety i zrzuty 320/390/844×390/1280, wzór obrazu OG.
- Bez kodu strony. Budowa (karty 005–015) po słowie „buduj” od właściciela.

## Testy (Linux, kontener chmurowy)

- `npm run build` (z `PUBLIC_TURNSTILE_SITEKEY` z `tools/baseline/index.html`): OK, 17 stron.
- `npm run test:tools`: 251/251 pass.
- `npm run check:dist`: OK, 6 kroków; `dist/index.html` identyczny z migawką.
- Makiety (Chromium, Playwright): 0 błędów JS, bez poziomego przewijania na 320, 390, 844×390, 1280 px.
- Plany nie zmieniają plików strony; CI w PR #133.

## Decyzje właściciela (05.12.2026)

Odpowiedzi na P-1…P-12, dwie zgody i „Budujemy” zapisane w `kono-state/notes/2026-12-blog-plan-budowy.md`, sekcja 12. Plan gotowy do merge; budowa startuje kartą 005.
