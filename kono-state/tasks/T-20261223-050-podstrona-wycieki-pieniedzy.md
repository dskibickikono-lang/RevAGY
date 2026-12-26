---
id: T-20261223-050
title: Podstrona dla zarządu „AI szuka wycieków” (/wycieki-pieniedzy.html)
channel: pm-local
requested_by: owner
status: wdrozone (e42b789, 25.12.2026)
created: 2026-12-23
updated: 2026-12-25
branch: skibiai/project-thread-vshpgn
base: main (8286f24)
depends_on: brak
---

# T-20261223-050 — podstrona dla zarządu „AI szuka wycieków”

**Cel:** jeden link, który właściciel wysyła zarządowi przed spotkaniem: gdzie firma traci pieniądze, jak to znajdujemy
i od czego zacząć.

**Zgoda:** właściciel, 23.12.2026, 23:16 czasu lokalnego („buduj”) na pełny tekst i plan. Merge i wydanie to osobne zgody.

## Zakres

- nowa strona `src/pages/wycieki-pieniedzy.astro` (kierunek A, bez filmu), opis usługi w `src/data/uslugi.mjs`
- wiersze w `tools/podstrony.json` i `tools/lighthouse.json`
- odnośniki na `/dla-firm.html` (wiersz „Raporty dla zarządu”) i `/finanse.html` (pod opisem raportu zarządu)
- wiersz D-104 w rejestrze decyzji

Bez zmian: menu, stopka, strona główna (także katalog ofert w JSON-LD), pakiety, ceny, wersja angielska.
Liczby na stronie mają już wiersze w rejestrze twierdzeń (zakres `*`), więc rejestru twierdzeń nie zmieniano.

## Granice treści

AI wskazujące odchylenia jest usługą bez wdrożenia referencyjnego. Przykład z Grupy KONO działa na regułach, bez AI,
i strona mówi to wprost. Bez wyników, bez obietnicy wzrostu zysku, bez nazw systemów.

## Miara

Zapytania i kliknięcia konsultacji z `/wycieki-pieniedzy.html` w Matomo, liczone od wydania.

## Wycofanie

Cofnięcie PR usuwa stronę i oba odnośniki.

## Sprawdzone lokalnie (Linux, Node 26.15.1)

Build, `check:dist` 6/6, typy i lint OK. `test:tools`: 440 OK, 0 błędów, 7 pominiętych. Smoke: 653 z 655, 0 błędów,
2 pominięte (przed zmianą jednego słowa: dopisek „netto” przy cenie audytu). Telefon 390 px i komputer 1280 px: bez
przewijania w bok i błędów JS. `index.html` identyczny bajtowo z `main` 8286f24.
