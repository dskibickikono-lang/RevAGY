---
id: T-20261223-060
title: Blog, wpis „Komu zlecić automatyzację procesów w firmie” i trzy nowe wstępy
channel: pm-local
requested_by: owner
status: wdrozone (e42b789, 25.12.2026)
created: 2026-12-23
updated: 2026-12-25
branch: skibiai/project-thread-le4utu
base: main (8286f24)
---

# T-20261223-060 — komu zlecić automatyzację procesów

Podstawa: właściciel 23.12.2026, karta decyzji w wątku projektu: „Tak, wprowadź do repozytorium” dla pełnego tekstu i planu
(D-065, D-095). Merge i wydanie: osobne decyzje właściciela.

Cel klienta: osoba, która już chce automatyzować, dostaje kryteria wyboru wykonawcy. Dotąd blog odpowiadał, jak automatyzować,
a nie, komu to zlecić.

## Zmiana (wyłączne pliki)
- `src/content/wiedza/komu-zlecic-automatyzacje-procesow.md` (nowy) i obraz `public/assets/img/wiedza/komu-zlecic-automatyzacje-procesow.jpg`.
- Nowe wstępy (`lead`) i `dateModified`: `jak-wybrac-pierwszy-proces`, `koszt-recznego-przepisywania-danych`, `porownanie-rozwiazan`;
  w pierwszym i trzecim odnośnik do nowego wpisu.
- `src/pages/dla-firm.astro`: jedno zdanie z odnośnikiem w sekcji „jak zacząć” (po scaleniu PR #447, main a5af809).
- `kono-state/notes/2026-12-19-kalendarz-bloga.md`: zamiana tematu tygodnia 3. Ta karta.

Bez zmian: rejestr decyzji i twierdzeń, oferta, ceny, menu, stopka, strona główna.

## Zasady zachowane
- Porównanie typów wykonawców, bez nazw firm i systemów (D-018, D-033). Jawnie: REVAGY jest jedną z porównywanych opcji.
- Warunki oferty tylko zatwierdzone: D-025, D-028, D-041, D-052, D-061, D-071, D-077. Bez nowych liczb.

## Wycofanie
Revert jednego PR.

## Wynik (Linux, Node 26.15.1, kontener)
- PR #448, commit wpisu 5ac5e52.
- Build OK, `check:dist` 6/6, `typecheck` i `lint` OK, `test:tools` 440/447 (0 błędów, 7 pominiętych), smoke 630/632 (0 błędów, 2 pominięte).
- Kontrola dat zmian pominięta lokalnie (płytka historia git), Lighthouse tylko w CI.
- Obejrzane przy 390 i 1280 px: brak przewijania strony w bok, tabela przewija się wewnątrz ramki.
- Po zgodzie zmienione jedno wyrażenie: „wkrótce wymieniasz” → „planujesz wymienić” (słowo na liście zakazanych fraz).
- Po dołączeniu main a5af809 i dodaniu odnośnika na „Dla firm”: build OK, `check:dist` 6/6, `typecheck` i `lint` OK, `test:tools` 440/447 (0 błędów, 7 pominiętych), smoke 653/655 (0 błędów, 2 pominięte).
