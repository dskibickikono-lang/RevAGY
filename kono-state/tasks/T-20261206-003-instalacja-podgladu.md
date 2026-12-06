---
id: T-20261206-003
title: Instalacja podglądu PR na serwerze (podglad.revagy.pl)
channel: pm-local
requested_by: owner
status: wykonana
created: 2026-12-06
updated: 2026-12-06
branch: agent/instalacja-podgladu
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/168
sha: 5f05b79
---

# T-20261206-003 — Instalacja podglądu PR na serwerze (podglad.revagy.pl)

## Cel
Uruchomienie podglądu PR z `deploy/PODGLAD.md` (main `6e0f810`, PR #167, karta `T-20261206-002`) na serwerze skibiai.
Zgoda właściciela w wątku instalacji: „Zgoda na instalację podglądu PR na skibiai według planu” (06.12.2026 11:44 UTC+1).
DNS `podglad.revagy.pl` → 65.108.208.163 ustawił właściciel (06.12.2026 10:24 UTC+1).

## Co zrobiono na serwerze (06.12.2026, 11:47–12:12 UTC+1)
- Odczyt stanu: Ubuntu 24.04.5, nginx 1.24.0, Caddy 2.6.2 (`/etc/caddy/Caddyfile`), Python 3.12.3, nginx na 127.0.0.1:8092.
- Backup: `/root/podglad-backup-20261206T104756Z/` (Caddyfile, lista `sites-enabled`, `nginx -T`, nagłówki revagy.pl przed instalacją)
  oraz kopia `/etc/caddy/Caddyfile.przed-podglad-20261206T104756Z`.
- Konto `revagy-podglad` (systemowe, bez powłoki), katalog `/var/www/podglad.revagy.pl` (właściciel to konto).
- Pliki z main 1:1 (sumy SHA-256 zgodne z repo): `/usr/local/lib/revagy/podglad.py`,
  `/etc/nginx/sites-available/podglad.revagy.pl.conf` + dowiązanie w `sites-enabled`,
  `/etc/systemd/system/revagy-podglad.service`, `.timer`. `nginx -t` OK, reload nginx.
- Caddy: dopisany blok `podglad.revagy.pl` → `127.0.0.1:8092`, `caddy validate` OK, reload. Pozostałe bloki bez zmian.
  Certyfikat Let's Encrypt wystawiony (ważny do 06.03.2027).
- Sekrety wpisał właściciel: `/etc/revagy-podglad.env` (root:root 600, token tylko do odczytu),
  `/etc/nginx/revagy-podglad.htpasswd` (1 wpis; uprawnienia ustawione na root:www-data 640). Treść nieczytana.
- `revagy-podglad.timer` włączony (co 5 minut); pierwsze uruchomienie: API GitHub odpowiedziało, brak PR z etykietą,
  pokazana strona „brak aktywnego podglądu”.
- W repo GitHub dodana etykieta `podglad`.

Produkcja (`/var/www/revagy.pl`, vhost `revagy.pl.conf`, Matomo, bramka formularza) bez zmian.

## Wyniki kontroli (GET/HEAD, 06.12.2026 12:13 UTC+1)
| Kontrola | Wynik |
|---|---|
| `https://podglad.revagy.pl/` bez hasła | 401, `WWW-Authenticate: Basic` |
| `X-Robots-Tag` na podglądzie | `noindex, nofollow, noarchive`; `Cache-Control: no-store` |
| `https://podglad.revagy.pl/robots.txt` | 200, `Disallow: /` |
| `http://podglad.revagy.pl/` | 308 → https |
| `/api/kontakt` na podglądzie | bez hasła 401 (`return 404` kieruje na stronę błędu za hasłem); z hasłem 404 — pokrywa `npm run test:nginx`, ręcznie nie sprawdzano (brak hasła u agenta) |
| `https://revagy.pl/`, `/robots.txt`, `/wiedza.html` | 200, bez hasła, bez `X-Robots-Tag`, bez meta noindex |
| Nagłówki `https://revagy.pl/` przed i po | identyczne (diff na serwerze) |

## Wycofanie
Jednym poleceniem: `sudo bash /root/podglad-backup-20261206T104756Z/wycofaj.sh` (wyłącza timer, usuwa dowiązanie vhosta,
przywraca Caddyfile, walidacja i reload obu serwerów). Pełne wyłączenie: `deploy/PODGLAD.md`, sekcja „Wyłączenie”.

## Uwagi
- `analytics.js` i `clarity.js` na podglądzie odpowiadają pustym skryptem także bez hasła (`return 200` przed sprawdzeniem hasła); nic nie ujawniają.
- Uwagi z przeglądu PR #167 (CSP produkcji na vhoście podglądu, przekierowania z tokenem w `api()`, limit po rozpakowaniu) nie zostały poprawione; poza zakresem tej karty.
