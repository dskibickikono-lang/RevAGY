---
id: T-20261219-364
title: Opis „jak mierzone” dla wyników wdrożeń; brak metody = błąd check:dist (#364)
channel: pm-local
requested_by: owner
status: w-przegladzie (PR #384, merge właściciel)
created: 2026-12-19
updated: 2026-12-19
branch: agent/jak-mierzone-364
base: main (ab6a4a9)
---

# T-20261219-364 — jak mierzone wyniki wdrożeń

Zgoda: właściciel 19.12.2026, wątek projektu: karta decyzji „Porządek + podam 2 metody” (14:00 czasu lokalnego),
metody pomiaru podane w wątku (14:00 i 14:02), „zgoda na cały plan” (14:02), w tym zmiana brzmienia wyniku
kandydatów na czas kontaktu rekrutera. Merge PR: tylko właściciel. Bez wydania na serwer.

## Zmiana

- `src/data/dowody.mjs`: `jakMierzone` dla `alert-zezwolenia` i `kandydaci-zgloszenia` (dane właściciela).
  Pod opisami na `/wdrozenia.html` pojawia się istniejąca ramka „Jak mierzone” (`OpisWdrozenia.astro`), bez zmian CSS.
- `src/pages/wdrozenia.astro` i `dowody.mjs`: kandydaci mierzeni jako czas kontaktu rekrutera, nie wpisu w systemie:
  tytuł „Kontakt z kandydatem w ok. 5 minut”, wynik „rekruter kontaktuje się w ok. 5 minut zamiast po ok. 48 godzinach”,
  kafel pierwszego ekranu „do kontaktu rekrutera z kandydatem; wcześniej ok. 48 h”. Liczby bez zmian.
- `tools/rejestr-twierdzen.json`:
  - metoda (`jakMierzone`) przy 7 wynikach: `wd-zezwolenia-5-godzin`, `wd-kandydaci-*` (4), `wd-a3-5-min`, `wd-a3-48-h`;
  - 2 nowe wiersze `fakt` z pełnym tekstem przypisów (`wd-zezwolenia-jak-mierzone`, `wd-kandydaci-jak-mierzone`);
  - 17 pozycji `wynik-wdrozenia` → `fakt`: 12 opisów działania z `/sprzedaz.html` (`sp-wd-*`, bez liczb) i 5 × „30 dni”
    (ustawienie alertu, nie zmierzony wynik: `wd-film-*`, `wd-zezwolenia-30-dni-*`, `wd-a3-30-dni`).
- `tools/lib/tresc.cjs`: `wynik-wdrozenia` bez `jakMierzone` to teraz błąd, nie ostrzeżenie; test w
  `tools/tests/check-tresc.test.cjs`.
- Statusy kart: T-20261219-362 → zmergowane (7570009), T-20261219-020 → zmergowane (8860ccf),
  T-20261219-348 (css-what) → zmergowane (14c8da9), T-20261219-351 → zmergowane (ab6a4a9).

## Testy (Linux, kontener; build z kluczem Turnstile z produkcji)

- `npm run build` OK (52 strony); `check:dist` 4/4 OK, 0 ostrzeżeń (było 24).
- `test:tools` 380 testów: 375 zaliczonych, 0 błędów, 5 pominiętych (brak headless shell w kontenerze).
- `astro check` 0 błędów; `eslint` zmienionych plików czysto.
- Pełne CI na PR #384 (kod 0c9b872).
