---
id: T-059
title: Deterministyczne testy czasowe smoke (#96) i anulowanie CI tylko dla PR (#104)
channel: pm-local
requested_by: owner
status: zmergowane (ac1e346)
created: 2026-12-05
updated: 2026-12-05
branch: agent/ci-smoke-96-104
base: main (f27e012)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/135
sha: 1391ee5 (zmiany), kolejny commit: reducedMotion w teście kotwicy i wyniki w karcie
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
    pomocnik `poUstaniuPrzewijania` (scrollY stały przez 5 klatek) i asercja z odpytywaniem do ~5 s; konteksty
    testu kotwicy (9e) z `reducedMotion: 'reduce'` (skok bez płynnego przewijania, lista w hero nie rotuje).
  - #110 (prośba integratora bloga, karta 005): selektor `script[src^="assets/js/clarity.js"]` →
    `script[src*="assets/js/clarity.js"]` (2 miejsca), działa dla adresów względnych i od `/`. Innych asercji
    zakładających względne adresy w `smoke-test.cjs` i `tools/lib/smoke.cjs` nie ma (nawigacja już wymaga `/`).
- `.github/workflows/ci.yml` (#104): grupa concurrency per gałąź dla PR, per SHA dla `main`
  i `workflow_dispatch`; `cancel-in-progress` tylko dla `pull_request`.

Poza zakresem: `lighthouse.yml`, `render-media.yml` (to samo ustawienie, bez wpływu na wydanie),
`page.clock` (zamraża też `requestAnimationFrame`, na którym opiera się zdejmowanie `nav-bez-animacji`
i próbkowanie klatek), osobny test szczeliny między grupami.

## Ustalona przyczyna niestabilności `/#kalkulator`

Rotacja listy w hero strony głównej (`app.js`, `.hero-feed`, wyłączona przy ograniczonym ruchu) zmienia wysokość
strony nad kalkulatorem o ~17 px około 1,6 s po kliknięciu. Gdy trafi w trwające płynne przewijanie, przeglądarka
kończy na celu policzonym wcześniej i sekcja zostaje 2 px pod paskiem (`gora 63`, `dolNaglowka 65`). Odtworzone
pod obciążeniem CPU (4 rdzenie zajęte) na wersji z samym odpytywaniem: 597/598. To też drobny efekt dla
użytkownika na telefonie; strona główna jest zamrożona (D-015), więc tylko zgłoszenie, bez zmiany strony.

## Testy (Linux, kontener, Chromium /opt/pw-browsers)

- Bazowo `main` (f27e012): smoke 598/598.
- 1391ee5: 3 kolejne przebiegi 598/598; pod obciążeniem CPU 597/598 (przyczyna wyżej).
- Po dodaniu `reducedMotion` w 9e: 2 przebiegi pod obciążeniem CPU 598/598, przebieg bez obciążenia 598/598.
