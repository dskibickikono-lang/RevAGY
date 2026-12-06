---
id: T-20261206-001
title: Krok 8: statusy decyzji w rejestrze (7 wierszy)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-06
updated: 2026-12-06
branch: agent/rejestr-statusy-krok8
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/166
sha: ddb077c
---

# T-20261206-001 — Krok 8: statusy decyzji w rejestrze (7 wierszy)

## Cel
Krok 8 planu T-20261205-008: kolumna „Status” w rejestrze pokazuje, które decyzje zostały później zastąpione, zawężone albo wykonane.

## Podstawa
Lista `krok-8-statusy-decyzji.md` pokazana właścicielowi 05.12.2026; odpowiedź właściciela 06.12.2026 09:41 czasu lokalnego w czacie projektu: „Generalnie się zgadza tylko taśma logotypów zostaje.” (zgoda wymagana przez D-069).

## Zmiany (tylko kolumna „Status”, treść decyzji bez zmian)
| Nr | Było | Jest |
|---|---|---|
| D-009 | obowiązuje | częściowo zastąpiona (D-023–D-026, D-028, D-029) |
| D-016 | obowiązuje | zawężona (D-044) |
| D-027 | obowiązuje | wykonana |
| D-046 | obowiązuje | wykonana |
| D-058 | obowiązuje | obowiązuje, zmieniona w 1 punkcie (D-068) |
| D-064 | obowiązuje | obowiązuje, zmieniona w 1 punkcie (D-067) |
| D-067 | obowiązuje | obowiązuje, zmieniona w 1 punkcie (D-068) |

## Czego nie zmieniono
- D-033 i D-050: bez zmian, zgodnie z zastrzeżeniem właściciela. Taśma logotypów na stronie głównej zostaje (D-050), strona nietknięta.
- D-057, D-029, D-002: pytania z listy bez odpowiedzi właściciela, statusy bez zmian.
- Sekcji „Co dziś obowiązuje” na górze rejestru nie dodano (osobna propozycja, wymaga przeczytania przez właściciela).
- Przy okazji: karta T-20261205-015 → „zmergowane”.

## Testy (Linux, kontener)
`npm run test:tools`: 313 OK, 0 błędów, 1 pominięty (w tym test formatu rejestru). Zmiana tylko w `kono-state/`, CI uruchamia sam Lighthouse.
