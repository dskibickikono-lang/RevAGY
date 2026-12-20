---
id: T-20261217-125
title: Zakładki „Model współpracy” na stronie głównej, poprawny wzorzec ARIA tabs (#125)
channel: pm-local
requested_by: owner
status: zmergowane (PR #310, 8f3cbda; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/zakladki-glowna-125
base: main (aa80735)
issue: "#125"
---

# T-20261217-125

Zlecenie właściciela 17.12.2026 (rozmowa głosowa, przekazane przez koordynatora). Drobna poprawka techniczna
(dostępność) na stronie głównej wg D-089 pkt 2: bez zmiany wyglądu i treści.

## Zmiany

1. `src/pages/index.astro`, sekcja `#pakiety`: przyciski zakładek dostały `id`, `aria-controls="pakiety-panel"`,
   nieaktywna `tabindex="-1"`; kontener `.plans` dostał `id="pakiety-panel"`, `role="tabpanel"`,
   `aria-labelledby` (aktywna zakładka). Klasy, tekst i kolejność bez zmian.
2. `public/assets/js/app.js`, sekcja „pakiety”: wspólna funkcja wyboru zakładki (aria-selected, roving tabindex,
   `data-mode`, `aria-labelledby` panelu); strzałki lewo/prawo (z zawijaniem), Home, End przełączają i przenoszą
   fokus (aktywacja automatyczna); skróty z Alt/Ctrl/Meta przechodzą do przeglądarki. Klik działa jak wcześniej.
3. `tools/tests/js-app.test.cjs`: fikstura w układzie sekcji z głównej; testy kliku oraz klawiatury
   (strzałki, Home, End, Tab z aktywnej zakładki do panelu). Na starym `app.js` nowe asercje padają (3 błędy).

Nie ruszane: CSS, treść, inne sekcje, `package.json`, konfiguracja CI.

## Przegląd

Niezależny przegląd subagenta: APPROVE, bez blokerów. Uwaga 1 (Alt+strzałka połykana) poprawiona z testem;
uwagi 2–3 (brak strzałek góra/dół, `tabindex="-1"` w HTML bez JS) świadomie bez zmian.

## Weryfikacja (Linux, kontener chmurowy, build z kluczem Turnstile z produkcji)

- Zrzuty głównej (`tools/zrzuty-glownej.cjs`, baza origin/main aa80735): 0 różnych pikseli w 320, 390, 844x390,
  1280; wymiary bez zmian. `tools/etapy/strona-glowna.json` bez wpisu (wygląd bez zmian).
- `npm run check:dist` 4/4 OK (z `REVAGY_BAZA_DIST`), `npm run test:tools` 419/419, smoke z bazą 535/535
  (0 pominiętych), `npm run lint` 0 błędów, `npm run typecheck` 0 błędów.

## Wynik

PR: https://github.com/dskibickikono-lang/RevAGY/pull/310 (kod ce4bcbd). Merge: agent, za zgodą właściciela z 17.12 18:03 UTC (odpowiedź na „Robię ją i scalam sam?”).
