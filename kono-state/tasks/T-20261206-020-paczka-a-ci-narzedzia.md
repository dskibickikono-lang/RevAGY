---
id: T-20261206-020
title: Paczka A — CI, narzędzia, zależności (#87, #105, #100, #103, #102, #95)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-06
updated: 2026-12-06
branch: agent/paczka-a-<temat> (osobna gałąź na każdy PR)
base: main
pr: "#183, #184, #185, #186, #188, #189"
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
| 1 | #87 (część w repo) + pętla renderu | agent/paczka-a-akcje-sha | #183 | w-przegladzie |
| 2 | #105 | agent/paczka-a-wersje | #184 | w-przegladzie |
| 3 | #100 | agent/paczka-a-testy-dist | #185 | w-przegladzie |
| 4 | #103 | agent/paczka-a-lighthouse-job | #186 | w-przegladzie |
| 5 | #102 (raport) | agent/paczka-a-lint-raport | #188 | w-przegladzie |
| 6 | #95 pkt 1 (atestacja) | agent/paczka-a-atestacja | #189 | w-przegladzie |

## Wyniki lokalne (Linux, kontener, Node 22.23.5)
- `test:tools` 322/322 (z `REVAGY_WYMAGAJ_DIST=1`, 0 pominiętych); `check:dist` 4/4.
- `dist/` bez zmian we wszystkich PR-ach (147 plików; #188 porównany bajtowo z i bez `tsconfig.json`).
- Stan wyjściowy #102: `astro check` 51 błędów, ESLint 40 problemów (raport, nie blokuje).

## Zależności poza zakresem
- `README.md:79,92,102` (npx Lighthouse, osobny `lighthouse.yml`) do poprawy po scaleniu #184/#186.
- `deploy/PROMPT-AGENT-VPS.md` Faza 1: `gh attestation verify` (po #189).
- #95 pkt 3 (retencja artefaktu 30 dni): decyzja właściciela (Release albo kopia, #83).
- Poprawki 51 błędów typów i 40 lintu: zakresy `src/`, `public/`, `integrations/`.

## Kroki właściciela
- #87 pkt 1: Settings → Code security → Dependabot alerts i security updates (włączyć).
