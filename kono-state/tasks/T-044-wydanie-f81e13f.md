---
id: T-044
title: Wydanie main f81e13f na revagy.pl (PR #58, PR #59 — filmy F7 i F8)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-29
updated: 2026-11-29
branch: kono-state/t044-wydanie-f81e13f
base: main (f81e13f)
depends_on: PR #58 (40888e5, T-042), PR #59 (f81e13f, T-043)
sha: f81e13f706fedeaf3e09ac4f407c6dc5ce1de120
decisions: [D-022, D-032]
---

# T-044 — Wydanie `f81e13f` na revagy.pl

Zgoda właściciela 29.11.2026 (code review PR #58 i PR #59, scalenie PR #59 i wydanie na produkcję).
Procedura według `deploy/PROMPT-AGENT-VPS.md`, fazy 0, 1, 3 i 4, wykonana na VPS przez agenta.

## Zakres wydania

- **PR #58 (`40888e5`, T-042):** etap filmowy F7 — animowany film w miejscu na film strony `/kadry-i-place.html`
  (`assets/video/kadry-i-place.{mp4,webm,jpg}`, usunięty `kadry-i-place-kadr.jpg`, `VideoObject` w JSON-LD).
- **PR #59 (`f81e13f`, T-043):** etap filmowy F8 — animowany film w miejscu na film strony `/sprzedaz.html`
  (`assets/video/sprzedaz.{mp4,webm,jpg}`, usunięty `sprzedaz-kadr.jpg`, `VideoObject` w JSON-LD).

## Wydanie poprzednie

- `current` wskazywał `releases/1454c57a0a628fcac79580eca2dd68f5b3416531` (T-041).
- Manifest `manifests/1454c57a0a628fcac79580eca2dd68f5b3416531.sha256` był na serwerze, Faza 2 (`--init-manifest`) pominięta.

## Artefakt

- CI na `main`: [run 46243741393](https://github.com/dskibickikono-lang/RevAGY/actions/runs/46243741393),
  artefakt `revagy-dist-f81e13f706fedeaf3e09ac4f407c6dc5ce1de120`.
- `sha256sum -c SHA256SUMS`: OK dla manifestu i paczki.
- Suma manifestu: `db84f67191b648c677cd6b36ff1bf4facf39c561691f5158176e86ec046484c1` (zgodna z PR #59).
- Suma paczki: `05001518a3e3d5a0282b06c4491a511a95dd44b435d37d37d16b7242a3fc420c`.

## Różnica manifestów `1454c57` → `f81e13f`

72 pliki → 76 plików (6 dodanych, 2 usunięte, 2 zmienione, 68 bez zmian):

- 6 dodanych: `assets/video/kadry-i-place.webm`, `assets/video/kadry-i-place.mp4`, `assets/video/kadry-i-place.jpg`,
  `assets/video/sprzedaz.webm`, `assets/video/sprzedaz.mp4`, `assets/video/sprzedaz.jpg`;
- 2 usunięte: `assets/video/kadry-i-place-kadr.jpg`, `assets/video/sprzedaz-kadr.jpg`;
- 2 zmienione: `kadry-i-place.html`, `sprzedaz.html`.

Strona główna (`index.html`), arkusze CSS, skrypty JS i pozostałe podstrony bez zmian.

## Publikacja (29.11.2026)

```
sudo sh deploy/wydanie.sh <dist> f81e13f706fedeaf3e09ac4f407c6dc5ce1de120 1454c57a0a628fcac79580eca2dd68f5b3416531 \
  <manifest> db84f67191b648c677cd6b36ff1bf4facf39c561691f5158176e86ec046484c1
```

- Wynik: „Aktualne wydanie: `/var/www/revagy.pl/releases/f81e13f706fedeaf3e09ac4f407c6dc5ce1de120`”, potem `sync`.
- `diff -qr <dist> /var/www/revagy.pl/current`: brak różnic.
- Bez zmian w nginx, Caddy, Docker i CSP; usługi nie były przeładowywane.

## Kontrola po wydaniu

- Kontrole HTTP z Fazy 0 identyczne przed i po: przekierowania `http://` i `www` (`301`), `/` `200` z tymi samymi
  nagłówkami CSP, HSTS, `nosniff`, `cache-control`; polityka `200`, `/nie-istnieje` `404`, `/.git/config` `403`;
  `stats.revagy.pl`: `/` `200`, `/matomo.js` `200`.
- Strony z nowymi filmami:
  - `/kadry-i-place.html`: `200`, `<video>` obecny, `VideoObject` obecny; `kadry-i-place.mp4` i `.webm` odpowiadają `206`
    na `Range: bytes=0-1023`, `kadry-i-place.jpg` → `200`, stary `kadry-i-place-kadr.jpg` → `404`.
  - `/sprzedaz.html`: `200`, `<video>` obecny, `VideoObject` obecny; `sprzedaz.mp4` i `.webm` odpowiadają `206`
    na `Range: bytes=0-1023`, `sprzedaz.jpg` → `200`, stary `sprzedaz-kadr.jpg` → `404`.
- `node tools/check-produkcja.cjs`: `KONTROLA PRODUKCJI https://revagy.pl: OK, 33 sprawdzeń; nagłówki zgodne z deploy/nginx/revagy-naglowki.conf.`
- Usługi `caddy`, `nginx` i `docker` aktywne (`active`).

## Wycofanie

Nie było potrzebne. Gdyby było:
`sudo sh deploy/wydanie.sh --rollback 1454c57a0a628fcac79580eca2dd68f5b3416531 f81e13f706fedeaf3e09ac4f407c6dc5ce1de120`
(katalog `releases/1454c57…` i jego manifest są na serwerze).
