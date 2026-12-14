---
id: T-20261207-010
title: Ceny „od” pakietów Start i Scale oraz opieki na /dla-firm.html
channel: pm-local
requested_by: owner
status: wdrozone (b5c3682, wydanie 552e00e)
created: 2026-12-07
updated: 2026-12-14
branch: agent/ceny-pakietow
base: main (c436f43)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/228
sha: 19930c5 (zmiany kodu)
decisions: [D-029, D-072]
---

# T-20261207-010 — Ceny pakietów Start i Scale

## Podstawa
Właściciel 07.12.2026 19:19 czasu lokalnego wkleił rekomendację cennika (research cen, 07.12.2026), sekcja 6
„Finalny cennik do publikacji”: Start wdrożenie od 14 900 zł netto, opieka od 1 490 zł netto/mies.;
Scale wdrożenie od 59 900 zł netto, opieka od 4 990 zł netto/mies.

Poza publiczną stroną i repozytorium (bez osobnej zgody właściciela): polityka negocjacyjna (wartości docelowe,
progi), stawka kalkulacyjna, symulator budżetu, limity oznaczone jako propozycje (szkolenie 4/8 h, rozwój 15 h/mies.).

## Plan
Zgoda właściciela: 07.12.2026 19:34 czasu lokalnego, „Tak, z rekomendacjami A–C”.
1. `src/data/oferta.mjs`: `cenaStartOd`, `cenaScaleOd` + dwa nowe pola ceny opieki.
2. `src/pages/dla-firm.astro`: kafle, pytanie „Ile to kosztuje?”, linia „Opieka od … netto/mies.”.
3. `tools/rejestr-twierdzen.json`: frazy kwot (wymóg CI).
4. Rejestr: nowy D-072, status D-029, streszczenie pkt 3, „Otwarte kwestie”.
5. Strona główna bez zmian (D-015).

## Wynik
- `src/data/oferta.mjs`: `cenaStartOd` '14 900 zł netto', `cenaScaleOd` '59 900 zł netto', nowe pola
  `cenaOpiekiStartOd` '1 490 zł netto', `cenaOpiekiScaleOd` '4 990 zł netto'.
- `src/pages/dla-firm.astro`: kafle „od … zł netto”, linia „Opieka od … zł netto/mies.” pod „Stała opieka”,
  „Dokumentacja i testy” w Start (A), zdanie o kwotach netto i kosztach osobnych w nagłówku pakietów (B),
  FAQ „Ile to kosztuje?” z obiema kwotami.
- `tools/rejestr-twierdzen.json`: 4 frazy (df-start-cena-od, df-scale-cena-od, df-start-opieka-od, df-scale-opieka-od).
- Rejestr: D-072, status D-029, streszczenie pkt 3, „Otwarte kwestie” (C: parametry wewnętrzne poza repo).
- Strona główna bez zmian.
- Testy (Linux, kontener): build OK; check:dist 4/4 OK; test:tools 329 pass, 0 fail, 1 pominięty;
  smoke 516/517, 0 błędów, 1 pominięty (geometria bez REVAGY_BAZA_REF); astro check bez błędów w dla-firm
  (57 błędów w innych plikach, tyle samo co na main); eslint oferta.mjs OK.
- Zależności poza zakresem: `integrations/agentic-web.mjs` nie podaje ceny opieki w plikach dla agentów;
  sekcja pakietów strony głównej w facts/offerings podaje kwoty „od”, choć kafle głównej mają „Wycena po audycie”;
  komentarz w linii 164 jest nieaktualny.
