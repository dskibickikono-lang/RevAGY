---
id: T-20261214-101
title: Testy jednostkowe skryptów public/assets/js (część #101)
channel: pm-local
requested_by: owner
status: w-przegladzie (PR #285)
created: 2026-12-14
updated: 2026-12-14
branch: agent/testy-js-101
base: main (7b92834)
issue: "#101"
---

# T-20261214-101 — testy jednostkowe skryptów strony

Zgoda właściciela 14.12.2026 14:01 CET: „Tak, ruszaj” na pakiet backlogu (pozycja 5: część #101).

## Zakres

- Tylko nowe pliki `tools/tests/js-*.test.cjs` (łapie je `npm run test:tools`), wspólny `tools/tests/js-pomoc.cjs`
  (zgoda koordynatora 14.12 14:05 CET; nie pasuje do globu testów) i ta karta.
- Bez zmian w `public/assets/js/**`, `tools/smoke-test.cjs`, `package.json`, `.github/`.
- Poza zakresem: wydzielenie czystych funkcji do modułów (druga część #101), podział smoke-testu (#97, po PR 263).
- `analytics.js` i `kontakt.js` zmienia otwarty PR 263 (zgoda marketingowa a pola Conversions API): testy nie
  sprawdzają pól `event_id`/`fbp`/`fbc` ani tekstu banera marketingowego, żeby nie kolidować z tą zmianą.

## Sposób

Skrypty działają w prawdziwym Chromium (Playwright z devDependencies) na małych stronach testowych. Strona i skrypt
są podawane przez `page.route` pod adresem `https://revagy.pl/…` (bez sieci), więc warunki „tylko produkcja” w
`analytics.js` i `clarity.js` są sprawdzalne; żądania do Matomo, Clarity, Meta, Turnstile i `/api/kontakt` są
przechwytywane i liczone. Bez przeglądarki lokalnie testy są pomijane, w CI (`CI=true`) brak przeglądarki to błąd
(`pominBezBuildu`, #100). Chromium spoza Playwright: `CHROMIUM_PATH`.

## Wynik

PR [#285](https://github.com/dskibickikono-lang/RevAGY/pull/285), commit `3dd9967`.


| Plik | Skrypt | Testy | Co sprawdza |
|---|---|---|---|
| `js-app.test.cjs` | `app.js` | 10 | wzór i format kalkulatora (wartości startowe = HTML głównej), skrajne wartości, animacja, izolacja sekcji (#111), FAQ, pakiety, proces, taśma, kopiowanie adresu |
| `js-nav.test.cjs` | `nav.js` | 12 | przejęcie od wariantu bez JS, panele (klik, przypięcie, jeden otwarty, Enter/Tab, Escape, klik poza), podgląd po najechaniu, `is-scrolled`; nakładka na telefonie (inert tła i elementów dodanych później, focus trap, Escape, kotwica, poszerzenie okna, przywrócenie przewinięcia) |
| `js-zgoda.test.cjs` | `analytics.js`, `clarity.js` | 11 | zero żądań przed zgodą, start Matomo i Clarity (consentv2), zdarzenia (klik, przewinięcie, formularz, wpis bloga), poza produkcją nic, odmowa i wycofanie (kasowanie ciasteczek, deleteCookies, przeładowanie), Escape, baner na telefonie po 200 px, Meta bez zgody = zero żądań |
| `js-kontakt.test.cjs` | `kontakt.js`, `wejscie.js` | 13 | walidacja pól, licznik, odnośnik agenta (D-081), treść lead.v2, klucz idempotencji, odpowiedzi 400/409/413/429/500, brak Turnstile, ładowanie Turnstile przy interakcji (#120), brak fetch, pierwsze wejście i jego przekazanie do formularza |

Testy na Linuksie (kontener, 14.12.2026, build z kluczem testowym Turnstile `1x00000000000000000000AA`):
`CI=true npm run test:tools` 399/399 (było 349; +50 nowych), 0 pominiętych; nowe testy ~12 s; 3 przebiegi pod
obciążeniem CPU (4 rdzenie zajęte) 50/50. ESLint nowych plików bez uwag.

Uwagi poza zakresem (tylko zgłoszone): `tools/tests/agentic-web.test.cjs` nadal sprawdza wzór kalkulatora wyrażeniem
regularnym na tekście `app.js` (#101) — można go zastąpić `js-app.test.cjs`; druga część #101 (wydzielenie czystych
funkcji do modułów, stałe kalkulatora przez `data-*`) wymaga zmian w `public/assets/js`. Testy nie znalazły błędów w skryptach.
Bez builda lokalnie `spojnosc-warstw` pada na braku formularza, gdy build nie ma `PUBLIC_TURNSTILE_SITEKEY` (nie regresja).
