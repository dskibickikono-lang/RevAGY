---
id: T-20261212-043
title: Tor T2 po recenzji agenta — teksty strony głównej (chip hero, zwrot w FAQ, „Wybierz termin” w #kontakt)
channel: pm-local
requested_by: owner
status: zmergowane (856df70)
created: 2026-12-12
updated: 2026-12-13
branch: agent/recenzja-t2-glowna
base: main (46e3c4c)
pr: 274 (eaae6cc)
decisions: [D-080, D-077, D-082, D-071, D-015, D-021, D-068]
---

# T-20261212-043 — tor T2: strona główna po recenzji agenta

## Podstawa
Plan `kono-state/notes/2026-12-12-plan-recenzja-agenta.md` (karta `T-20261212-040`, sekcja 3, tor T2).
Właściciel 12.12.2026 23:53 czasu lokalnego: „Tak, wszystkie rekomendacje”. Zakres na stronie głównej opisuje
`D-080` (wyjątek od `D-015`), adres strony rezerwacji `D-082` (podany przez właściciela, plan T-040).

## Zmiany
- `src/pages/index.astro`:
  1. Chip nad H1: „Automatyzacja i AI dla firm 50–250 osób” zamiast „…dla firm B2B” (D-080 pkt 1, D-071).
     H1, akapit, title i opis bez zmian.
  2. FAQ „Ile kosztuje audyt?” (sekcja `#faq` i FAQPage w JSON-LD, ten sam tekst): dodane zdanie
     „Z audytu zrezygnujesz z pełnym zwrotem do dnia wizyty roboczej, najpóźniej w ciągu 14 dni od zapłaty.”
     (D-080 pkt 2, D-077; fraza w rejestrze twierdzeń: `audyt-zwrot-do-wizyty`).
  3. `#kontakt`: zamiast „Napisz do nas ze służbowej skrzynki. Wrócimy z terminem bezpłatnej konsultacji.”
     jedno zdanie „Wybierz termin bezpłatnej konsultacji w kalendarzu albo napisz do nas ze służbowej skrzynki.”
     z odnośnikiem „Wybierz termin” (`https://calendar.app.google/E5uMoi8Bxre3qy8Y6`, nowa karta,
     `rel="noopener"`, bez iframe i bez zmian CSP). Wygląd odnośnika z istniejącej klasy `.link-btn`
     (podkreślenie, kolor tekstu), bez nowego CSS. Bez nowych liczb.
- `tools/etapy/strona-glowna.json`: deklaracja wyglądu D-080 (zastępuje wpis D-076 po scalonym PR 265),
  sekcje o zmienionej wysokości `#faq` i `#kontakt`.

## Zrzuty głównej (baza = main 46e3c4c)
| Szerokość | Różne piksele | Wymiary baza → teraz |
|---|---|---|
| 320 | 4,13% | 19211 → 19237 px |
| 390 | 0,11% | 17506 → 17506 px |
| 844×390 | 2,67% | 15494 → 15520 px |
| 1280 | 1,98% | 14746 → 14772 px |

Różnica zaczyna się od chipu w hero (y≈300–390); +26 px wysokości to linia zdania o zwrocie w FAQ.

## Testy (kontener Linux, Node, build z kluczem Turnstile produkcji)
- `npm run build`: OK (52 strony).
- `npm run check:dist` z `REVAGY_BAZA_DIST` = main: 4/4 OK.
- `npm run test:tools`: 331 OK, 1 błąd, 1 pominięty; błąd = klucz sekcji `#pytania` zamiast `#faq` w deklaracji, po poprawce `smoke-lib.test.cjs` ponownie 18/18 OK.
- Test dymny z bazą: 535/535 OK; geometria 1280 i 390 równa bazie poza zadeklarowanymi `#faq`, `#kontakt`.

## Zależności poza zakresem
- Adres strony rezerwacji wpisany jako stała w `index.astro`. Jeśli tor T3 doda wspólną stałą
  (np. w `src/config/kontakt.*`), warto ją potem użyć na głównej (osobny drobny PR).
- Po scaleniu deklarację w `tools/etapy/strona-glowna.json` można wyczyścić.

## CI
PR 274 @ bb16313: „Build, testy i artefakt wydania”, „Lighthouse podstron”, „Typy i lint”, „Zakres zmian” = success (12.12.2026 23:51 UTC).

## Status
w-przegladzie; merge robi właściciel. Bez wydania na serwer.
