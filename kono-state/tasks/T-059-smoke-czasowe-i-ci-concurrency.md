---
id: T-059
title: Deterministyczne testy czasowe smoke (#96) i anulowanie CI tylko dla PR (#104)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-05
updated: 2026-12-05
branch: agent/ci-smoke-96-104
base: main (f27e012)
pr: —
sha: —
---

# T-059 — Testy czasowe smoke i concurrency CI

Mała karta przygotowawcza przed etapem 2 budowy bloga (plan budowy, sekcja 7). Start: słowo właściciela
„Budujemy” z 05.12.2026, które według planu uruchamia etap 1 i „obok małą kartę #96 + #104”.

## Zakres

- `tools/smoke-test.cjs`
  - #96, „przełączenie panelu najechaniem bez pustej klatki” (1024/1280/1440): start dopiero przy w pełni
    widocznym panelu 3 i bez `nav-bez-animacji`; kursor jednym krokiem na przycisk grupy 1 (bez przejścia
    przez szczelinę zależnego od timera zamknięcia 120 ms); ocena po zebraniu 30 klatek zamiast po 700 ms.
  - #96, `/#kalkulator` na 390 px (strona główna, podstrona, sekcja 5 „telefon”): zamiast pauz 1000/1500 ms
    pomocnik `poUstaniuPrzewijania` (scrollY stały przez 5 klatek) i asercja z odpytywaniem do ~5 s.
  - #110 (prośba integratora bloga, karta 005): selektor `script[src^="assets/js/clarity.js"]` →
    `script[src*="assets/js/clarity.js"]` (2 miejsca), działa dla adresów względnych i od `/`. Innych asercji
    zakładających względne adresy w `smoke-test.cjs` i `tools/lib/smoke.cjs` nie ma (nawigacja już wymaga `/`).
- `.github/workflows/ci.yml` (#104): grupa concurrency per gałąź dla PR, per SHA dla `main`
  i `workflow_dispatch`; `cancel-in-progress` tylko dla `pull_request`.

Poza zakresem: `lighthouse.yml`, `render-media.yml` (to samo ustawienie, bez wpływu na wydanie),
`page.clock` (zamraża też `requestAnimationFrame`, na którym opiera się zdejmowanie `nav-bez-animacji`
i próbkowanie klatek), osobny test szczeliny między grupami.

## Testy

- Bazowo na `main` (f27e012), Linux, kontener: smoke 598/598.
- Po zmianach: wyniki w sekcji poniżej.
