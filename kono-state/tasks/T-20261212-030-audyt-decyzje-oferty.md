---
id: T-20261212-030
title: Audyt 12.12.2026 — decyzje oferty, bloga i wiarygodności (pkt 5 cz. 2, 6, 7, ranking 4)
channel: pm-local
requested_by: owner
status: zmergowane (2a6cf18)
zalezy_od: wątek „Fix site and docs inconsistencies from audit” (rejestr D-077/D-078/D-079, rejestr-twierdzen.json, integrations/agentic-web.mjs)
created: 2026-12-12
updated: 2026-12-12
branch: agent/audyt-decyzje-oferty
base: main (bc8dc0c)
---

# T-20261212-030 — decyzje z audytu (oferta, blog, wiarygodność)

**Zlecenie:** właściciel 12.12.2026 16:27 CET („przeczytaj audyt i naprostuj sytuację”; pkt 1 robi sam).
**Zakres:** dokument decyzji `kono-state/notes/2026-12-12-audyt-decyzje-oferty.md` (K1–K8). Bez zmian w kodzie.
Po decyzjach i akceptacji planu: `src/data/oferta.mjs`, `src/data/bezpieczenstwo.mjs`.
Poza zakresem: rejestr, `index.astro`, `PRODUCT.md` (wątek „Fix site and docs inconsistencies from audit”),
monitoring (odrzucony 11.12.2026).

## Stan

- [x] Weryfikacja twierdzeń audytu na `main` bc8dc0c (wszystkie potwierdzone; H1 nie wynika z D-014).
- [ ] Decyzje właściciela K1–K8.
- [ ] Wiersze rejestru → koordynator.
- [ ] Plan zmian w `src/data/` do akceptacji (reguła 8), potem PR.

## Decyzje właściciela

- **K1 (zwrot za audyt):** 12.12.2026 17:53 CET właściciel wybrał opcję A na karcie decyzji: pełny zwrot do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty (zmienia D-028). Wdrożenie: 7 plików w `src/pages/` (poza zakresem tego wątku) + wiersz rejestru — przekazane koordynatorowi.
- **K2 (warunki zakończenia):** 12.12.2026 17:53 CET opcja A: wdrożenie przerwane po etapie = płatne wykonane etapy; opieka z miesięcznym wypowiedzeniem na koniec miesiąca. Wdrożenie: `src/data/oferta.mjs` + wiersz rejestru.
- **K3 (serie wpisów):** 12.12.2026 17:54 CET opcja C: serie wpisów kontynuowane bez pauzy na dane z GSC. Bez zmian w kodzie i rejestrze (D-065 bez zmian).

Plan zmian K1+K2: `kono-state/notes/2026-12-12-plan-k1-zwrot-audytu.md` (zaakceptowany przez właściciela 12.12.2026 17:56 CET, „Tak, wdrażaj K1 i K2”).

PR: #262.

## Wdrożenie K1+K2 (+ #systemy D-079)

- Zmienione: 7 podstron (`dla-firm`, `finanse`, `sprzedaz`, `kadry-i-place`, `integracja-systemow`, `wdrozenia`, `agenci-ai`), 3 wpisy wiedzy, `src/data/oferta.mjs`; `data-llms-ignore` zdjęte z `#systemy` na 4 podstronach (D-079).
- Lokalnie (kontener Linux): build pada w hooku agentic-web, check-tresc/validate-dist zgłaszają brak frazy „14 dni od zapłaty” w rejestrze twierdzeń i nazwy w llms-full.txt. Wszystkie trzy usuwa PR wątku „Fix site and docs…”; ten PR scalać po nim i po zielonym CI.
- PR #264. Po wciągnięciu gałęzi #266/#267 (z poprawką „365”) i zdań o zwrocie w `integrations/agentic-web.mjs` + teście: build OK, `check:dist` 4/4 OK, `test:tools` 332 pass / 0 fail / 1 skip (Linux, kontener, 12.12.2026). Kolejność merge: #265, #266, #267, #264.
- 12.12.2026 20:34 CET PR #264 scalony (main 2a6cf18).

## K4–K8

- 13.12.2026 15:33 CET właściciel: „Tak, wszystkie rekomendacje” K4–K8. Plan: `kono-state/notes/2026-12-13-plan-k4-k8.md` (czeka na akceptację; K5 i K8b czekają na dane od właściciela).
- K5: 13.12.2026 15:35 CET właściciel „Tak, chmura i serwery”. `wdrozenieUKlienta` wpisane, asercja w `tools/tests/dowody-sprzedaz.test.cjs` zaktualizowana (zakres od koordynatora). Linux: build OK, check:dist 4/4, test:tools bez błędów. Wiersz rejestru: wątek „Apply audit decisions…”.
- K8b: 13.12.2026 właściciel: imię i nazwisko „Dawid Skibicki”, zdjęcie odłożone; 17:40 CET „/kontakt, loga z linkami” i „Tak, pobierz loga i wdrażaj”. Sekcja `#zalozyciel` na `/kontakt.html` z logami Skibi Labs i SKOBEN (SVG z ich stron, linki do skibilabs.pl i skoben.pl). Linux: build OK, check:dist 4/4, test:tools 348/0. Zrzuty: /mnt/project-files/kontakt-zalozyciel/.
