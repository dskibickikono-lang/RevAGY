---
id: T-20261224-010
title: Panel Matomo bez Basic Auth (stats.revagy.pl)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-24
updated: 2026-12-24
branch: skibiai/project-thread-b5fubw
base: main (16e985c)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/453
---

# T-20261224-010 — panel Matomo bez Basic Auth

**Zlecenie:** właściciel, 24.12.2026 00:24 czasu lokalnego: „Wyłączcie Basic auth na stats.revagy.pl”. Plan zatwierdzony
na karcie tej samej nocy (kod i PR). Merge oraz wejście na serwer (SSH) to osobne zgody.

## Zmiany
- `deploy/nginx/revagy.pl.conf`, tylko `stats.revagy.pl`: panel bez Basic Auth, blokada plików wewnętrznych, limit prób
  logowania. Bez zmian: tracker, `/logi/` (nadal hasło), `podglad.revagy.pl`.
- `tools/test-nginx.sh`: nowe oczekiwania; opisy w `deploy/`; skill `matomo-analityka` wysyła `module=API` w adresie.

## Testy (Linux, 24.12.2026)
- `npm run test:nginx`: 336 z 336 (nginx 1.24, Caddy 2.6.2; brotli pominięte, brak modułu).
- Tymczasowe Matomo 5.14.2 za tym vhostem (http zamiast https): instalacja, logowanie, pulpit, dwa raporty,
  ustawienia ogólne i bezpieczeństwo konta bez żadnej odpowiedzi 4xx/5xx.

## Serwer (po merge, po trwającym wydaniu i po zgodzie na SSH)
- [ ] plik na hoście zgodny z repo sprzed zmiany; kopia
- [ ] odczyt: wersja Matomo, blokada prób logowania, `proxy_client_headers[]` = `HTTP_X_FORWARDED_FOR`
- [ ] wgranie, `nginx -t`, reload, kontrola kodów według `deploy/nginx/README.md`, nowa wizyta widoczna w panelu
- [ ] właściciel włącza 2FA
- Wycofanie: kopia pliku, `nginx -t`, reload.

## Osobno
- Matomo 5.14.4 (15.12.2026, „Various security improvements”): 24.12 brak oficjalnego obrazu Docker; aktualizacja osobnym PR.
