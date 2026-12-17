---
id: T-20261217-013
title: Zgodność pól pierwszego wejścia kontakt.js i wejscie.js pod testem (reszta #115)
channel: pm-local
requested_by: owner
status: zmergowane (29257b3)
created: 2026-12-17
updated: 2026-12-17
branch: agent/noc-js-utm
base: main (e7edf13)
issue: "#115"
---

# T-20261217-013 — reszta #115

Zlecenie właściciela 16.12.2026 23:38 UTC (noc 16/17.12, „ogarnij issues”). Karta zbiorcza nocy: T-20261217-010.

## Zmiana

- `tools/tests/utm-wspolne.test.cjs`: `touchNames`, `singleLine`, `cleanTouch` i klucz `fg_first_touch` muszą być
  takie same w `kontakt.js` i `wejscie.js` (sprawdzone odwrotnie: literówka w polu = test czerwony).
- `public/assets/js/wejscie.js`: tylko komentarz (nieaktualne numery linii zastąpione nazwami i odnośnikiem do testu).

## Decyzje nocne (techniczne)

- Wspólny moduł UTM NIE: wymagałby trzeciego skryptu ładowanego przed `kontakt.js` na każdej stronie
  (`validate-dist` wymaga, by `kontakt.js` był pierwszy). Duplikat 4 linii pilnowany testem jest tańszy.
- Pozostałe punkty #115 zrobione wcześniej (PR 179, 192, 206: pointer capture i `pointercancel` karuzeli, martwa
  gałąź `nav.js`, `TextEncoder`, `challengeError`, komunikat 409) albo nie będą robione: `reduced` czytane raz
  (zmiana ustawienia ruchu w trakcie wizyty — przypadek brzegowy), obsługa tylko pierwszego `[data-video-toggle]`
  (na każdej stronie jest jeden), nazwy kroków w `app.js` (strona główna zamrożona, D-015).

## Testy (Linux, kontener, 17.12.2026)

Build: strona główna bajt w bajt jak main; na pozostałych stronach różni się tylko skrót `wejscie.js?v=`.
`test:tools` 349/354 (5 pominiętych js-* bez headless shell), `check:dist` 4/4. ESLint: 1 stary błąd w `wejscie.js`
(`catch (_)`, jak w `kontakt.js`), nowych brak.

## Wynik

PR [#293](https://github.com/dskibickikono-lang/RevAGY/pull/293), scalony nocą 17.12 po niezależnym przeglądzie (subagent) i zielonym CI na tym samym SHA; zmergowane (29257b3).
