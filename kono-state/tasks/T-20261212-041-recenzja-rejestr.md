---
id: T-20261212-041
title: Tor T0 po recenzji agenta — wiersze D-080…D-083 w rejestrze decyzji i frazy zgłoszenia agenta
channel: pm-local
requested_by: owner
status: zmergowane (46e3c4c)
created: 2026-12-12
updated: 2026-12-12
branch: agent/recenzja-rejestr
base: main (475cd49)
pr: 271 (f68afd4)
decisions: [D-080, D-081, D-082, D-083, D-015, D-020, D-023, D-034, D-055, D-059, D-068, D-069, D-071, D-077]
---

# T-20261212-041 — tor T0: rejestr po recenzji agenta

## Podstawa
Plan `kono-state/notes/2026-12-12-plan-recenzja-agenta.md` (karta `T-20261212-040`, sekcja 3, tor T0).
Właściciel 12.12.2026 23:53 czasu lokalnego: „Tak, wszystkie rekomendacje” na karcie decyzji w wątku
„Plan fixes from external agent review” (R1A, R2A, R3A, R4A, R5A, R6).

## Zmiany
- `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`:
  - D-080 wyjątek od D-015: chip hero „Automatyzacja i AI dla firm 50–250 osób”, zdanie zwrotu D-077 w FAQ
    „Ile kosztuje audyt?” (z FAQPage), jedno zdanie z odnośnikiem „Wybierz termin” w `#kontakt` (R4A, R5A).
  - D-081 zgłoszenie przez agenta = odnośnik do wypełnionego formularza, wysyła człowiek (R1A).
  - D-082 strona rezerwacji Google Calendar; adres podaje tylko właściciel (R2A).
  - D-083 pełny `case-studies.json` (wszystkie opisy z polami strona/sekcja/tytul/wynik) (R3A).
  - Streszczenie: pkt 1 (D-081, D-082), pkt 4 (D-080 na liście wyjątków), pkt 7 (D-083).
  - R6 (test spójności warstw) nie ma wiersza: to reguła narzędzi, nie decyzja biznesowa (D-069); zapis w karcie T-040.
- `tools/rejestr-twierdzen.json`: 3 frazy dla opisu akcji agenta (tor T1, `llms*.txt` sprawdzane ze stroną `*`):
  `wielkosc=50-250`, `1-49, 50-250, 251-1000, 1001-plus`, `do 500 znaków`. Tory T1 i T3 mają używać dokładnie tych
  zapisów (inaczej liczby bez pokrycia).
- Nowe teksty głównej nie potrzebują nowych fraz: „50–250 osób” pokrywa `segment-firmy` (`*`), zdanie zwrotu
  pokrywa `audyt-zwrot-do-wizyty` (`*`); zdanie w `#kontakt` jest bez liczb (sprawdzone `sprawdzLiczby` dla index.html).

## Wynik
PR #271, zmiany w f68afd4. Testy na Linuksie (kontener, build z kluczem Turnstile produkcji):
`npm run test:tools` 333 testy, 332 pass, 0 fail, 1 pominięty; `npm run check:dist` 4/4 OK.
Scalone 12.12.2026 23:02 UTC (main 46e3c4c) przez kono-agent-bot; właściciel potwierdził 23:03 UTC, że zamierzone. Na serwerze nic.
