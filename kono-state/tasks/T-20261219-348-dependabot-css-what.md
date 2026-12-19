---
id: T-20261219-348
title: Alerty Dependabota css-what (#348)
channel: pm-local
requested_by: owner
status: zmergowane (14c8da9)
created: 2026-12-19
updated: 2026-12-19
branch: agent/dependabot-css-what-348
base: main
---

# T-20261219-348 — Alerty Dependabota css-what (#348)

## Rozpoznanie (main cb933a4, Node 22.23.5)
- Łańcuch: `astro@7.4.12 → svgo@4.1.0 → css-what@7.0.0` oraz `svgo → css-select@6.0.0 → css-what`. `npm audit`: 4× moderate
  (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff).
- Podbicie astro nic nie daje: `astro@7.5.2` (najnowsza) nadal `svgo ^4.1.0`, a `svgo@4.1.0` (najnowsza) wymaga `css-what ^7.0.0`.
- `css-what@8.1.0` jest tylko ESM i wymaga Node ≥ 20.19 (repo: ≥ 22.23.4, OK).
- Próba w piaskownicy z `overrides: { "css-what": "^8.1.0" }`: `npm audit` = 0, build OK, `dist/` 216 plików
  identycznych bajt w bajt (sha256) z buildem bez zmiany; `svgo.optimize` z selektorami CSS działa.

## Plan
Zgoda: właściciel 19.12.2026 08:54 UTC, karta decyzji w wątku projektu („Tak, override i PR”).

1. `package.json`: `overrides.css-what = ^8.1.0`; `package-lock.json` z `npm install`.
2. `.github/dependabot.yml`: bez zmian.
3. Kontrole: build, porównanie `dist/`, `test:tools`, `check:dist`; pełny przebieg w CI PR.
4. Override usunąć, gdy svgo wyda wersję z `css-what ^8`.

## Wynik
- Zmiana: `package.json` `overrides.css-what = ^8.1.0`; `package-lock.json`: css-what 7.0.0 → 8.1.0 (jedyny wpis).
- `npm ls css-what`: 8.1.0 pod svgo i css-select; `npm audit`: 0 podatności.
- Build bez klucza Turnstile: `dist/` 216 plików identycznych bajt w bajt z main (sha256).
- Build z testowym kluczem `1x00000000000000000000AA`: `test:tools` 365 ok / 0 błędów / 5 pominiętych, `check:dist` 4/4 OK
  (kontener Linux; bez klucza 1 test formularza pada, bo `/kontakt` nie ma formularza — to samo na main).
- Pełny przebieg: CI tego PR.
- PR: #380 https://github.com/dskibickikono-lang/RevAGY/pull/380
- SHA: 902292d (zmiana)
