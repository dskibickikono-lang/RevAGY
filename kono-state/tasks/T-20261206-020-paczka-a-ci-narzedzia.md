---
id: T-20261206-020
title: Paczka A — CI, narzędzia, zależności (#87, #105, #100, #103, #102, #95)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-06
updated: 2026-12-06
branch: agent/paczka-a-<temat> (osobna gałąź na każdy PR)
base: main
pr: (uzupełniane po każdym PR)
sha: (uzupełniane)
---

# T-20261206-020 — Paczka A: CI, narzędzia, zależności

## Cel
Paczka A z `kono-state/notes/2026-12-06-nastepny-pakiet-backlogu.md`. Zlecenie właściciela 06.12.2026
14:21 czasu lokalnego: „Znajdź kolejne rzeczy do zrobienia w projekcie, zbierz je w pakiet i wystartuj sesje”.
Zmiany narzędzi, testów i CI idą od razu do PR (`docs/jak-pracujemy.md`). Scala niezależny Reviewer po zielonym CI.

## Zasady
- Jeden temat na PR, każdy do cofnięcia jednym revertem.
- Żadna zmiana nie zmienia zbudowanej strony (`dist/` przed i po porównane).
- Strażnicy (liczby, nazwy, frazy, zrzuty głównej, formularz, nginx) nie są luzowani.
- #97 (smoke-test) poza paczką: `tools/smoke-test.cjs` jest w otwartych PR-ach innej sesji.
- Ustawień repo ani sekretów GitHub nie zmieniam. Przełącznik Dependabota (#87 pkt 1) to krok właściciela.

## PR-y
| # | Issue | Gałąź | PR | Stan |
|---|---|---|---|---|
| 1 | #87 (część w repo) | agent/paczka-a-akcje-sha | — | w toku |
| 2 | #105 | agent/paczka-a-wersje | — | — |
| 3 | #100 | agent/paczka-a-testy-dist | — | — |
| 4 | #103 | agent/paczka-a-lighthouse-job | — | — |
| 5 | #102 | agent/paczka-a-lint-raport | — | — |
| 6 | #95 (atestacja) | agent/paczka-a-atestacja | — | — |

## Kroki właściciela
- #87 pkt 1: Settings → Code security → Dependabot alerts i security updates (włączyć).
