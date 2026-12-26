---
id: T-20261226-470
title: Wydruk i PDF podstron z całą treścią (#470)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #480)
created: 2026-12-26
updated: 2026-12-26
branch: agent/wydruk-podstron-470
base: main (33dbeaf)
---

# T-20261226-470 — Wydruk i PDF podstron z całą treścią (#470)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Zmiana

- `podstrony.css`: blok `@media print`. Cały tekst `<main>` widoczny bez przewijania, bez baneru zgody, menu, stopki
  i filmów; ciemne sceny jako ciemny tekst na białym; rozwinięte odpowiedzi i szczegóły; wiersze tabel i karty bez cięcia.
- Styl jest w pliku podstron, nie w `styles.css`: strona główna i blog bez zmian, brak kolizji z PR 454.
- Test dymny, nowa sekcja 8e: trzy strony z issue w trybie druku; na poprzednim kodzie 0 z 3, po zmianie 3 z 3.

## Poza zakresem

Strona główna i `/kontakt.html` (inny układ).

## Testy (Linux, Node 26.15.1)

Build, check:dist 6/6, lint, test:tools, sekcje 4 i 8e testu dymnego. Pozostałe sekcje i Lighthouse: w CI.

## Wycofanie

Revert PR.
