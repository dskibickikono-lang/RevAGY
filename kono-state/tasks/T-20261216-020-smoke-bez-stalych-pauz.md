---
id: T-20261216-020
title: Smoke bez stałych pauz (#97, etap 2, kroki 1 i 2)
channel: pm-local
requested_by: owner
status: w-przegladzie (krok 1 zmergowany e7edf13, krok 2 w PR)
created: 2026-12-16
updated: 2026-12-16
branch: claude/project-thread-6vhou3
base: main (593fdf2)
---

# T-20261216-020 — smoke bez stałych pauz

Zgoda właściciela 16.12.2026 19:56 CET: „Tak na 1 i 2” (plan etapu 2 #97; krok 3, przejście na
`@playwright/test`, odrzucony na teraz).

## Zakres

1. `tools/smoke-test.cjs`: stałe pauzy `waitForTimeout` zamienione na czekanie na warunek.
   - Nowe funkcje: `czekajNa` (warunek w przeglądarce), `czekajWNode` (liczniki żądań po stronie Node),
     `poKlatkach` (n klatek animacji), `poAnimacjach` (koniec skończonych animacji i przejść CSS).
     `poUstaniuPrzewijania` obsługuje też przewijanie elementu (`sel`, karuzela).
   - `poZaladowaniu(page)`: kroje pisma + 2 klatki zamiast 300–1200 ms.
   - Żadna funkcja nie rzuca po limicie: asercja po niej pokazuje zastany stan. Liczba i treść checków bez zmian.
   - Zostają celowe pauzy z komentarzem: testy, że coś się NIE dzieje (brak żądań, panel się nie zamyka,
     film przy ograniczonym ruchu nie rusza, Turnstile bez interakcji), czas w kadrze (#113), okno CLS,
     tryb „bez JS” (strona bez skryptów nie wykonuje requestAnimationFrame) i gałąź spoza produkcji.
2. Po scaleniu kroku 1: `--powtorz-bledy` w `ci.yml` (osobny PR). Kontrola produkcji bez zmian.

## Bez zmian

`package.json`, strona (`src/`, `public/`), workflow, produkcja.

## Wynik (Linux, kontener, dist z kluczem Turnstile z produkcji)

| Przebieg | Wynik | Czas |
|---|---|---|
| main 593fdf2 (przed) | 533/534, 1 pominięty | 5 min 3 s; stałe pauzy 186 s (471 wywołań) |
| po zmianie, 1 | 533/534 | 3 min 39 s; pauzy 31 s (65 wywołań) |
| po zmianie, 2 (baza REVAGY_BAZA_DIST) | 533/534 | 3 min 32 s |
| po zmianie, 3 (4 rdzenie obciążone pętlą) | 533/534 | 4 min 59 s |
| po zmianie, 4 (z `--zrzuty`, jak w CI) | 533/534, 57 zrzutów | 4 min 28 s |

Pominięty: geometria strony głównej (baza identyczna z bieżącą stroną). Zysk −28…30%: reszta czasu sekcji 8 i 9 to
otwieranie stron i akcje Playwright, nie pauzy.

## Postęp

- Krok 1: PR 289 scalony przez właściciela 16.12 (main e7edf13); CI na 38e4945 zielone, smoke w CI 533/534.
- Krok 2: `--powtorz-bledy` w kroku „Test dymny” w `.github/workflows/ci.yml`, osobny PR.
