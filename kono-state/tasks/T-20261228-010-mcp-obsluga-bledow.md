---
id: T-20261228-010
title: Serwer MCP 1.2.1, obsługa błędów (#508)
channel: pm-local
requested_by: owner
status: w-przegladzie (PR #646)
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

## Wdrożenie (po merge)
`deploy/MCP-ZDALNY.md`, „Podmiana kodu na wersję 1.2.1”. Wydanie strony nie zawiera tej zmiany.

## Wycofanie
Serwer: przywrócić katalog z kopii i zrestartować `revagy-mcp`. Repo: revert PR.
