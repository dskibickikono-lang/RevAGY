---
id: T-20261206-004
title: Porządek backlogu issues i statusów kart, następny pakiet prac
channel: pm-local
requested_by: owner
status: zmergowane (4e2f65f)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/169
sha: 8251f18
created: 2026-12-06
updated: 2026-12-06
branch: agent/porzadek-backlogu
base: main (6e0f810)
decisions: [D-015, D-044, D-048, D-064, D-068, D-069]
---

# T-20261206-004 — Porządek backlogu i kart, następny pakiet

Zlecenie właściciela 06.12.2026 („Podgoń pracę. Znajdź kolejne rzeczy do zrobienia, zbierz je w pakiet”).
Numer 004, bo 003 zajmuje karta instalacji podglądu (PR #168, gałąź `agent/instalacja-podgladu`).
Bez zmian w kodzie i w rejestrze decyzji.

## Co zrobiono

- 47 otwartych issues ocenionych na `main` 6e0f810; tabela w
  `kono-state/notes/2026-12-06-nastepny-pakiet-backlogu.md`.
- Zamknięte: #110 (PR #134 ae7b2b1, kontrola w `tools/validate-dist.cjs`), z komentarzem.
- Komentarze „częściowo” ze stanem i dowodem: #100, #103, #117, #118, #119, #122, #123 (otwarte).
- Statusy kart: T-051, T-052, T-053 → `wdrozone` (e1f7ca9, 4996f02, 7517fcb; wydanie 7e2143f, T-055);
  T-056 → `zmergowane (6754a13)`; T-20261206-002 → `zmergowane (6e0f810)`. Tabela w `README.md`
  (wiersze T-051–T-053) poprawiona.
- Kart z `channel: boss` w `kono-state/tasks/` nie ma.
- Dokument „następny pakiet”: 5 paczek (A–C od razu, D repo + zgoda na serwer, E decyzje właściciela).

## Nie ruszane

- #55, #56, #75, #81 (decyzje właściciela). Issues w toku w wątku „Fix backlog code issues”.

## Wynik

- PR #169, commit 8251f18 (treść), czeka na merge właściciela.
- Testy: brak zmian w kodzie; CI pomija `kono-state/**`.
