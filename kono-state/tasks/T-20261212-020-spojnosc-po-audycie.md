---
id: T-20261212-020
title: Spójność cen, dokumentów i plików maszynowych po audycie właściciela (sekcja 2 pkt 2, 4, 5)
channel: pm-local
requested_by: owner
status: zmergowane (98df587)
created: 2026-12-12
updated: 2026-12-12
branch: agent/audyt-spojnosc
base: main (bc8dc0c)
pr: [265 (296f991), 266 (08526bf), 267 (98df587), PR sprzątający]
decisions: [D-076, D-079, D-012, D-015, D-017, D-036, D-044, D-054, D-059, D-069, D-070, D-072, D-073, D-074]
---

# T-20261212-020 — Spójność po audycie

## Podstawa
Właściciel 12.12.2026 16:27 czasu lokalnego: „przeczytaj audyt i naprostuj sytuację (…) punkt 1 biorę ja,
reszta jest dla Ciebie”. Punkt 1 (Meta Pixel/CAPI, baner, D-075) poza tą kartą.

## Plan
`kono-state/notes/2026-12-12-plan-spojnosc-po-audycie.md` (weryfikacja twierdzeń audytu, części A–C).
Akceptacja właściciela 12.12.2026: karta „A1: ceny »od« jak na /dla-firm” (17:50 czasu lokalnego), „Plan ok, rejestr tak,
nazwy tak” (17:52), karta „Tak, dopisz wiersze cen” do `tools/rejestr-twierdzen.json` (17:56).
Uwaga do planu: wiersz D-073 nie jest uszkodzony (`\|` to poprawnie zapisana kreska w komórce), zostaje bez zmian.

## PR A+B (ceny na głównej, dokumenty, rejestr)
- `src/pages/index.astro`: kafle Start/Scale z cenami „od” wdrożenia i opieki z `src/data/oferta.mjs`, nowe zdanie nad kaflami.
  `aktualizacja` (dateModified) zostaje 2026-12-01, bo test walidatora ma tę datę na sztywno (do osobnej poprawki).
- `integrations/agentic-web.mjs`: `offerings.json` bez sprzeczności (opis, tekst pakietów, `cenaOpieki`).
- `tools/rejestr-twierdzen.json`: ceny „od” także dla `index.html`, 2 wiersze cen opieki.
- `tools/etapy/strona-glowna.json`: zamierzona zmiana wyglądu `#pakiety`.
- Rejestr: D-076, status D-072, D-017, D-044, D-059, otwarte kwestie, streszczenie pkt 3 i 4. `PRODUCT.md`.
- Testy lokalne (Linux, kontener): build OK, `test:tools` 330/0/1 pominięty, `check:dist` 4/4 OK (baza bc8dc0c).

## PR C (nazwy w plikach maszynowych, D-079), gałąź `agent/audyt-nazwy-maszynowe` (na bazie PR 265)
- Rejestr: D-079, statusy D-059 i D-070, streszczenie pkt 6; `PRODUCT.md`; opis `tools/nazwy-systemow.json`.
- `integrations/agentic-web.mjs`: pole `systemy` usługi w `offerings.json` z listy `<ul data-nazwy-systemow>` gotowej strony.
- `tools/lib/tresc-maszynowe.cjs`, `tools/check-tresc.cjs`: nazwa z białej listy strony dozwolona tylko jako cała
  pozycja listy w lustrze tej strony i w `llms-full.txt`; pole `systemy` w JSON tylko z białej listy. Testy w
  `tools/tests/agentic-tresc.test.cjs`, `agentic-web.test.cjs`.
- Podstrony: `produkcja-i-logistyka`, `dane-i-bezpieczenstwo` bez `data-llms-ignore` w `#systemy`. Pozostałe 4
  (`integracja-systemow`, `sprzedaz`, `finanse`, `kadry-i-place`) zmienia wątek oferty (T-20261212-030); do tego czasu
  ich listy są w `offerings.json`, ale nie w lustrach.
- Testy lokalne (Linux): build OK, `test:tools` 332/0/1 pominięty, `check:dist` 4/4 OK.

## Wynik
(uzupełnić: PR, SHA, testy)

## PR 267 (K1/K2 z wątku oferty, T-20261212-030)
- Rejestr: D-077 (zwrot do dnia wizyty, najpóźniej 14 dni od zapłaty), D-078 (warunki zakończenia), status D-028.
- `tools/rejestr-twierdzen.json`: wiersz `audyt-zwrot-do-wizyty` („14 dni od zapłaty”), zgoda właściciela na karcie 19:25 lokalnie.
- Zdania o zwrocie w `integrations/agentic-web.mjs` i teście weszły w PR 264 razem ze stronami (generator porównuje je ze stroną).

## Wynik
- Scalone przez właściciela 12.12.2026 ok. 20:34 lokalnie: PR 265 (296f991), 266 (08526bf), 267 (98df587); PR 264 wątku oferty (2a6cf18).
- CI zielone na głowach PR: 265 cab8468, 266 afe5e05 (poprawka: liczba w nazwie z listy, np. „Microsoft 365”, nie jest twierdzeniem), 267 db3e83e.
- Sprzątanie po 264: usunięte stare wiersze `audyt-zwrot`, `df-audyt-zwrot-14-dni-faq`, `por-audyt-zwrot-14-dni`; status karty T-20261212-030.
- Nie wydane na serwer (osobne zlecenie i dosłowna zgoda SSH).
- Do osobnej poprawki: `tools/tests/validate-dist.test.cjs` ma na sztywno dateModified głównej 2026-12-01, więc data głównej nie została podniesiona mimo zmiany cen.
