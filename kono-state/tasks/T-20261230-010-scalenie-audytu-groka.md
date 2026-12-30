---
id: T-20261230-010
title: Weryfikacja i scalenie pięciu PR-ów z nocnego audytu Groka (#659–#663)
channel: pm-local
requested_by: owner
status: zmergowane (PR #659–#663, ab3ec7b)
created: 2026-12-30
updated: 2026-12-30
branch: skibiai/project-thread-d98gul (tylko ta karta)
base: main (0a00bac)
sha: ab3ec7b (main po scaleniu)
---

# T-20261230-010 — Scalenie PR-ów z nocnego audytu

Zlecenie: właściciel 30.12.2026, „Sprawdz co zrobił i po weryfikacji scal” (#659–#663). Zgoda dotyczy tylko tych
pięciu PR-ów, bez wydania i bez zmian na serwerze.

## Co scalono

| PR | SHA gałęzi | Merge | Zakres |
|---|---|---|---|
| #659 | 7125a0d | 7ac4073 | statusy kart, spis notatek, instrukcja pomiaru bloga |
| #660 | 0408a8f | 6b13e03 | nieużywany szablon nginx, stare opisy i komentarze CI |
| #661 | aa163b9 | 181d462 | skill matomo-analityka: spis i nieaktualne odwołania |
| #662 | 3566b5e | c0cf57e | martwy kod i komentarze w `src/` i `public/` |
| #663 | d4d4652 | ab3ec7b | nieczytane pola w `tools/` i `integrations/` |

## Kontrole (Linux, Node 26.15.1, wszystkie pięć razem na 0a00bac)
- Drzewo po scaleniu jest identyczne z przetestowanym.
- `dist/` przed i po: 356 plików, HTML bez zmian poza `?v=`; różnią się tylko `podstrony.css`, `wiedza.css` i `app.js`.
- check:dist 6/6; test:tools 493 zielone, 0 błędów, 9 pominiętych; typy i lint bez błędów;
  test:deploy 24/24; test:form 26 grup OK. Testu dymnego i nginx lokalnie nie uruchamiano.
- CI na main ab3ec7b: „CI gotowe” zielone (30.12.2026).
- 53 statusy z usuniętej tabeli w `tasks/README.md` zgadzają się z nagłówkami kart.

## Zostaje
- `deploy/PROMPT-AGENT-VPS.md` nadal opisuje panel Matomo za hasłem nginx (401); od T-20261224-010 jest 200.
- Wydanie na revagy.pl: osobna zgoda właściciela.

## Wycofanie
`git revert -m 1` wybranego merge'a. Bez zmian danych i serwera.
