---
id: T-20261205-012
title: Krok 4: zrzuty strony głównej względem builda bazy zamiast bajtowej migawki (D-068)
channel: pm-local
requested_by: owner
status: zmergowane (b8a10d4)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-4-zrzuty-glownej
base: agent/normalna-3-kontrakt-bez-sum (PR #161)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/162
sha:
---

# T-20261205-012 — Krok 4: zrzuty strony głównej względem builda bazy zamiast bajtowej migawki (D-068)

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Zakres (krok 4, D-068)

- Nowe `tools/zrzuty-glownej.cjs`: zrzuty całej strony głównej w 320, 390, 844 (poziomo) i 1280 px z bazy i z bieżącego builda, w tym samym Chromium i przebiegu (bez wzorcowych obrazów w repo), porównanie piksel po pikselu. Różnica blokuje CI, chyba że PR opisze zmianę wyglądu w `tools/etapy/strona-glowna.json` (pole `wyglad`); wtedy tylko raport. Zrzuty i mapa różnic w artefakcie `podglad-<sha>`.
- Nowe `tools/zbuduj-baze.cjs`: baza porównań = zwykły build gałęzi docelowej PR (albo poprzedniego HEAD main) z tym samym kluczem Turnstile. CI buduje ją sam (krok „Build bazy porównań”), lokalnie jedna komenda.
- Usunięte: migawka `tools/baseline/index.html`, sprawdzanie bajtów głównej w `validate-dist`, `update-contract --snapshot`, flaga `--bez-blokad-bajtowych`, czytanie bazy z refów git (`REVAGY_BAZA_REF`, `GITHUB_BASE_REF`). `tools/lib/baza.cjs` czyta `REVAGY_BAZA_DIST` albo `REVAGY_BAZA_PLIK`.
- `compare-home`: tabela zmian HTML głównej względem zbudowanej bazy (raport). Pomiar geometrii w teście dymnym bez zmian (baza z `REVAGY_BAZA_DIST`).
- `tools/etapy/geometria-glownej.json` → `tools/etapy/strona-glowna.json` (`wyglad` + `sekcje`).
- Skutek: koniec pułapki klucza Turnstile (build lokalny z dowolnym kluczem przechodzi walidację), koniec odnawiania migawki.
- Poza zakresem (zostawione): adresy względne w `Pytania.astro`/`Clarity.astro` na głównej — ich zmiana zmienia HTML głównej, a strona główna jest zamrożona dla edycji (CLAUDE.md); do osobnej decyzji.

## Testy (Linux, kontener; baza = build origin/main e9ee248)

- Narzędzie zrzutów: ta sama wersja vs kopia → 0 różnych pikseli we wszystkich 4 szerokościach (deterministyczne); zmiana 1 litery w H1 → wykryta (320 px: 23,6% pikseli, 1280 px: 1 419 pikseli), kod 1.
- `npm run test:tools`: 312 testów, 311 OK, 1 pominięty, 0 błędów.
- `REVAGY_BAZA_DIST=… npm run check:dist`: 4/4 kroki OK, 0 zmian głównej.
- `tools/zrzuty-glownej.cjs` względem bazy: 0 różnic.
- `npm run test:smoke -- --serve=dist`: 508 z 509, 0 błędów, 1 pominięty (geometria pominięta, bo baza = bieżąca główna).
- `npm run test:form`: FORMULARZ OK, 15 grup, walidacja bez flagi wyłączającej.

## Wycofanie

`git revert` commita merge (migawka i stare narzędzia wracają z historii).
