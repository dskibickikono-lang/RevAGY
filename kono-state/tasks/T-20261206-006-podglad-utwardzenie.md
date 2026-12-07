---
id: T-20261206-006
title: Utwardzenie podglądu PR (uwagi z przeglądu PR #167)
channel: pm-local
requested_by: owner
status: zmergowane (668039b)
created: 2026-12-06
updated: 2026-12-06
branch: agent/podglad-utwardzenie
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/170
sha: f637464
---

# T-20261206-006 — Utwardzenie podglądu PR (uwagi z przeglądu PR #167)

Numer zmieniony: w starszych PR i commitach (PR #170) ta karta występuje jako T-20261206-004.

## Cel
Nieblokujące uwagi z niezależnego przeglądu PR #167 (podgląd PR pod `podglad.revagy.pl`). Zlecenie właściciela
06.12.2026 14:21 czasu lokalnego: „Znajdź kolejne rzeczy do zrobienia w projekcie, zbierz je w pakiet i wystartuj sesje”.
Poprawka bezpieczeństwa, więc wg `docs/jak-pracujemy.md` od razu PR bez osobnego planu.

**Ten PR niczego nie zmienia na serwerze.** Bez SSH. Podmiana plików na skibiai to osobny krok za pisemną zgodą
właściciela w wątku wydania (lista w sekcji „Na serwerze po merge”).

## Zmiany
- `deploy/nginx/podglad.revagy.pl.conf`: dołączony `snippets/revagy-naglowki.conf` (ten sam plik co produkcja, bez
  zmian) zamiast własnych nagłówków. Podgląd ma teraz CSP i Permissions-Policy produkcji. Referrer-Policy zmienia się
  z `no-referrer` na produkcyjne `strict-origin-when-cross-origin`. Zostają `X-Robots-Tag` i `Cache-Control: no-store`.
- `deploy/podglad.py`:
  - `api()` nie idzie za przekierowaniami (token zostaje przy api.github.com; 301 = błąd w logu);
  - przebiegi tylko z workflow `ci.yml` (endpoint `actions/workflows/ci.yml/runs`) i dodatkowo sprawdzane: ścieżka
    workflow, SHA czoła, wynik `success`, repozytorium czoła = to repozytorium;
  - limity: suma plików po rozpakowaniu 1 GB, 20 000 wpisów, paczka w zipie 300 MB, SHA256SUMS 64 KB.
- `deploy/systemd/revagy-podglad.service`: `CapabilityBoundingSet=`, `PrivateDevices`, `RestrictAddressFamilies`,
  `Protect*` jądra, `RestrictNamespaces`, `LockPersonality`, `SystemCallArchitectures=native`, `UMask`, limit czasu 10 min.
- `deploy/PODGLAD.md`: sekcja „Aktualizacja po zmianie plików w repo”, zabezpieczenia, testy.
- Testy: `tools/tests/podglad.test.cjs` +2 (tylko `ci.yml`, brak przekierowań z tokenem, limity);
  `tools/test-nginx.sh` +11 sprawdzeń tylko w sekcji podglądu (CSP identyczny z produkcją, nagłówki raz, zachowanie bez hasła).

## Ocena: /api/ 401 i analityka bez hasła
Zostaje bez zmian, opisane w vhoście i w PODGLAD.md, przypięte testem. `/api/` bez hasła daje 401, bo 404 przechodzi
przez stronę błędu za hasłem; nic nie ujawnia. `analytics.js`/`clarity.js` bez hasła zwracają stałą pustą treść, a nie
plik z PR. Zmiana dałaby tylko kosmetykę kosztem dodatkowej konfiguracji.

## Poza zakresem (nie ruszane)
- Karta T-20261206-001 ma status „zmergowane” bez SHA (uwaga Reviewera).
- `tools/test-nginx.sh` jest wspólny z produkcją; zmieniona wyłącznie sekcja podglądu.

## Na serwerze po merge (wymaga pisemnej zgody właściciela)
- `deploy/nginx/podglad.revagy.pl.conf` → `/etc/nginx/sites-available/podglad.revagy.pl.conf`; `nginx -t`, `systemctl reload nginx`.
- `deploy/podglad.py` → `/usr/local/lib/revagy/podglad.py`.
- `deploy/systemd/revagy-podglad.service` → `/etc/systemd/system/`; `systemctl daemon-reload`, ręczny start usługi, `journalctl` bez błędów.
- `revagy-naglowki.conf` już jest w `/etc/nginx/snippets/` (produkcja), bez zmian. Timer, env, hasło, Caddy, DNS bez zmian.

## Testy (Linux, kontener)
- `node --test tools/tests/podglad.test.cjs`: 4 z 4.
- `npm run test:tools` (po buildzie): 318 testów, 317 OK, 0 błędów, 1 pominięty.
- `npm run test:nginx`: 113 z 113.
- `systemd-analyze verify` jednostek podglądu: bez uwag.
