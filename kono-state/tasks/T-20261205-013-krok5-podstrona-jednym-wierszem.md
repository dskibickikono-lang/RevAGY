---
id: T-20261205-013
title: Krok 5: nowa podstrona jednym wierszem w tools/, domyślnie zamknięte kontrole
channel: pm-local
requested_by: owner
status: zmergowane (020d127)
created: 2026-12-05
updated: 2026-12-05
branch: agent/normalna-5-podstrona-bez-rejestracji
base: agent/normalna-4-zrzuty-glownej
pr: https://github.com/dskibickikono-lang/RevAGY/pull/163
sha: f097af9
---

# T-20261205-013 — Krok 5: nowa podstrona jednym wierszem w tools/, domyślnie zamknięte kontrole

Część planu T-20261205-008 (`kono-state/notes/normalna-sciezka-astro/04-plan.md`), zgoda właściciela 05.12.2026
(karta „Tak, wykonuj kroki 1–6” w wątku „Restore a normal Astro workflow”).

## Cel
Krok 5 planu: nowa podstrona ofertowa wymaga w `tools/` jednego wiersza (plik + film), a jej brak daje czytelny błąd zamiast cichego pominięcia kontroli.

## Zmiany
- `tools/podstrony.json`: wpis to `{ "plik", "film" }`; pole `skrypty` opcjonalne (lista domyślna `SKRYPTY_PODSTRONY` w `tools/lib/dane.cjs`). 9 wpisów skróconych, treść listy bez zmian.
- `tools/validate-dist.cjs`: strona z `src/pages/` używająca `PodstronaLayout` bez wiersza na liście = błąd z gotowym wierszem do wklejenia.
- `tools/check-tresc.cjs`: każda strona `.html` w katalogu głównym `dist/` musi mieć tryb kontroli treści (podstrona albo profil stały; wyjątki: `404.html`, `wiedza.html`). Nieznana strona = błąd (domyślnie zamknięte).
- Testy: 2 nowe przypadki (lista = źródła, brak wiersza, strona bez profilu). README: opis listy.

## Czego nie zmieniono (świadomie)
- Lista zostaje w `tools/podstrony.json`: czytają ją też `integrations/sitemap.mjs` i `integrations/agentic-web.mjs` (poza zakresem zapisu tej karty). Wyprowadzenie listy w całości ze źródeł wymaga zmiany tych dwóch plików.
- `tools/lighthouse.json`: bez automatycznego pomiaru nowych podstron. Dziś mierzonych jest 5 z 9 podstron; dopisanie pozostałych wydłuża CI i może ujawnić progi niespełnione przez istniejące strony. Decyzja właściciela.
- Rejestr twierdzeń (każda liczba ze źródłem) i pole filmu (D-022) działają jak dotąd.

## Próba (bez commita)
Kopia `finanse.astro` jako nowa strona: build wymaga wpisu w `src/data/uslugi.mjs`; bez wiersza w `tools/podstrony.json` `check:dist` staje w 2 krokach z podpowiedzią; po dopisaniu 1 wiersza walidator przechodzi, zostają tylko liczby bez źródła w rejestrze twierdzeń (kontrola biznesowa).

## Testy (Linux, kontener)
- `npm run test:tools`: 313 testów, 312 OK, 0 błędów, 1 pominięty.
- `npm run check:dist` (z bazą `REVAGY_BAZA_DIST`): 4/4 kroki OK.
- `test:smoke --serve=dist`: 508 z 509, 0 błędów, 1 pominięty.
- `test:form`: 15 grup OK.
