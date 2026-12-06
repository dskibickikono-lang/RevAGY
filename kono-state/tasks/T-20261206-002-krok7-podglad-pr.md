---
id: T-20261206-002
title: Krok 7: podgląd PR pod podglad.revagy.pl (część w repo)
channel: pm-local
requested_by: owner
status: zmergowane (6e0f810)
created: 2026-12-06
updated: 2026-12-06
branch: agent/krok7-podglad-pr
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/167
sha: f03ffba
---

# T-20261206-002 — Krok 7: podgląd PR pod podglad.revagy.pl (część w repo)

## Cel
Krok 7 planu (wariant 7a): część w repo dla podglądu PR pod `podglad.revagy.pl`. Zgoda właściciela na plan: „Tak” z 06.12.2026 09:45 czasu lokalnego w czacie projektu.

**Ten PR niczego nie uruchamia.** Nie było SSH, zmian w DNS, nginx, Caddy ani na serwerze. Instalacja to osobny krok za pisemną zgodą właściciela w wątku wydania (`deploy/PODGLAD.md`).

## Zmiany
- `deploy/nginx/podglad.revagy.pl.conf`: osobny vhost (hasło, `X-Robots-Tag: noindex, nofollow`, `robots.txt` z zakazem, `/api/` = 404, `analytics.js` i `clarity.js` zastąpione pustymi, bez pamięci podręcznej). Vhost produkcji bez zmian.
- `deploy/podglad.py` (Python 3, tylko biblioteka standardowa): wybiera otwarty PR z etykietą `podglad`, pobiera artefakt `revagy-dist-*` z zielonego CI tego commita, sprawdza SHA-256, odrzuca paczki wychodzące poza katalog, przełącza dowiązanie atomowo; bez etykiety pokazuje „brak aktywnego podglądu”. Forki pomijane. Token nie trafia do logów ani do magazynu plików po przekierowaniu.
- `deploy/systemd/revagy-podglad.service`, `.timer`: co 5 minut, osobne konto, zapis tylko w katalogu podglądu.
- `deploy/PODGLAD.md`: jak korzystać, lista kroków dla wątku wydania, wyłączenie.
- `tools/test-nginx.sh`: 16 nowych sprawdzeń vhosta podglądu i 2 potwierdzające, że produkcja jest bez zmian. `tools/tests/podglad.test.cjs`: 2 testy skryptu na atrapie API GitHub.
- `docs/jak-pracujemy.md`, `deploy/nginx/README.md`: po jednym akapicie.
- CI bez zmian (artefakt wydania już powstaje w każdym PR).

## Uwagi do przeglądu
- Artefakt w PR ma nazwę od SHA commita scalającego (`github.sha`), dlatego skrypt szuka go przez przebieg CI dla SHA czoła gałęzi, nie po nazwie.
- Na serwerze TLS kończy Caddy; plan z kroku 7 tego nie wymieniał, lista kroków w `PODGLAD.md` zawiera wpis Caddy.
- Nowa zależność na hoście: `python3` (jest w Ubuntu domyślnie; do potwierdzenia w wątku wydania).

## Testy (Linux, kontener)
- `npm run test:tools`: 316 testów, 315 OK, 0 błędów, 1 pominięty.
- `npm run test:nginx`: 102 z 102.
- `npm run test:deploy`: 16 z 16.
