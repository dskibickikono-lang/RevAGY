---
id: T-20261205-011
title: Krok 3: kontrakt bez sum bajtowych stron i plików, podstawy SEO zamiast zamrożonego DOM
channel: pm-local
requested_by: owner
status: zmergowane (8321c7e)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-3-kontrakt-bez-sum
base: agent/normalna-2-menu-jedno-zrodlo (PR #160)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/161
sha:
---

# T-20261205-011 — Krok 3: kontrakt bez sum bajtowych stron i plików, podstawy SEO zamiast zamrożonego DOM

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Zakres (krok 3)

- `tools/dom-contract.json`: usunięte `pages` (pełny DOM 13 stron), `htmlBaseline` (sumy SHA 13 stron) i `publicFiles` (sumy 63 plików). Plik: 25 038 → 254 linie. Zostają `generatedFiles`, `structuredData`, `contactForm`, `mediaBudget`.
- `tools/validate-dist.cjs`: oczekiwane pliki liczone z repozytorium (`public/`, `src/pages/*.astro`, `generatedFiles`, blog); pliki z `public/` muszą być skopiowane bez zmian (suma jak w repo); zamiast zamrożonego DOM podstawy SEO każdej strony (doctype, `lang="pl"`, `<title>`, meta description, adres kanoniczny, jeden `<h1>`; 404: noindex, bez kanonicznego). Wszystkie pozostałe kontrole bez zmian (skrypty i `?v=`, odnośniki, JSON-LD, FAQPage, VideoObject, mapa witryny, llms, blog, bezpieczeństwo artefaktu). Bajtowa migawka głównej zostaje do kroku 4.
- `tools/update-contract.cjs`: liczy już tylko sumę formularza i (z `--snapshot`) migawkę głównej.
- Usunięte: `tools/compare-film.cjs` i 8 × `tools/etapy/film-*.json` (porównanie etapów filmowych na sumach kontraktu; wszystkie 9 podstron ma już film). Krok `compare-film` zniknął z `check-all`.
- Testy: nowe przypadki walidatora (dwa H1, brak description, pusty title, brak strony ze źródeł) zamiast „zmieniona treść podstrony”; usunięte testy compare-film.
- Skutek: zmiana stylu, skryptu, obrazu albo treści podstrony nie wymaga już aktualizacji kontraktu.

## Testy (Linux, kontener, build z kluczem z migawki)

- `npm run test:tools`: 313 testów, 312 OK, 1 pominięty, 0 błędów.
- `REVAGY_BAZA_REF=origin/main npm run check:dist`: 4/4 kroki OK.
- `npm run test:form`: FORMULARZ OK, 15 grup sprawdzeń.
- `npm run test:smoke -- --serve=dist`: 508 z 509, 0 błędów, 1 pominięty.

## Wycofanie

`git revert` commita merge (kontrakt i `compare-film` wracają z historii).
