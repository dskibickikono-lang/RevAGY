---
id: T-20261228-010
title: Serwer MCP 1.2.1, obsługa błędów (#508)
channel: pm-local
requested_by: owner
status: wdrozone (PR #646, main 008388e)
created: 2026-12-28
updated: 2026-12-28
branch: skibiai/project-thread-7678sj
base: main (5029a52)
sha: 1a751ec (kod)
---

# T-20261228-010 — Serwer MCP 1.2.1, obsługa błędów

Zlecenie: właściciel 28.12.2026, „Rób” (PR) oraz „Tak” (po scaleniu wdrożyć poprawkę #508 od razu na serwerze przez SSH).
Zgoda na serwer dotyczy tylko tej poprawki i dopiero po merge właściciela.

## Zmiana
- `tools/mcp-revagy/`: nieprawidłowe zapytanie dostaje odpowiedź błędu w HTTP i stdio. Wersja 1.2.1.
- `deploy/MCP-ZDALNY.md`: krótka instrukcja podmiany kodu.
- Bez zmian: strona, narzędzia i dane MCP, nginx, konfiguracja usługi.

## Kontrole (Linux, Node 26.15.1)
2 nowe testy czerwone przed poprawką, zielone po niej. Build, check:dist 6/6, test:tools 559 z 559, typecheck i lint zielone.
Test dymny i test formularza niepowtarzane: strona się nie zmienia, przebiegną w CI.

CI na 44bad91: zielone.

## Wdrożenie (28.12.2026, UTC)
- Na serwerze działała wersja 1.1.0, nie 1.2.0. Wersja 1.2.1 wnosi więc też obsługę protokołu 2026-07-28 (#426).
  Właściciel zgodził się na to osobno na karcie: „Wdróż 1.2.1 teraz”. Błąd z #508 nie występuje w kodzie 1.1.0.
- Kopia: `/root/mcp-backup-20261228T065502Z/revagy-mcp`. Restart 06:55:02.
- Po nim: `serverInfo.version` 1.2.1, 6 narzędzi, `server/discover` z 2026-07-28, GET 405, obcy Origin 403, strona 200,
  0 awaryjnych restartów, brak błędów w dzienniku. Nginx, plik usługi i wydanie strony bez zmian.
- Zostaje osobno, za zgodą: `supportedProtocolVersions` w `mcp.json` i wpis w rejestrze MCP (`deploy/MCP-ZDALNY.md`).

## Wycofanie
Serwer: przywrócić katalog z kopii i zrestartować `revagy-mcp`. Repo: revert PR.
