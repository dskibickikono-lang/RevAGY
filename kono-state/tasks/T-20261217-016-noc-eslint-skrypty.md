---
id: T-20261217-016
title: ESLint dla skryptów strony: ES2018 i nazwy w catch dozwolone (część #102)
channel: pm-local
requested_by: owner
status: zmergowane (9725d33)
created: 2026-12-17
updated: 2026-12-17
branch: agent/noc-eslint-skrypty
base: main (e7edf13)
issue: "#102"
---

# T-20261217-016 — część #102

Zlecenie właściciela 16.12.2026 23:38 UTC (noc 16/17.12). `eslint.config.mjs` dopisany do zakresu tej pracy przez
koordynatora 17.12 00:05 UTC (osobny PR). Karta zbiorcza nocy: T-20261217-010.

## Zmiana

- `eslint.config.mjs`: dla `public/assets/js/**/*.js` `ecmaVersion: 2018` (lint zgłosi składnię nowszą niż Safari 13,
  tak jak `tools/test-formularz.cjs`) i `no-unused-vars` z `caughtErrors: 'none'` (w ES2018 `catch` musi mieć nazwę).
- `public/assets/js/analytics.js:320`: `let raw;` zamiast `let raw = null;` (wartość i tak nadpisywana w `try`, a przy
  błędzie funkcja wraca wcześniej). Zmienia się skrót `analytics.js?v=` na wszystkich stronach.

## Testy (Linux, kontener, 17.12.2026)

ESLint `public/assets/js`: 23 → 0 błędów. Build OK; różni się tylko `analytics.js` i jego skrót w HTML.
`check:dist` 4/4, `js-zgoda.test.cjs` 14/14 (Chromium z `/opt/pw-browsers`), `test:form` 25/25 grup, `test:tools`
348/353.

## Wynik

PR [#296](https://github.com/dskibickikono-lang/RevAGY/pull/296), scalony nocą 17.12 po niezależnym przeglądzie (subagent) i zielonym CI na tym samym SHA; zmergowane (9725d33).
