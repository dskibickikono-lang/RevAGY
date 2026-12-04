---
id: T-056
title: Pełny przegląd repozytorium (3 tory) i backlog w GitHub Issues
channel: pm-local
requested_by: owner
status: w-toku
pr: null
created: 2026-12-04
updated: 2026-12-04
branch: agent/review-backlog-card
base: main (e7000f1)
depends_on: T-055
decisions: []
---

# T-056 — Przegląd repozytorium i backlog

Właściciel 04.12.2026: wstrzymanie prac funkcjonalnych, pełny, wielodomenowy przegląd kodu i backlog
w GitHub Issues; co najmniej 30% pracy na UI/UX, wygląd, szybkość ładowania i dostępność.
Zadanie bez zmian w kodzie strony: wynikiem są issues z etykietami priorytetu (`P0`–`P3`) i obszaru.

## Tory

| Tor | Zakres | Issues |
|---|---|---|
| A | Kod i architektura: struktura Astro, model danych, JS klienta, build i zależności, narzędzia testowe `tools/`, CI, higiena repo i dokumentacja | (uzupełni tor A) |
| B | Bezpieczeństwo, wydanie, infrastruktura | (uzupełni koordynator) |
| C | UI/UX, wygląd, szybkość ładowania, dostępność, SEO | (uzupełni koordynator) |

## Zasady

- Bez duplikatów istniejących issues; #55, #56 i #75 odłożone przez właściciela, bez zmian.
- Bez issues sprzecznych z rejestrem decyzji (konflikt zgłaszany osobno).
- Przy okazji: karta T-054 uzupełniona o status `zmergowane` i SHA merge `7e2143f` (PR #78).

## Stan

- 2026-12-04: karta założona, tor A w toku.
