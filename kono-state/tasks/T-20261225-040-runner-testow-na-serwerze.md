---
id: T-20261225-040
title: Pliki do testów RevAGY na własnym serwerze (bez instalacji)
channel: pm-local
requested_by: owner
status: zmergowane (PR #468 e39412d)
created: 2026-12-25
updated: 2026-12-26
branch: skibiai/project-thread-a0e6vz
base: main (dfcf7eb)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/468, https://github.com/dskibickikono-lang/LUK-kono-os/pull/714
---

# T-20261225-040 — Pliki do testów RevAGY na własnym serwerze (bez instalacji)

**Zlecenie:** właściciel, 25.12.2026 15:57 czasu lokalnego, po scaleniu PR 467: „Scalone leć dalej”. Zakres: ten PR i mały PR
w LUK-kono-os z tą samą blokadą. Instalacja, SSH, token, próba na prywatnej kopii i zmiana widoczności repo to osobne zgody.

## Zmiany
- `deploy/ci-runner/`: launcher, blokada „jeden zestaw naraz”, zapora, dysk roboczy, obraz, usługa i instrukcja.
- `ci.yml`: na własnym runnerze dłuższy limit czasu joba (40 i 60 min). Na maszynach GitHuba bez zmian.
- Serwer bez zmian.

## Testy
- `tools/tests/ci-runner.test.cjs`: 16 testów na atrapach, zielone; shellcheck czysty.
- Obraz (bez programu runnera, niedostępnego w środowisku sesji) uruchomiony poza serwerem z limitami z launchera
  (2 CPU, 3 GB, bez uprawnień): 14 kroków CI przeszło, w tym build, `test:tools` 522/522, test dymny 675 z 677
  (2 pominięte, 233 s), formularz, nginx, kopia, typy i lint. Żaden krok nie został przerwany z braku pamięci.
- Test formularza padł przy ustawionych zmiennych proxy środowiska sesji (`ERR_CONNECTION_RESET`, 2 z 2 prób), bez nich
  przeszedł w całości. Serwer nie ma takiego proxy.
- Zapora: kontener w sieci `revagy-ci` nie łączy się z hostem ani z 169.254.169.254, w zwykłej sieci Dockera z hostem tak.
- Pełny przebieg CI: w PR.

## Niesprawdzone
- Rejestracja w GitHubie i prawdziwy job na tym runnerze (wymaga prywatnego repo i tokenu).
- Działanie na skibiai i wpływ na stronę pod obciążeniem.
- Lighthouse przy 2 CPU.
- Czy `RUNNER_VERSION` 2.339.1 (jak w LUK-kono-os) jest najnowsza: strona wydań była niedostępna. Sprawdzić przed instalacją.

## Wycofanie
Revert PR. Na serwerze nic nie ma.
