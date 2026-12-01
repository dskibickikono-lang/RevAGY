---
id: T-050
title: Wydanie main e2218f0 na revagy.pl (PR #63 T-047, PR #64 T-048), vhost nginx (T-048 + T-029) i kopia zapasowa Matomo (T-029)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-01
updated: 2026-12-01
branch: kono-state/t050-wydanie-e2218f0
base: main (29feefa)
depends_on: PR #63 (0abdcbc, T-047), PR #64 (e2218f0, T-048), PR #40 (7b6fc4c, T-029)
sha: e2218f029f092313d315b32fc283f636356b0ac3
decisions: [D-011, D-013, D-025, D-036, D-041, D-047, D-050, D-055, D-058]
---

# T-050 — Wydanie `e2218f0` na revagy.pl + wdrożenie vhosta i kopii Matomo (`T-029`)

Zgoda właściciela 01.12.2026 („Tak i matowo też” po scaleniu PR #63, #64 i #65 do `main`).
Procedura wydania HTML według `deploy/PROMPT-AGENT-VPS.md` (fazy 0, 1, 3 i 4) oraz operacje serwerowe według `deploy/nginx/README.md` i `deploy/matomo/README.md`.

## Zakres wdrożenia

1. **Wydanie statyczne `e2218f0` (`T-047` PR #63 + `T-048` PR #64):**
   - pełna optymalizacja SEO/AEO strony głównej (`<title>`, `description`, spójne OG/Twitter, graf `Organization` + `OfferCatalog` + `WebSite` + `WebPage` + `FAQPage` + `VideoObject`, `aria-label` na 3 filmach, `data-llms-ignore` na makietach i taśmie logotypów, linki do poradników w `<Pytania>` i w stopce);
   - naprawa `llms-full.txt` (`72` → `0` pustych nagłówków, parytet `72/72` pytań FAQ, format tabel GFM, granice liniowe, `Identyfikator encji`, `Aktualizacja`);
   - `wejscie.js` na `404.html`, `kontakt.html` i `polityka-prywatnosci.html` (`S-04`);
   - Static Agentic Web: dynamiczna `dist/sitemap.xml`, `robots.txt` dla 14 botów AI, `13` luster `*.html.md` + `<link rel="alternate" type="text/markdown">`, `api-static/{facts,offerings,case-studies}.json`, `.well-known/{agent,mcp}.json`, `openapi.json`, `Article` na poradnikach (`L11`), `ContactPage`/`WebPage` + OG na `kontakt.html` i `polityka-prywatnosci.html` (`L12`).
2. **Wdrożenie vhosta Nginx (`/etc/nginx/sites-available/revagy.pl.conf` — `T-048` + `T-029`):**
   - `stats.revagy.pl`: publiczne wyłącznie `/matomo.js` i `/matomo.php`, panel Matomo `/` oraz `/logi/` za `.htpasswd` (`/etc/nginx/revagy-logi.htpasswd`), `server_tokens off`, HSTS na przekierowaniach i `www`;
   - obsługa `*.md` jako `text/markdown; charset=utf-8` (z `gzip_types`) oraz `/.well-known/*.json`, `/openapi.json`, `/api-static/*.json` jako `application/json; charset=utf-8` z `Access-Control-Allow-Origin: *` (`GET`/`HEAD`) i kompletem `snippets/revagy-naglowki.conf`.
3. **Kopia zapasowa Matomo (`T-029`):**
   - instalacja `/usr/local/bin/revagy-matomo-kopia.sh` (`root:root`, `0750`) i `/etc/cron.d/revagy-matomo-kopia` (`17 3 * * *`, `0644`);
   - pierwszy ręczny zrzut bazy oraz test odtworzenia w tymczasowym kontenerze `mariadb:11.4`.

## Wydanie poprzednie i artefakt

- Poprzednie wydanie: `releases/85d0f668cca0681db3226e6b5606c35020d39257` (`T-046`), manifest obecny w `/var/www/revagy.pl/manifests/85d0f668cca0681db3226e6b5606c35020d39257.sha256`.
- CI na `main`: [run 46545530340](https://github.com/dskibickikono-lang/RevAGY/actions/runs/46545530340), artefakt `revagy-dist-e2218f029f092313d315b32fc283f636356b0ac3`.
- `sha256sum -c SHA256SUMS`: OK.
- Suma manifestu: `41f621ff0c7667130184c33ac95e2a18bbc5de9d56cf92b903cf98cd08c20aea`.
- Suma paczki `.tar.gz`: `8e1a0c66aa57d469fb41f937d5041ac6e167aa3627ef769c6f2be3eeb6f8d8db`.

## Różnica manifestów `85d0f66` → `e2218f0`

`76` → `95` plików (`19` dodanych, `0` usuniętych, `18` zmienionych, `58` bez zmian — `assets/` w 100% bez zmian):

- **Dodane (`19`):** `13` luster `*.html.md`, `api-static/facts.json`, `api-static/offerings.json`, `api-static/case-studies.json`, `.well-known/agent.json`, `.well-known/mcp.json`, `openapi.json`.
- **Zmienione (`18`):** `14` stron HTML, `llms.txt`, `llms-full.txt`, `sitemap.xml`, `robots.txt`.

## Publikacja HTML (01.12.2026)

```sh
sudo sh deploy/wydanie.sh <dist> e2218f029f092313d315b32fc283f636356b0ac3 85d0f668cca0681db3226e6b5606c35020d39257 \
  <manifest> 41f621ff0c7667130184c33ac95e2a18bbc5de9d56cf92b903cf98cd08c20aea
```

- `readlink -f /var/www/revagy.pl/current` → `/var/www/revagy.pl/releases/e2218f029f092313d315b32fc283f636356b0ac3`.
- `diff -qr <dist> /var/www/revagy.pl/current`: `0` różnic.

## Aktualizacja Nginx i kopia Matomo (01.12.2026)

- Backup vhosta przed zmianą: `/etc/nginx/sites-available/revagy.pl.conf.bak-20261201T004759Z`.
- Plik `/etc/nginx/revagy-logi.htpasswd` zweryfikowany przed wdrożeniem (`-rw-r----- 1 root www-data`).
- `sudo nginx -t`: OK → `sudo systemctl reload nginx`: OK.
- Zainstalowano `/usr/local/bin/revagy-matomo-kopia.sh` (`0750`) i `/etc/cron.d/revagy-matomo-kopia` (`0644`).
- Pierwszy zrzut ręczny: `/var/backups/revagy-matomo/matomo-20261201T004817Z.sql.gz` (`1 289 740 B` przed kompresją, `369 839 B` skompresowany `.sql.gz`, `0600`).
- Próba odtworzenia w tymczasowym kontenerze `revagy-matomo-proba` (`mariadb:11.4`, kontener usunięty po teście):
  - liczba wizyt (`SELECT COUNT(*) FROM matomo_log_visit`): **`111`**,
  - ostatnia wizyta (`SELECT MAX(visit_last_action_time) FROM matomo_log_visit`): **`2026-11-30 20:03:26`**.

## Kontrola po wydaniu (`https://revagy.pl` i `https://stats.revagy.pl`)

- `node tools/check-produkcja.cjs https://revagy.pl`: `OK, 33 sprawdzeń; nagłówki zgodne z deploy/nginx/revagy-naglowki.conf`.
- `https://stats.revagy.pl/`: `401` (Basic Auth aktywny), `https://stats.revagy.pl/logi/`: `401`, `/matomo.js`: `200`, `/matomo.php`: `200`.
- `https://revagy.pl/index.html.md`: `HTTP/2 200`, `content-type: text/markdown; charset=utf-8`, `cache-control: no-cache`.
- `https://revagy.pl/.well-known/agent.json`, `.well-known/mcp.json`, `/openapi.json`, `/api-static/facts.json`: `HTTP/2 200`, `content-type: application/json; charset=utf-8`, `access-control-allow-origin: *`.
- `https://revagy.pl/llms-full.txt`: `0` pustych nagłówków `^#+\s*$`.
- `https://revagy.pl/.git/README.md`: `403`.
- Usługi `caddy`, `nginx` i `docker`: wszystkie `active`.

## Wycofanie i krok poza repozytorium

- Rollback wydania HTML (gdyby był potrzebny):
  `sudo sh deploy/wydanie.sh --rollback 85d0f668cca0681db3226e6b5606c35020d39257 e2218f029f092313d315b32fc283f636356b0ac3`
- Rollback vhosta Nginx: przywrócenie `/etc/nginx/sites-available/revagy.pl.conf.bak-20261201T004759Z`, `nginx -t`, `systemctl reload nginx`.
- **Otwarty punkt z T-029 dla właściciela:** kopia `/var/backups/revagy-matomo/` leży na dysku VPS; dla odporności na utratę serwera warto zsynchronizować ten katalog w drugie miejsce poza serwerem (według `deploy/matomo/README.md`).
