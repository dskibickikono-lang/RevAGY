---
id: T-20261226-338
title: Statusy kart po scalonych PR-ach (#338)
channel: pm-local
requested_by: owner
status: zmergowane (PR z tą kartą)
created: 2026-12-26
updated: 2026-12-26
branch: agent/karty-statusy-338
base: main (740cda7)
---

# T-20261226-338 — Statusy kart po scalonych PR-ach (#338)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Zakres

- Karty `channel: pm-local` ze scalonym PR dostają status `zmergowane (PR #…, SHA)`. Numery PR i SHA pobrane z GitHuba.
- Karty z wydaniem (`wdrozone`) i karta T-20261221-010 (praca w toku) bez zmian.
- Karty T-20261226-474 i T-20261226-500 (wpisy na blog) dodają otwarte PR-y #492 i #493, więc nie ma ich w tej gałęzi.
- `ksef-faktury-kosztowe.jpg`: ten sam obraz wyrenderowany ponownie, litery w scenie nie są już przycięte.

## Testy

Linux, Node 26.15.1, na main 740cda7: build, check:dist, lint i typecheck bez błędów, test:tools 549/549.
Status tej karty obowiązuje od chwili, gdy plik trafi na main.

## Wycofanie

Revert commita; bez zmian kodu i konfiguracji.
