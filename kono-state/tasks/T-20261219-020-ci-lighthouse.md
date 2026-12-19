---
id: T-20261219-020
title: Krótszy Lighthouse w CI na PR (#356)
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-19
updated: 2026-12-19
branch: agent/ci-lighthouse-356
base: main (cb933a4)
issue: https://github.com/dskibickikono-lang/RevAGY/issues/356
---

# T-20261219-020 — krótszy Lighthouse w CI (#356)

Zlecenie: wiadomość właściciela 19.12.2026 08:51 UTC („Wracamy do normalnego trybu pracy… startuj sesje”), wątek
„Speed up CI Lighthouse runs”. Tryb normalny: plan zmian do akceptacji, potem PR; merge robi właściciel. Bez SSH i wdrożeń.

Zakres zapisu: `.github/workflows/`, `tools/lighthouse.cjs`, `tools/lighthouse.json`, `tools/tests/lighthouse.test.cjs`, ta karta.

## Pomiar przed zmianą (PR #347, run 50363618327)

- Build i testy 6,6 min; „Lighthouse podstron” 28,3 min (krok pomiaru 27,6 min); CI razem 35,6 min.
- 48 stron × 3 przebiegi = 144 przebiegi, ok. 11,5 s na przebieg; 39 z 48 stron to blog (`wiedza`).
- Wydajność: 47 stron 100, 1 strona 93. Blog: 1 szablon wpisu, 1 hubu, lista, strona redakcji.

## Plan

Do akceptacji właściciela (wątek projektu). Szczegóły w sekcji „Plan” wiadomości w wątku.

## Wynik

(po wykonaniu)
