---
id: T-20261205-010
title: Krok 2: menu w testach z jednego źródła (src/config/nawigacja.mjs)
channel: pm-local
requested_by: owner
status: zmergowane (a79d39c)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-2-menu-jedno-zrodlo
base: agent/normalna-1-raport-glownej (PR #159)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/160
sha:
---

# T-20261205-010 — Krok 2: menu w testach z jednego źródła (src/config/nawigacja.mjs)

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Zakres (krok 2)

- `tools/lib/smoke.cjs`: oczekiwana nawigacja (`NAWIGACJA_D064`) liczona z `src/config/nawigacja.mjs` zamiast kopii w testach; liczba adresów w `<nav>` wyliczana (było wpisane `13`).
- `tools/tests/nawigacja.test.cjs`: test źródła sprawdza spójność menu (bez duplikatów adresów i etykiet, każdy adres ma stronę w `src/`, stopka = grupy menu) zamiast porównania z kopią.
- `tools/smoke-test.cjs`: opisy kontroli bez liczby 13.
- Zostają bez zmian: brak duplikatów, 0 martwych linków, klawiatura, wariant bez JS i z zablokowanym `nav.js`, okruszki = BreadcrumbList, geometria paska, 1 link do agenci-ai w `<main>` głównej. D-064 i D-067 bez zmian.
- Skutek: zmiana menu = zmiana jednego pliku `src/config/nawigacja.mjs`.

## Testy (Linux, kontener)

- `npm run test:tools`: 315 testów, 314 OK, 1 pominięty, 0 błędów.
- `npm run test:smoke -- --serve=dist` z `REVAGY_BAZA_REF=origin/main`: 508 z 509, 0 błędów, 1 pominięty.

## Wycofanie

`git revert` commita merge.
