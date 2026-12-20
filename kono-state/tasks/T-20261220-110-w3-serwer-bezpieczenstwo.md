---
id: T-20261220-110
title: W3 — serwer i bezpieczeństwo (#354 #121 #91 #359 #360 #349 #355 #357 #335)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-20
updated: 2026-12-20
branch: agent/w3-serwer-a (część A), agent/w3-serwer-b (część B)
base: main
---

# T-20261220-110 — W3: serwer i bezpieczeństwo

Zlecenie: właściciel 20.12.2026 17:33 lokalnie („Tak” na uruchomienie paczki W3 z
`/mnt/project-files/backlog-priorytety/2026-12-20-propozycja-wydan.md`). Najpierw plan, kod po akceptacji.

## Zakres wątku

`deploy/`, wzorce nginx/Caddy, `public/.well-known/`, `tools/test-nginx*`, `tools/test-wydanie*`, ta karta i notatka.
Bez SSH, wdrożeń, zmian na hoście i merge. Bez monitoringu dostępności i kopii zapasowych.

## Plan

`kono-state/notes/2026-12-20-plan-w3-serwer.md` (część A w zakresie, część B wymaga poszerzenia zakresu, 3 decyzje).

## Akceptacja

Właściciel 20.12.2026 18:04 lokalnie: „Tak, z rekomendacjami” (raporty CSP do własnego logu nginx, brotli w nginx,
część B w tym wątku). Koordynator poszerzył zakres o część B (bez `tools/validate-dist.cjs` do scalenia PR 410)
i o `tools/tests/check-produkcja.test.cjs` (lista nagłówków).

## Wynik

- Plan: PR #411 (scalony, d8f13c6).
- Część A: gałąź `agent/w3-serwer-a` (PR 411 scalony przed kodem, więc nowa gałąź bez force-push).
  Dopisane na prośbę koordynatora: `/wdrozenia` i `/wdrozenia/` → 301 `/wdrozenia.html` (katalog z PR 410).
  Testy na Linuksie (Ubuntu 24.04, nginx 1.24, moduł brotli, Caddy 2.6.2): `sh tools/test-nginx.sh` 299/299,
  bez modułu brotli 280/280; `node tools/test-wydanie.cjs` 24/24; `sh tools/test-matomo-kopia.sh` 9/9;
  `node --test tools/tests/check-produkcja.test.cjs` 3/3; shellcheck -S warning (deploy/**/*.sh, tools/test-*.sh) i ruff czyste.
- Nic nie wdrożone. Po merge „Kontrola produkcji” czerwona do wydania (nowe nagłówki we wzorcu).
- Część B: osobny PR (uzupełnić).

