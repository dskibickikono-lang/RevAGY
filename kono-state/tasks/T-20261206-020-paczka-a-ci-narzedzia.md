---
id: T-20261206-020
title: Paczka A — CI, narzędzia, zależności (#87, #105, #100, #103, #102, #95)
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-06
updated: 2026-12-06
branch: agent/paczka-a-<temat> (osobna gałąź na każdy PR)
base: main
pr: "#183, #184, #185, #186, #188, #189, #195"
sha: "04310c7, 8db4cde, 09da2ea, d345087, 9323891, 64426e3, 53a0933"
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
| 1 | #87 (część w repo) + pętla renderu | agent/paczka-a-akcje-sha | #183 | zmergowane 04310c7 |
| 2 | #105 | agent/paczka-a-wersje | #184 | zmergowane 8db4cde |
| 3 | #100 | agent/paczka-a-testy-dist | #185 | zmergowane 09da2ea |
| 4 | #103 | agent/paczka-a-lighthouse-job | #186 | zmergowane d345087 |
| 5 | #102 (raport) | agent/paczka-a-lint-raport | #188 | zmergowane 9323891 |
| 6 | #95 pkt 1 (atestacja) | agent/paczka-a-atestacja | #189 | zmergowane 64426e3 |
| 7 | testy do #114 (po PR #191, zlecenie koordynatora) | agent/paczka-a-testy-114 | #195 | zmergowane 53a0933 |

Scalone z konta właściciela (merged_by: dskibickikono-lang), 06.12.2026 15:30–16:49 czasu lokalnego. Autor nie scalał.

## CI (Linux, GitHub Actions)
- Każdy PR miał zielone „Build, testy i artefakt wydania” i „Lighthouse podstron” na swoim czole (#186
  i #188 scalone, gdy Lighthouse jeszcze trwał; na obu skończył się potem sukcesem).
- #185: w CI `test:tools` 322/322, 0 pominiętych (test sceny og-wpis pierwszy raz uruchomiony w CI).
- Atestacja (#189) jeszcze niepotwierdzona: od 72a2564 (przed #188/#189) main jest czerwony na kroku
  „Test formularza kontaktowego” (#200, poprawka w wątku poprawek kodu), więc job atestacji jest pominięty.
  Sprawdzić pierwszy zielony push do main: job „Atestacja paczki wydania” + `gh attestation verify`.

## Wyniki lokalne (Linux, kontener, Node 22.23.5)
- `test:tools` 322/322 (z `REVAGY_WYMAGAJ_DIST=1`, 0 pominiętych), po #195 327/327; `check:dist` 4/4.
- `dist/` bez zmian we wszystkich PR-ach (147 plików; #188 porównany bajtowo z i bez `tsconfig.json`).
- Stan wyjściowy #102: `astro check` 51 błędów, ESLint 40 problemów (41 po wciągnięciu main; raport, nie blokuje).

## Zależności poza zakresem
- `README.md:79,92,102` (npx Lighthouse, osobny `lighthouse.yml`) do poprawy po scaleniu #184/#186.
- `deploy/PROMPT-AGENT-VPS.md` Faza 1: `gh attestation verify` (po #189).
- #95 pkt 3 (retencja artefaktu 30 dni): decyzja właściciela (Release albo kopia, #83).
- Poprawki 51 błędów typów i 40 lintu: zakresy `src/`, `public/`, `integrations/`.

## Kroki właściciela
- #87 pkt 1: Settings → Code security → Dependabot alerts i security updates (włączyć).
