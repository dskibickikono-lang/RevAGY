---
id: T-056
title: Pełny przegląd repozytorium (3 tory) i backlog w GitHub Issues
channel: pm-local
requested_by: owner
status: zmergowane (6754a13)
pr: 80
created: 2026-12-04
updated: 2026-12-06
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
| A | Kod i architektura: struktura Astro, model danych, JS klienta, build i zależności, narzędzia testowe `tools/`, CI, higiena repo i dokumentacja | #96–#119 (24 issues: 1× P1, 14× P2, 9× P3) |
| B | Bezpieczeństwo, wydanie, infrastruktura | #81–#95 (15 issues: 3× P1 — #81, #82, #83; 6× P2; 6× P3) |
| C | UI/UX, wygląd, szybkość ładowania, dostępność, SEO | #120–#130 (11 issues: 5× P2, 6× P3); raport pomiarów: `review-ux/raport-pomiarow.md` w plikach projektu |

**Razem:** 50 issues — 0× P0, 4× P1, 25× P2, 21× P3. Prace funkcjonalne wstrzymane do wyboru kolejności przez właściciela.

## Zasady

- Bez duplikatów istniejących issues; #55, #56 i #75 odłożone przez właściciela, bez zmian.
- Bez issues sprzecznych z rejestrem decyzji (konflikt zgłaszany osobno).
- Przy okazji: karta T-054 uzupełniona o status `zmergowane` i SHA merge `7e2143f` (PR #78).

## Stan

- 2026-12-04: karta założona (PR #80), tor A w toku.
- 2026-12-04: tory B (#81–#95) i C (#120–#130) zakończone; numery dopisane.
- 2026-12-04: tor A zakończony: 24 issues #96–#119 (etykiety `P1`–`P3`, `obszar:kod|testy|ci|dokumentacja`, `przegląd-T-056`).

## Tor A — pokrycie

Struktura Astro (2 układy, 10 komponentów, 17 stron), `src/config` i `src/data`, `integrations/` i `astro.config.mjs`,
JS klienta (`nav.js`, `app.js`, `kontakt.js`, `analytics.js`, `clarity.js`, `wejscie.js`), `package.json` i zależności
(`npm outdated`, `npm audit`), `tools/` (smoke, check-all, compare-home i migawki, testy `node --test`), 4 workflowy CI,
README, gałęzie, karty `kono-state/tasks`. Zestawione z audytem T-028 (`kono-state/notes/audyt-kodu.md`).

## Tor A — testy (kontener Linux, Node 22.23.5, `main` e7000f1, build z kluczem z migawki)

| Krok | Wynik |
|---|---|
| `npm ci` | 0 |
| `npm run build` | 0, 17 stron |
| `npm run test:tools` | 251/251, 0 pominiętych |
| `npm run check:dist` | 6/6 kroków OK |
| `npm audit` | 0 podatności |
| `test:smoke --serve=dist` (preload na `/opt/pw-browsers/chromium`) | 598/598 w pierwszym przebiegu (niestabilne testy z #96 tym razem przeszły) |
