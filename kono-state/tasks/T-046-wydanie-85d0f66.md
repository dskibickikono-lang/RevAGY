---
id: T-046
title: Wydanie main 85d0f66 na revagy.pl (PR #61 — T-045 wydajność, WCAG, agent-demo POLPAK)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-29
updated: 2026-11-29
branch: kono-state/t046-wydanie-85d0f66
base: main (85d0f66)
depends_on: PR #61 (85d0f66, T-045)
sha: 85d0f668cca0681db3226e6b5606c35020d39257
decisions: [D-027, D-032, D-057]
---

# T-046 — Wydanie `85d0f66` na revagy.pl

Zgoda właściciela 29.11.2026 („Wdrażać koniecznie” po otwarciu PR #61 i zielonym CI + Lighthouse).
Procedura według `deploy/PROMPT-AGENT-VPS.md`, fazy 0, 1, 3 i 4, wykonana na VPS przez agenta.

## Zakres wydania

- **PR #61 (`85d0f66`, T-045, D-057):**
  - przycisk wstrzymania filmu pulpitu (`#dashboard-video`, `.film-toggle.card-toggle`, WCAG 2.2.2);
  - optymalizacja wydajności `index.html` (preload krojów i plakatów z `fetchpriority="high"`/`"low"`, `requestAnimationFrame` w `app.js`, próg Lighthouse `index.html` `65` → `80`);
  - domknięcie audytu WCAG `color-contrast` (`.js-motion .reveal { opacity: 0 }`, przygaszenie `.story-step` per element; Dostępność 100/100 na wszystkich 6 stronach);
  - przerenderowanie filmu `agent-demo` z „POLPAK Sp. z o.o.” zamiast „Stalmet Sp. z o.o.” (D-027, D-032).

## Wydanie poprzednie

- `current` wskazywał `releases/f81e13f706fedeaf3e09ac4f407c6dc5ce1de120` (T-044).
- Manifest `manifests/f81e13f706fedeaf3e09ac4f407c6dc5ce1de120.sha256` był na serwerze, Faza 2 (`--init-manifest`) pominięta.

## Artefakt

- CI na `main`: [run 46313963789](https://github.com/dskibickikono-lang/RevAGY/actions/runs/46313963789),
  artefakt `revagy-dist-85d0f668cca0681db3226e6b5606c35020d39257`.
- `sha256sum -c SHA256SUMS`: OK dla manifestu i paczki.
- Suma manifestu: `4c5f92e199ffe392972c1ef0a9bc94bb219589c341f589a0439736ad30bc88af` (zgodna z PR #61).
- Suma paczki: `30585d02c6edd138f0bb1b7517cafd60233d7640a1b5c41329b8a32dc33cd613`.

## Różnica manifestów `f81e13f` → `85d0f66`

76 plików w obu manifestach (0 dodanych, 0 usuniętych, 19 zmienionych, 57 bez zmian):

- 2 zasoby: `assets/css/styles.css` (`b141e5be` → `14d58b56`), `assets/js/app.js` (`7dacc552` → `1dba11f0`);
- 3 pliki filmu: `assets/video/agent-demo.jpg` (`cfadd0d2` → `278efb80`), `assets/video/agent-demo.webm` (`bcb5fb8f` → `8fa4b48b`), `assets/video/agent-demo.mp4` (`bb7b4a16` → `c8fd0f77`);
- 14 stron HTML (nowe skróty `?v=` zasobów, a w `index.html` dodatkowo preloady, przycisk `dashboard-video` i skróty `agent-demo`).

## Publikacja (29.11.2026)

```
sudo sh deploy/wydanie.sh <dist> 85d0f668cca0681db3226e6b5606c35020d39257 f81e13f706fedeaf3e09ac4f407c6dc5ce1de120 \
  <manifest> 4c5f92e199ffe392972c1ef0a9bc94bb219589c341f589a0439736ad30bc88af
```

- Wynik: „Aktualne wydanie: `/var/www/revagy.pl/releases/85d0f668cca0681db3226e6b5606c35020d39257`”, potem `sync`.
- `diff -qr <dist> /var/www/revagy.pl/current`: brak różnic.
- Bez zmian w nginx, Caddy, Docker i CSP; usługi nie były przeładowywane.

## Kontrola po wydaniu

- Kontrole HTTP z Fazy 0 identyczne przed i po: przekierowania `http://` i `www` (`301`), `/` `200` z tymi samymi
  nagłówkami CSP, HSTS, `nosniff`, `cache-control`; polityka `200`, `/nie-istnieje` `404`, `/.git/config` `403`;
  `stats.revagy.pl`: `/` `200`, `/matomo.js` `200`.
- Żywa weryfikacja zmian T-045 na `https://revagy.pl/`:
  - `data-video-pause="dashboard-video"` obecny, `fetchpriority="high"` obecny, `agent-demo.jpg?v=278efb80` obecny;
  - `assets/video/agent-demo.mp4` i `.webm` odpowiadają `206` na `Range: bytes=0-1023`, `agent-demo.jpg` → `200`.
- `node tools/check-produkcja.cjs`: `KONTROLA PRODUKCJI https://revagy.pl: OK, 33 sprawdzeń; nagłówki zgodne z deploy/nginx/revagy-naglowki.conf.`
- Usługi `caddy`, `nginx` i `docker` aktywne (`active`).

## Wycofanie

Nie było potrzebne. Gdyby było:
`sudo sh deploy/wydanie.sh --rollback f81e13f706fedeaf3e09ac4f407c6dc5ce1de120 85d0f668cca0681db3226e6b5606c35020d39257`
(katalog `releases/f81e13f…` i jego manifest są na serwerze).
