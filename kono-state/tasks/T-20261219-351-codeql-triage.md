---
id: T-20261219-351
title: Triage 21 alertów CodeQL (issues #351, #352)
channel: pm-local
requested_by: owner
status: czeka-na-zgode (raport triage + plan)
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

## Status
Czeka na zgodę właściciela na plan (reguła 8). PR: —. SHA: —. Testy: —.
