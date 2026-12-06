---
id: T-20261206-007
title: Paczka D — serwer i nagłówki (tylko repo)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-06
updated: 2026-12-06
branch: agent/serwer-naglowki
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/171, https://github.com/dskibickikono-lang/RevAGY/pull/174, https://github.com/dskibickikono-lang/RevAGY/pull/176, https://github.com/dskibickikono-lang/RevAGY/pull/177
sha: df510f5, 066e26c, 8027c74, cfd03eb
---

# T-20261206-007 — Paczka D: serwer i nagłówki

## Cel
Paczka D z `kono-state/notes/2026-12-06-nastepny-pakiet-backlogu.md`: zmiany konfiguracji serwera w repo, bez SSH,
bez zmian na hoście i bez wydania. Zlecenie właściciela 06.12.2026 14:21 UTC+1 („Podgoń pracę…”).

## PR-y (merge: właściciel)
| PR | Issue | Gałąź @ SHA | Pliki | Testy (Linux, kontener) |
|---|---|---|---|---|
| #171 ✓ scalony 47ebef8 | #92 | `agent/serwer-naglowki-security-txt` @ df510f5 | `public/.well-known/security.txt`, `tools/test-nginx.sh` | build + validate-dist OK, check:dist 4/4, test-nginx 105/105 |
| #174 ✓ scalony ce8fa8a | #121, #122, #91 (część) | `agent/serwer-naglowki-nginx` @ 066e26c | `deploy/nginx/revagy.pl.conf`, `tools/test-nginx.sh` | test-nginx 129/129, próba odwrotna 5 błędów |
| #176 ✓ scalony 01b7242 | #84 | `agent/serwer-naglowki-caddy` @ 8027c74 | `deploy/caddy/revagy.caddy`, `deploy/caddy/README.md`, `tools/test-nginx.sh` | z Caddy 2.6.2 110/110, bez Caddy 102/102 |
| #177 czeka (przegląd: CHANGES) | #90, #95 (część) | `agent/serwer-naglowki-wydanie` @ cfd03eb | `deploy/wydanie.sh` | test:deploy 16/16; 7 nowych testów 23/23 poza repo |

PR-y #171, #174, #176 łączą się ze sobą i z #170 bez konfliktów (git merge-tree).

## Otwarte
- #177: przegląd wymaga testów `--prune` i blokady w repo; decyzja właściciela na karcie w wątku (dopisać testy albo wyjąć `--prune`).
  Przed pierwszym wydaniem tą wersją: `stat -c '%U:%G %a' /var/www/revagy.pl` (oczekiwane root:root 755).
- 7 testów `--prune` i utwardzeń nie jest w `tools/test-wydanie.cjs` (edycja zablokowana w sesji); kod w plikach projektu
  `serwer-naglowki/testy-wydanie-90-do-dopisania.cjs.txt`.
- #91: HSTS `includeSubDomains` czeka na potwierdzenie właściciela, że każda subdomena ma HTTPS; raporty CSP czekają na wybór odbiorcy.
- #95: atestacja w `ci.yml` (paczka A), krok runbooka z porównaniem sumy skryptu.
- #84: wzorzec Caddy trzeba porównać z `/etc/caddy/Caddyfile` (lista w `deploy/caddy/README.md`).

## Wydanie konfiguracji (osobna pisemna zgoda właściciela)
1. Kopie: `/etc/nginx/sites-available/revagy.pl.conf`, `/etc/caddy/Caddyfile`.
2. nginx (#174): nowy `revagy.pl.conf`, `nginx -t`, `systemctl reload nginx`.
3. Caddy (#176): porównanie z hostem, `revagy.caddy` + `import`, `caddy validate`, `systemctl reload caddy`.
4. Strona (#171) i skrypt (#177): zwykłe wydanie z main.
5. Kontrola GET/HEAD: `/assets/css/styles.css?v=…` (immutable), `/agenci-ai` (301), `/.well-known/security.txt` (200), brak `server:`, HSTS na `stats/logi/`.
Wycofanie: przywrócenie kopii z pkt 1 + `nginx -t`/`caddy validate` + reload; strona: `wydanie.sh --rollback`.
