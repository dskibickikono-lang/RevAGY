---
id: T-20261214-010
title: Pakiet po przeglądzie backlogu 14.12 (karty, zamknięcie issues, PR 263, panel zgód, testy JS)
channel: pm-local
requested_by: owner
status: zmergowane (fcdc052)
created: 2026-12-14
updated: 2026-12-16
branch: claude/project-thread-6vhou3
base: main (7b92834)
---

# T-20261214-010 — pakiet po przeglądzie backlogu

Zgoda właściciela 14.12.2026 14:01 CET: „Tak, ruszaj” na pakiet 1–5 z przeglądu
(`kono-state/notes/2026-12-14-przeglad-backlogu.md`).

## Zakres

1. Porządek kart: 8 statusów (`w-przegladzie`/`czeka…`/`zaakceptowany` → `wdrozone`), zdublowane ID
   T-20261210-030 → karta wydania 0c9ee43 ma teraz `T-20261210-031`; dokument backlogu z 06.12 oznaczony jako
   nieaktualny. (T-20261204-013-F/-c i T-20261204-015-FG mają różne `id`, nie są duplikatami.)
2. Zamknięcie issues z komentarzem-dowodem: #90, #92, #100, #103, #105, #122, #126, #128, #129, #130 (zrobione),
   #82, #83 („nie będzie robione”, decyzje 10–11.12).
3. PR 263 (D-075, Lead CAPI tylko po zgodzie marketingowej): rozwiązanie konfliktów z main, CI; merge właściciel.
4. Panel zgód (#261, #94, reszta #112): tylko plan ze zrzutami, po scaleniu 263.
5. Testy JS (#101) osobny wątek, tylko nowe pliki `tools/tests/js-*.test.cjs`; #97 po 4.

## Bez zmian

T-20261212-010 (kroki GSC właściciela), T-20261204-015 (pomiar bloga, czeka na bramkę).

## Wynik

- Poz. 1: PR #284 scalony (df65505).
- Poz. 2: zamknięte 14.12 z komentarzem: #90, #92, #100, #103, #105, #122, #126, #128, #129, #130 (completed), #82, #83 (not_planned).
- Poz. 3: PR #263 — merge `main` do gałęzi (0c3b422), CI zielone, scalony przez właściciela (c085de3).
- Poz. 4: wariant B wybrany przez właściciela 14.12 16:58 CET (opisy zwinięte, ważność 12 mies.), „Zgoda” 17:01 CET.
  Kod: `analytics.js` (jeden panel, `revagy-zgoda-meta` z wersją `2026-12` i datą, `window.revagyZgoda`, zdarzenie
  `revagy:zgoda`), `clarity.js` (bez własnej kopii klucza i hostów), `kontakt.js` (pola CAPI tylko przy ważnej zgodzie),
  `styles.css` (`.consent-opcje`), polityka prywatności, testy. Plan i zrzuty: `/mnt/project-files/panel-zgod/`.
  Testy lokalne (build z pikselem): test:tools 348/353 + js-*.test.cjs 14/14 przez Chromium, test:form 25/25,
  check:dist 4/4, smoke 535/535, zrzuty głównej: różnica tylko w pustym odstępie na końcu (29–70 px).
- Poz. 4: PR #286 scalony (e39fba4) 16.12.
- Poz. 5: #101 = PR #285 (inny wątek), scalony. #97 etap 1 (ten PR): 12 sekcji smoke jako `sekcja(id, …)`,
  filtr `--sekcje=`, czas każdej sekcji, wyjątek w sekcji = błąd zamiast przerwania testu, `--powtorz-bledy`
  z raportem NIESTABILNA, bez argumentów `--serve=dist`. Pełny smoke lokalnie 533/534 (1 pominięty: baza = main).
  Czas: sekcja 9 (nawigacja) 110 s, 8 (podstrony) 80 s, reszta ≤ 20 s. Zostaje (etap 2): 97 stałych pauz
  `waitForTimeout`, przejście na `@playwright/test`, `--powtorz-bledy` w CI (zmiana `ci.yml`).
