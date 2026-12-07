---
id: T-20261206-050
title: Porządek rejestru decyzji, CLAUDE.md, PRODUCT.md i macierz autonomii
channel: pm-local
requested_by: owner
status: zmergowane (12199c4)
created: 2026-12-06
updated: 2026-12-06
branch: agent/porzadek-rejestru-i-dokumentow
base: main (28574fb)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/215
sha: 17c0091
decisions: [D-012, D-020, D-023, D-026, D-035, D-036, D-047, D-049, D-057, D-060, D-068, D-069, D-070]
---

# T-20261206-050 — Porządek rejestru decyzji i dokumentów (etap 1)

## Podstawa
Właściciel 06.12.2026 18:42 i 18:43 czasu lokalnego: „Tak” na plan etapu 1 (streszczenie rejestru, statusy 10 wpisów,
zgodność CLAUDE.md i PRODUCT.md z D-068–D-070, macierz autonomii). Wejście: werdykt recenzenta zewnętrznego,
każde stwierdzenie sprawdzone na `main` 28574fb. Zmiana statusów wymaga zgody właściciela (D-069): merge tego PR = zgoda.

## Zmiany
1. Rejestr: na górze „Co dziś obowiązuje” (12 punktów, bez nowych treści). Kolumna „Status” w 8 wierszach; treść decyzji bez zmian.
2. CLAUDE.md pkt 1, 3, 4 i odsyłacz do macierzy; PRODUCT.md: ochrona głównej zrzutami (D-068), nazwy systemów (D-070), zasada 3.
3. `docs/jak-pracujemy.md`: sekcja „Macierz autonomii” (jedno miejsce), wiersz kontroli nazw z D-070.
4. `tools/lib/smoke.cjs`: usunięty przestarzały komentarz (2 linie, bez zmian w kodzie).

## Statusy (wpis → było → jest → dlaczego)
| Nr | Było | Jest | Uzasadnienie |
|---|---|---|---|
| D-012 | obowiązuje | bez zmian | Fakt nadal prawdziwy (działalność prowadzona); „wykonana” sugerowałaby, że już nie dotyczy. |
| D-020 | obowiązuje | obowiązuje, wyjątek w 1 punkcie (D-054) | `/wdrozenia.html` pokazuje 4 opisy; HR KADRA bez etykiety wg D-054 (`src/data/dowody.mjs:15`). |
| D-023 | obowiązuje | wykonana | Tabela tekstów etapu 0 wdrożona (T-008 „wdrozone”); dalsze zmiany tekstu głównej idą przez D-058/D-068. |
| D-026 | obowiązuje | wykonana | „120+” nie występuje w `src/`; zmiana wdrożona w T-008. |
| D-035 | obowiązuje | wykonana | Jednorazowe potwierdzenie do etapu 1 (T-009 „wdrozone”). |
| D-036 | obowiązuje | bez zmian | Część strony jest (`wejscie.js`, `fg_first_touch`, polityka prywatności), ale S1–S3 (pola CRM, serwer formularza) są poza repo; nie da się potwierdzić. T-047 traktuje „7 pól” jako stałą regułę. |
| D-047 | obowiązuje | wykonana | T-029 „wdrozone”, T-030 „zmergowane”; skrót treści w adresach zasobów działa (test `zasob`). |
| D-049 | obowiązuje | wykonana; menu i stopkę opisuje dziś D-064 i D-067 | Link w `src/config/nawigacja.mjs:23`; zasada „cena po audycie, stała” trwa też w D-041. |
| D-057 | obowiązuje | wykonana (**do potwierdzenia przez właściciela**) | T-045 scalony (PR #61) i wdrożony w T-046; w kroku 8 właściciel nie odpowiedział na to pytanie. |
| D-060 | obowiązuje | obowiązuje, zmieniona w 2 punktach (D-063, D-064) | Oświadczenie „modele AI nie przetwarzają danych klientów” zastąpione brzmieniem z D-063 (`src/data/bezpieczenstwo.mjs:17`); link w nagłówku i stopce dopuszcza D-064 pkt 3. |

## Poza zakresem (etap 2)
Segment 5–250/50–250, #124, `oferta.mjs`, H1 głównej, `llms-full.txt`.

## Testy (Linux, kontener, Node 22)
`npm run build` 34 strony OK; `npm run check:dist` 4/4 OK; `npm run test:tools` 330 testów: 329 OK, 0 błędów, 1 pominięty.
