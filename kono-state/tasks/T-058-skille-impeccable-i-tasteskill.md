---
id: T-058
title: Instalacja i konfiguracja skilli projektowych Impeccable i tasteskill w repo
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-04
updated: 2026-12-05
branch: claude/project-thread-3y01yq
base: main (ba075ef)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/132
sha: f27e012
---

# T-058 — Skille Impeccable i tasteskill w `.claude/`

Polecenie właściciela 04.12.2026: „Zainstaluj i skonfiguruj mi to w tym projekcie” (impeccable.style,
tasteskill.dev, „Jedno i drugie”). Instalacja na poziomie repo, żeby każda sesja Claude w RevAGY widziała skille.

## Zakres

- `.claude/skills/impeccable/` — Impeccable 4.13.1 (Apache-2.0), commit źródła `c709980c`; SKILL.md,
  `reference/`, LICENSE, NOTICE bez zmian.
- `.claude/agents/impeccable-{finish-reviewer,motion-reviewer,documenter}.md` — agenci przeglądowi Impeccable.
- `.claude/skills/design-taste-frontend/` — tasteskill 2.5.1 (MIT), commit źródła `952435f6`; SKILL.md
  (bez haka Stop, tylko na żądanie) i `references/`, LICENSE.
- `.claude/ZRODLA-SKILLI.md` — źródła, commity, licencje, część zainstalowana i pominięta.
- `PRODUCT.md` (katalog główny) — kontekst produktu, który Impeccable czyta przed pracą; wskazuje rejestr
  decyzji i DESIGN.md z `kono-state/notes/audyt-design/`.
- `CLAUDE.md` (minimalny, tylko skille) — kolejność pierwszeństwa i reguły użycia; pełny plik to issue #117.
- `T-057`: status poprawiony na `zmergowane` (PR #131, merge ba075ef).

## Pominięte (decyzja właściciela, jeśli chce)

- Impeccable: launcher `scripts/impeccable` pobierający binarny silnik z GitHub Releases, haki
  SessionStart/PostToolUse/Stop (`settings.json`), tryb `live`, generowanie obrazów (agent asset-producer),
  konto `npx impeccable login`, telemetria wyboru kierunku.
- tasteskill: hak Stop z `node gate.mjs` (600 s), 12 skryptów Node (headless Chrome, wyszukiwanie zdjęć
  w sieci), `assets/` 38 MB, `library/`, `install.sh`.

## Rozstrzygnięcie nakładania się

Rejestr decyzji > `PRODUCT.md` i DESIGN.md z audytu > Impeccable > tasteskill. Impeccable jest domyślny
(może włączać się sam), tasteskill tylko przez `/design-taste-frontend`, bo jego reguły domowe (losowanie
palety i hero, jedna sekcja na ekran, zdjęcia stockowe, ukrywanie telefonu i NIP) są sprzeczne z D-005,
D-007, D-014, D-015, D-021, D-033 i D-048.

## Testy (Linux, kontener chmurowy)

- `npm run build` (z `PUBLIC_TURNSTILE_SITEKEY` z `tools/baseline/index.html`): OK, 17 stron.
- `npm run test:tools`: 251/251 pass.
- `npm run check:dist`: OK, 6 kroków (w tym compare-home: strona główna bez zmian).
- `dist/` nie zawiera plików z `.claude/`, `PRODUCT.md` ani `CLAUDE.md`; nagłówki YAML pięciu plików skilli
  i agentów parsują się poprawnie.

- 05.12.2026: PR scalony na main jako f27e012 (status zmergowane, poprawka zbiorcza integratora).
