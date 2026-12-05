---
id: T-20261205-014
title: Krok 6: docs/jak-pracujemy.md, instrukcja pracy dla ludzi i agentów
channel: pm-local
requested_by: owner
status: zmergowane (c8ce5bb)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-6-jak-pracujemy
base: agent/normalna-5-podstrona-bez-rejestracji
pr: https://github.com/dskibickikono-lang/RevAGY/pull/164
sha: 5711c03
---

# T-20261205-014 — Krok 6: docs/jak-pracujemy.md, instrukcja pracy dla ludzi i agentów

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Cel
Krok 6 planu: jedna krótka instrukcja pracy dla ludzi i agentów zamiast wiedzy rozproszonej po kartach i rejestrze.

## Zmiany
- `docs/jak-pracujemy.md` (nowy): zwykła zmiana w 4 krokach, gdzie co leży, nowa podstrona w 5 krokach, strona główna (D-068, polecenia lokalne), tabela „co zatrzymuje PR, a co informuje”, zasady.
- `README.md` i `CLAUDE.md`: po jednym zdaniu z odnośnikiem.
- Bez zmian w kodzie i narzędziach.

## Zależności
Opisuje stan po krokach 1–5 (PR 159–163) i decyzje D-068, D-069 (PR 158). Scalać jako ostatni.

## Testy (Linux, kontener)
- `npm run test:tools`: 313 testów, 312 OK, 0 błędów, 1 pominięty.
- `npm run check:dist`: 4/4 kroki OK. Test przeglądarkowy i formularza bez ponownego przebiegu (zmiana tylko w dokumentach; wynik z kroku 5: 508 z 509, 0 błędów; formularz 15 grup OK).
