---
id: T-20261207-010
title: Ceny „od” pakietów Start i Scale oraz opieki na /dla-firm.html
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-07
updated: 2026-12-07
branch: agent/ceny-pakietow
base: main (c436f43)
pr: —
sha: —
decisions: [D-009, D-029, D-072 (projekt)]
---

# T-20261207-010 — Ceny pakietów Start i Scale

## Podstawa
Właściciel 07.12.2026 19:19 czasu lokalnego wkleił rekomendację cennika (research cen, 07.12.2026), sekcja 6
„Finalny cennik do publikacji”: Start wdrożenie od 14 900 zł netto, opieka od 1 490 zł netto/mies.;
Scale wdrożenie od 59 900 zł netto, opieka od 4 990 zł netto/mies.

Poza publiczną stroną i repozytorium (bez osobnej zgody właściciela): polityka negocjacyjna (wartości docelowe,
progi), stawka kalkulacyjna, symulator budżetu, limity oznaczone jako propozycje (szkolenie 4/8 h, rozwój 15 h/mies.).

## Plan (czeka na zgodę właściciela, reguła 8)
1. `src/data/oferta.mjs`: `cenaStartOd`, `cenaScaleOd` + dwa nowe pola ceny opieki.
2. `src/pages/dla-firm.astro`: kafle, pytanie „Ile to kosztuje?”, linia „Opieka od … netto/mies.”.
3. `tools/rejestr-twierdzen.json`: frazy kwot (wymóg CI).
4. Rejestr: nowy D-072, status D-029, streszczenie pkt 3, „Otwarte kwestie”.
5. Strona główna bez zmian (D-015).

## Wynik
—
