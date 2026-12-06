---
id: T-20261206-041
title: Diagnoza CLS nagłówka w kontroli produkcji po wydaniu 11337c3
channel: pm-local
requested_by: owner
status: diagnoza-gotowa
created: 2026-12-06
updated: 2026-12-06
branch: agent/cls-naglowka-po-wydaniu
base: main
pr: https://github.com/dskibickikono-lang/RevAGY/pull/214
sha: 2afe06d (diagnoza)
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

## Plan poprawki (czeka na zgodę właściciela)
A: `tools/smoke-test.cjs` 9i liczy przesunięcia nagłówka po załadowaniu czcionek. B (opcjonalnie): metryki zastępcze dla wagi menu/przycisków w styles.css.

## Testy
Pomiary Playwright na Linuksie (kontener chmurowy). Pełnego smoke nie uruchamiano (brak zmian kodu).
