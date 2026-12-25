---
id: T-20261225-030
title: CI gotowe na prywatne repo i własny runner
channel: pm-local
requested_by: owner
status: zmergowane
created: 2026-12-25
updated: 2026-12-25
branch: skibiai/project-thread-a0e6vz
base: main (f9d4838)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/467
---

# T-20261225-030 — CI gotowe na prywatne repo i własny runner

**Zlecenie:** właściciel, 25.12.2026: sprawdzić, czy prywatne repo nie zaszkodzi, przenieść testy na własny serwer, a potem
przełączyć repo. Start tego PR zatwierdzony na karcie decyzji 25.12.2026 13:24 czasu lokalnego. Runner, zmiana widoczności
repo i zmiana D-051 to osobne zgody.

## Zmiany (dziś bez wpływu na przebieg: zmienna `REVAGY_CI_RUNNER` nie jest ustawiona)
- `runs-on` wybiera maszynę zmienną `REVAGY_CI_RUNNER`; `Kontrola produkcji` zostaje na maszynie GitHuba.
- Commity bazy porównań pobiera `tools/ci/pobierz-commit.sh` z tokenem joba (w prywatnym repo pobranie bez logowania nie działa).
- Na własnym runnerze: bez sudo, artefakty najwyżej 5 dni, zrzuty i raporty tylko po błędzie, Lighthouse co noc, ręcznie
  albo w PR z etykietą `lighthouse`.
- Atestacja paczki tylko w publicznym repo. Zostają `SHA256SUMS` i manifest.
- Od razu zmienia się jedno: nocny Lighthouse startuje o 22:30 UTC zamiast 02:30 UTC.

## Testy
- `tools/tests/ci-prywatne-repo.test.cjs` (7 testów). Pełny przebieg: CI w PR.

Wynik: CI na `c148290` zielone. Scalone przez właściciela 25.12.2026 jako `dfcf7eb`.

## Wycofanie
Revert PR. Zmian na serwerze nie ma.
