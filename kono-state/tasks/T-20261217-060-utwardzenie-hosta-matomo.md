---
id: T-20261217-060
title: Utwardzenie hosta (#89), Matomo i MariaDB (#88), Caddy (#84)
channel: pm-local
requested_by: owner
status: zmergowane (PR #308, aa80735; sprostowanie #338 20.12.2026)
created: 2026-12-17
updated: 2026-12-20
branch: agent/utwardzenie-hosta-88-89
base: main (42a1b3b)
issue: "#88, #89, #84"
---

# T-20261217-060

Zlecenie właściciela 17.12.2026 (głosowo): „normalnie robimy”. Zgoda na odczyt przez SSH napisana przez
właściciela w wątku 17.12.2026 16:28 czasu lokalnego, dosłownie: „Zgadzam się na odczyt przez SSH na serwerze
skibiai, bez zmian.” Każda zmiana na hoście czeka na osobne „tak” w wątku. Bez kopii poza serwerem i bez
monitoringu dostępności (wykluczone przez właściciela).

## Odczyt hosta (17.12.2026, tylko odczyt)

Pełna tabela w `deploy/HOST.md`. W skrócie: SSH, zapora, porty, fail2ban dla SSH i automatyczne łatki są
w porządku. Braki:
1. Obrazy Matomo i MariaDB bez przypięcia (`matomo:5-apache`, `mariadb:11.4`); działają 5.14.2 i 11.4.13.
   Limit logów kontenerów już był (override na hoście, nie w repo).
2. Brak blokady zgadywania hasła Basic Auth (`stats`, `podglad`).
3. 34 pakiety bezpieczeństwa czekają, restart wymagany (jądro, libc, dbus); restart nie jest automatyczny.
4. Caddy: podwójny nagłówek `Server` (#84).

## Zmiany w repo (ten PR)

- `deploy/matomo/docker-compose.yml`: obrazy przypięte do skrótów działających dziś obrazów (bez zmiany wersji).
- `deploy/matomo/docker-compose.override.yml`: kopia pliku z hosta (limity pamięci i logów).
- `deploy/matomo/README.md`: procedura aktualizacji (rytm, kopia, kontrola, wycofanie).
- `deploy/fail2ban/revagy-nginx-auth.local`: jail na Basic Auth.
- `deploy/HOST.md`: baza utwardzenia i polecenia kontrolne.
- `deploy/caddy/`: wzorzec zgodny z hostem (`log { output discard }`), wynik porównania w README.

## Zmiany na hoście (każda po „tak” właściciela)

Zgoda właściciela w wątku 17.12.2026 17:04: „Robi a b i C”. Wykonane 17.12.2026 ok. 17:06 czasu lokalnego:

- [x] A. Matomo: przypięty `docker-compose.yml` na hoście. Kopia `docker-compose.yml.przed-20261217T160546Z`.
  Wynik: db `healthy`, Matomo 5.14.2, MariaDB 11.4.13, `matomo.js` 200.
- [x] B. fail2ban: jail `revagy-nginx-auth` (`/etc/fail2ban/jail.d/revagy-nginx-auth.local`), aktywny, czyta
  `stats.error.log` i `podglad-error.log`. Wycofanie: usunąć plik, `systemctl reload fail2ban`.
- [x] C. Caddy: `header -Server` i `header_down -Server` w dwóch blokach REVAGY. Kopia
  `Caddyfile.przed-header-server-20261217T160635Z`, `caddy validate` OK. Wynik: `revagy.pl` 200,
  `stats/matomo.js` 200, `podglad` 401 (hasło), zero nagłówków `server:`, CSP i HSTS są; inne strony na hoście 200.
- [ ] D. Łatki bezpieczeństwa i restart serwera (dotyka innych usług na hoście; termin właściciela).
