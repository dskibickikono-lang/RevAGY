---
id: T-20261206-041
title: CLS nagłówka w kontroli produkcji po wydaniu 11337c3 (diagnoza + poprawka A testu)
channel: pm-local
requested_by: owner
status: zmergowane (2a3d1b0)
created: 2026-12-06
updated: 2026-12-06
branch: agent/cls-naglowka-po-wydaniu
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/214
sha: d79d4ca (scalone do main 2a3d1b0)
---

# T-20261206-041 — CLS nagłówka po wydaniu 11337c3

## Cel
Ustalić, dlaczego „Kontrola produkcji” (przebieg 47677559851) daje 511/512: kontrola `nawigacja CLS` (1280 px)
pada raz na `/` (0,0001), raz na `/kontakt.html` (0,0496), a 05.12 na b002735 przechodziła.

## Zakres
Tylko diagnoza: karta + notatka. Produkcja tylko odczyt HTTP. Bez SSH, bez zmian kodu.

## Wynik
Notatka: `kono-state/notes/2026-12-06-cls-naglowka-po-wydaniu.md`.
- Przyczyna: podmiana kroju (font-display: swap) w nagłówku, gdy czcionka dochodzi po pierwszym malowaniu.
- Nie regres: b002735 i 11337c3 zachowują się identycznie (0/39 vs 0/39 bez opóźnienia, 15/15 vs 15/15 z opóźnieniem czcionek 400 ms).
- Test niestabilny na produkcji (zależy od czasu sieci maszyny GitHub). Wydania nie trzeba wycofywać.

## Poprawka A (zgoda właściciela 06.12.2026 17:42 UTC: „Tak”)
`tools/smoke-test.cjs` sekcja 9i: skrypt startowy zapisuje czas 2 klatek po ostatnim `document.fonts` „loadingdone”;
przesunięcia nagłówka/okruszków do tej chwili są pomijane i podawane w opisie („przy podmianie kroju X”), po niej nadal = 0.
Strona bez zmian. B (metryki krojów zastępczych w styles.css) NIE zatwierdzona.
Znane ograniczenie: okno „ostatnie loadingdone + 2 klatki” przepuszcza też przesunięcia nagłówka z innej przyczyny, gdy krój doczytuje się późno. Ich wartość widać w opisie testu („przy podmianie kroju …”), więc niezerowa liczba tam przy szybkim łączu jest sygnałem do sprawdzenia.

## Testy (Linux, kontener chmurowy, Chromium 1243)
- Pomiar logiki 9i, 1280 px, 5×3 strony: czcionki bez opóźnienia stary 0/15, nowy 0/15; opóźnione 150 ms stary 15/15 BŁĄD, nowy 0/15; 400 ms stary 15/15, nowy 0/15.
- Kontrola (sztuczne przesunięcie logo 100 ms po load): nowy wykrywa 9/9 bez opóźnienia czcionek, 8/9 przy 400 ms (1 w oknie podmiany kroju, zgodnie z ryzykiem).
- `test:smoke --serve=dist` (baza origin/main 28574fb): 517/518, 0 błędów, 1 pominięty.
- `test:smoke https://revagy.pl` (tylko odczyt): 512/512; /kontakt 1280 „przy podmianie kroju 0,0526” zgłoszone jako opis, nie błąd.
- `test:tools`: 329 pass, 0 fail.

## Scalenie
PR #214 scalony przez Reviewera 06.12.2026 (d79d4ca → main 2a3d1b0) po zielonym CI. Próba odwrotna Reviewera: przesunięcie nagłówka o 9 px po 0,9 s pada na 6/6 stron.
