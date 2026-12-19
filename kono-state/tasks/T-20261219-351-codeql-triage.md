---
id: T-20261219-351
title: Triage 21 alertów CodeQL (issues #351, #352)
channel: pm-local
requested_by: owner
status: w-przegladzie (PR, merge właściciel)
created: 2026-12-19
updated: 2026-12-19
branch: agent/codeql-triage-351
base: main (cb933a4)
---

# T-20261219-351 — triage alertów CodeQL

Zakres zapisu: tools/ (bez konfiguracji Lighthouse), integrations/, ta karta. Bez SSH i wdrożeń. Merge i odrzucanie alertów
w GitHubie tylko po zgodzie właściciela.

## Wynik triage (main @ cb933a4)
- 10 prawdziwych błędów poprawności: nr 1, 3, 4, 5, 6, 12, 14, 15, 16, 18 (żaden nie jest luką u odwiedzającego).
- 5 fałszywych alarmów do poprawy kodem: nr 2, 7, 8, 9, 10.
- 6 do odrzucenia z uzasadnieniem: nr 11, 13, 17, 19, 20, 21.
- nr 16 (src/components/wiedza/tresc.mjs) poza zakresem zapisu: czeka na decyzję.

Pełna tabela i plan: /mnt/project-files/codeql-triage/raport-triage.md (kopia poza repo).

## Zgoda
Właściciel 19.12.2026 09:17 UTC na karcie decyzji: „Tak, cały plan + plik tresc.mjs” (poprawki 15 alertów, w tym nr 16 w
src/components/wiedza/tresc.mjs, oraz odrzucenie w GitHubie nr 11, 13, 17, 19, 20, 21). Koordynator rozszerzył zakres tylko o ten plik.

## Zmiany (commit d71d008)
- integrations/llms-txt.mjs, tools/lib/porownanie.cjs: ucieczka „\\” przed „|” i nawiasami (nr 4, 5, 6).
- integrations/agentic-web.mjs, src/components/wiedza/tresc.mjs: usuwanie znaczników do stabilnego wyniku (nr 15, 16).
  Uwaga: dla wyrażenia `<[^>]*>` jedno przejście w praktyce już nie zostawiało „<”; pętla zamyka alert bez zmiany wyniku.
- tools/validate-dist.cjs, tools/lib/wiedza-kontrole.cjs: komentarze „--!>”, „</script >”, <SCRIPT> (nr 12, 14, 18).
- tools/lib/css.cjs: nazwy własnych zmiennych zachowują wielkość liter (nr 1).
- testy: kolejność dekodowania encji (nr 3), `ca: tls.cert` zamiast `rejectUnauthorized:false` (nr 2), `escRe()` w pomoc.cjs (nr 7–10).
- nowy tools/tests/codeql-poprawki.test.cjs (5 testów; 4 padają na main, 1 regresyjny).

## Weryfikacja (Linux, kontener chmurowy)
- dist/ po zmianie identyczny z main (216 plików, diff -rq).
- npm run test:tools: 375 testów, 370 ok, 0 błędów, 5 pominiętych (brak przeglądarki headless; pliki niezmieniane).
- npm run check:dist: 4/4 OK.

## Status
PR: #383. SHA kodu: d71d008 + d539b8b (dwa nowe alerty CodeQL nr 22, nr 23 na PR: koniec `</script\t\n bar>`;
poprawione wyrażeniem `<\/script\b[^>]*>`, test dopisany). CI na d539b8b: wszystkie joby zielone, CodeQL bez nowych alertów.
Odrzucenie nr 11, 13, 17 („used in tests”) i nr 19, 20, 21 („false positive”): proxy sesji blokuje zapis do
`code-scanning/alerts` (HTTP 403), więc odrzuca właściciel w GitHubie. Po merge alerty nr 1–10, 12, 14–16, 18 zamkną się same.
