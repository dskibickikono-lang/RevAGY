---
id: T-20261220-030
title: Skill projektowy matomo-analityka (Reporting API, tylko odczyt)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-20
updated: 2026-12-20
branch: agent/skill-matomo
base: main
---

# T-20261220-030 — skill `matomo-analityka`

Zlecenie właściciela 20.12.2026 (głosowo): skill tylko dla RevAGY do analiz ruchu, SEO, kliknięć i wniosków
z Matomo (`stats.revagy.pl`), na podstawie oficjalnej dokumentacji Reporting API; klucz z `.env`, przetestować.

## Zakres

- `.claude/skills/matomo-analityka/SKILL.md` — zasady (sekrety tylko z `.env`, tylko odczyt, bez danych
  osobowych), przepisy analiz SEO i zachowań, mapa zdarzeń z `public/assets/js/analytics.js`.
- `scripts/matomo.py` — klient bez zależności: POST z `token_auth` w treści, Basic Auth bramki nginx,
  biała lista metod `Moduł.get…`, polecenia `sprawdz`, `raport --dni N`, `api`.
- `references/metody-api.md` — ściąga parametrów i metod z developer.matomo.org.

## Stan dostępu (20.12.2026)

- `.env` ma `MATOMO_API_KEY` (32 znaki). Brak danych bramki nginx „REVAGY statystyki” (`location /` w
  `deploy/nginx/revagy.pl.conf` obejmuje też `index.php?module=API`): każde zapytanie kończy się HTTP 401
  przed Matomo. Potrzebne `MATOMO_BASIC_USER` i `MATOMO_BASIC_PASSWORD` w lokalnym `.env` (właściciel).
- Bez SSH i bez zmian na serwerze.

## Test

- 20.12.2026: `sprawdz` → 401 z bramki (oczekiwane bez danych bramki); `api SitesManager.addSite` odrzucone
  przez białą listę; komunikaty bez wartości sekretów.
- Test na danych z 30 dni: po dopisaniu danych bramki do `.env` (wynik dopisać tutaj).

## Zależności poza zakresem

- `.env.example`: dopisać nazwy `MATOMO_API_KEY`, `MATOMO_BASIC_USER`, `MATOMO_BASIC_PASSWORD` (bez wartości).
- `CLAUDE.md`: wiersz skilla w tabeli „Skille projektowe”.
