---
id: T-20261226-344
title: Szybsze przejścia między podstronami (#344)
channel: pm-local
requested_by: owner
status: wdrozone (PR #499 e969640; nginx 27.12.2026 20:37)
created: 2026-12-26
updated: 2026-12-27
branch: agent/spekulacje-344
base: main (23d2fd8)
---

# T-20261226-344 — Szybsze przejścia między podstronami (#344)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00). Bez scalania i wydania.

Plan: komentarz w issue #344, wariant A (plik reguł i nagłówek nginx, CSP bez zmian).

## Zmiana

- `public/speculationrules.json`: Chrome i Edge pobierają HTML podstrony po najechaniu na odnośnik. Tylko strona główna,
  `/en/` i `*.html`, bez adresów z parametrami, `/api/` i plików. Bez `prerender`, więc statystyki i zgody bez zmian.
- `deploy/nginx/revagy.pl.conf`: nagłówek `Speculation-Rules` tylko przy HTML, typ pliku reguł. Opis w `deploy/nginx/README.md`.
- Wzorzec z planu (`/*\?*`) po cichu wyłączał wszystkie odnośniki; poprawny jest `/*\?(.+)`, pilnuje tego test.

## Testy (Linux, Node 26.15.1, na main 23d2fd8)

Build, check:dist 6/6, lint, typecheck, test:tools 551/551, test:nginx 341/341. Chrome 159 na lokalnym serwerze z CSP z repo:
po najechaniu jedno żądanie `Sec-Purpose: prefetch` o HTML, po kliknięciu strona bez ponownego pobierania, 0 naruszeń CSP.

## Wdrożenie (27.12.2026, 20:37 CET)

Zgoda właściciela: 27.12.2026, 19:36 UTC („Tak, wgraj konfigurację nginx z PR 499 przez SSH”), tylko na ten plik.

- Plik na hoście przed zmianą zgodny z PR #453 (`880e3f4a…`), po zmianie z PR #499 (`4b35e42b…`): 17 linii dodanych, 0 usuniętych.
- `nginx -t` OK, reload, usługi `active`. Kody 17 adresów (strona, `stats`, podgląd, domeny współdzielone) bez zmian.
- Nagłówek na `/`, `/dla-firm.html`, `/en/`; brak na CSS i 404; `/speculationrules.json` `200`, `application/speculationrules+json`.
- Chromium na produkcji: po najechaniu na odnośnik podstrona pobrana, po kliknięciu użyta z pobrania (odpowiedź po 2 ms).
- Skutek uboczny: liczby odsłon w raporcie z logów `/logi/` wzrosną, Matomo bez zmian.

## Wycofanie

```sh
sudo cp -p /etc/nginx/sites-available/revagy.pl.conf.bak-20261227T193726Z /etc/nginx/sites-available/revagy.pl.conf \
  && sudo nginx -t && sudo systemctl reload nginx
```
