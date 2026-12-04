---
id: T-055
title: Wydanie main 7e2143f na revagy.pl (PR #73 T-053 nawigacja, PR #78 T-054)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-04
updated: 2026-12-04
branch: claude/project-thread-cqgc7i
base: main (7e2143f)
depends_on: PR #73 (T-053), PR #78 (7e2143f, T-054)
sha: 7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80
---

# T-055 — Wydanie `7e2143f` na revagy.pl

Zgoda właściciela 04.12.2026 w wątku projektu (SSH na serwer Hetzner i deploy `main`).
Procedura według `deploy/PROMPT-AGENT-VPS.md` (fazy 0, 1, 3 i 4). Bez zmian w Caddy, nginx, Dockerze i Matomo.

## Artefakt

- CI na `main`: [run 47376190849](https://github.com/dskibickikono-lang/RevAGY/actions/runs/47376190849), artefakt `revagy-dist-7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80`.
- `sha256sum -c SHA256SUMS`: OK.
- Suma manifestu: `31673cb83581415dcc7160185be06be3aa2d95da06b0c97fb548e48b260b7b5b`.
- Suma paczki `.tar.gz`: `102577ecf172f9d6b2ba4f6b1b998f7aecbbd43b6eac1dc4d649f4807e0b9603`.
- Build z `PUBLIC_TURNSTILE_SITEKEY` (zmienna repo): klucz obecny w `kontakt.html`.

## Różnica manifestów `4996f02` → `7e2143f`

- **Dodany (`1`):** `assets/js/nav.js` (sha256 `1e471b0f…31c70`).
- **Zmienione (`22`):** `19` plików HTML/MD/TXT stron (m.in. `index.html`, `kontakt.html`, `404.html`, podstrony branżowe i poradniki, `llms-full.txt`, `wdrozenia.html.md`), `assets/css/styles.css`, `assets/js/app.js`, `assets/js/analytics.js`.
- Zakres zgodny z PR #73 (nowa nawigacja na wszystkich stronach) i PR #78.

## Publikacja (04.12.2026, 18:08 CET)

- Backup bieżącego wydania przed przełączeniem: `~/revagy-backup/release-4996f02758d2e13e7bec13d13c266b1801950d4e-20261204-180828.tar.gz` (katalog wydania + manifest).
- `sudo sh deploy/wydanie.sh <dist> 7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80 4996f02758d2e13e7bec13d13c266b1801950d4e <manifest> 31673cb8…b7b5b`
- `readlink -f /var/www/revagy.pl/current` → `/var/www/revagy.pl/releases/7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80`.
- `diff -qr <dist> /var/www/revagy.pl/current`: `0` różnic.

## Kontrola po wydaniu

- `node tools/check-produkcja.cjs https://revagy.pl`: `OK, 33 sprawdzeń; nagłówki zgodne z deploy/nginx/revagy-naglowki.conf`.
- `200`: `/`, `/kontakt.html`, `/polityka-prywatnosci.html`, `/agenci-ai.html`, `/dla-firm.html`, `/finanse.html`, `/kadry-i-place.html`, `/sprzedaz.html`, `/wdrozenia.html`, `/integracja-systemow.html`, `/produkcja-i-logistyka.html`.
- `/assets/js/nav.js`: `200` (przed wydaniem `404`), hash z produkcji zgodny z artefaktem; `index.html` ładuje `nav.js`.
- `/nie-istnieje`: `404`, `/.git/config`: `403`.
- `stats.revagy.pl/`: `401`, `/matomo.js`: `200`.
- `caddy`, `nginx`, `docker`: `active`.

## Wycofanie

```sh
sudo sh deploy/wydanie.sh --rollback 4996f02758d2e13e7bec13d13c266b1801950d4e 7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80
```

Poprzednie wydanie i jego manifest zostają w `releases/` i `manifests/`; dodatkowa kopia w `~/revagy-backup/`.
