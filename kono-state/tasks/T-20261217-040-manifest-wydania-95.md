---
id: T-20261217-040
title: Skrypt wydania w paczce i atestacji CI (#95 pkt 2)
channel: pm-local
requested_by: owner
status: zmergowane (PR #305, 5a60510; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/manifest-wydania-95
base: main (42a1b3b)
issue: "#95"
---

# T-20261217-040

Zlecenie właściciela 17.12.2026 (16:22 czasu lokalnego, głosowo): „Robisz i scalasz od razu.” Wyjątkowo dla tego
jednego PR: scalenie przez agenta po niezależnym przeglądzie, zielonym CI (wymagany „Typy i lint”) na tym samym
SHA i symulacji merge z aktualnym `main`. Bez wdrożeń na serwer.

## Zakres (#95 pkt 2: skrypt wydania spoza manifestu)

- `.github/workflows/ci.yml`, krok „Paczka wydania”: kopia `deploy/wydanie.sh` z commita jako
  `wydanie-<SHA>.sh` w artefakcie `revagy-dist-<SHA>`, przed liczeniem `SHA256SUMS` (suma skryptu jest w pliku).
- `ci.yml`, krok „Atestacja pochodzenia”: `wydanie-<SHA>.sh` dodany do `subject-path` (zakres rozszerzony przez
  koordynatora 17.12 15:23 UTC).
- `deploy/PROMPT-AGENT-VPS.md`, Faza 1: lista plików artefaktu (4 pliki) i jedno zdanie, że suma z pierwszej linii wyjścia `wydanie.sh`
  („Skrypt wydania: SHA-256 …”, istnieje od PR 189/#177) musi się zgadzać z `SHA256SUMS`, inaczej przerwać.
- `tools/test-wydanie.cjs`: test, że krok paczki kopiuje skrypt przed `sha256sum -- * > SHA256SUMS`.
- Bez zmian: `deploy/wydanie.sh`, `deploy/podglad.py` (bierze tylko `revagy-dist-*.tar.gz`, dodatkowy plik nie
  przeszkadza). Pkt 1 #95 zrobiony wcześniej (PR 189), pkt 3 odrzucony (noc 16/17.12).

## Testy (Linux, kontener, 17.12.2026)

- `npm run test:deploy`: 24/24.
- YAML `ci.yml`: poprawny (parser); symulacja kroku paczki lokalnie: `SHA256SUMS` zawiera `wydanie-<SHA>.sh`.

## Wynik

PR [#305](https://github.com/dskibickikono-lang/RevAGY/pull/305) (commit z kodem 43d1f9e). Merge: agent (wyjątek właściciela 17.12).
