---
id: T-20261224-010
title: Panel Matomo bez Basic Auth (stats.revagy.pl)
channel: pm-local
requested_by: owner
status: wdrozone (PR 453, f9d4838; serwer 25.12.2026 12:21)
created: 2026-12-24
updated: 2026-12-25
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

## Serwer (wykonane 25.12.2026)
Zgoda na SSH: karta w wątku 25.12 12:18; o 12:21 właściciel zdecydował, że 2FA włączy po zdjęciu hasła, nie przed.

- [x] plik na hoście zgodny z e42b789; kopia `/root/revagy.pl.conf.przed-20261225T112150Z`
- [x] odczyt: Matomo 5.14.2, blokada prób bez własnych ustawień (domyślna: 20 na 60 minut), `proxy_client_headers[]` =
  `HTTP_X_FORWARDED_FOR`, fail2ban aktywny
- [x] wgranie, `nginx -t`, reload 12:21:51 lokalnie (11:21:51 UTC), suma pliku zgodna z PR 453
- [x] kontrola: `/`, logowanie, `/matomo.js` = 200; `/logi/` i `podglad` = 401; siedem adresów wewnętrznych = 403; `revagy.pl` = 200
- [ ] pierwsza prawdziwa wizyta po zmianie widoczna w panelu
- [ ] właściciel włącza 2FA (25.12 12:19: 0 z 1 superużytkownika)
- Wycofanie: przywrócić kopię, `nginx -t`, reload.

## Osobno
- Matomo 5.14.4 (15.12.2026, „Various security improvements”): 24.12 brak oficjalnego obrazu Docker; aktualizacja osobnym PR.
