---
id: T-20261225-010
title: Zdjęcie założyciela na Kontakcie i O REVAGY (koncept, bez wdrożenia)
channel: pm-local
requested_by: owner
status: koncept
created: 2026-12-25
updated: 2026-12-25
branch: skibiai/project-thread-z8yrvu
base: main (e42b789)
---

# T-20261225-010 — zdjęcie założyciela (koncept)

Podstawa: właściciel, 25.12.2026 00:45 czasu lokalnego, w odpowiedzi na plan i makiety: zostawić jako koncept, bez wdrażania.
Ta karta zapisuje pomysł. Nie jest zgodą na zmianę strony ani na publikację zdjęcia.

Cel klienta: obie strony mówią, że rozmowę prowadzi założyciel, a dziś pokazują tylko imię i nazwisko.

## Koncept
- `/kontakt.html`, sekcja `#zalozyciel`: portret nad nazwiskiem, 200 px na komputerze, 160 px na telefonie. Tekst bez zmian.
- `/o-revagy.html`, pierwszy ekran: portret po prawej na komputerze, pod przyciskami na telefonie. Tekst bez zmian.
- Strona główna, menu, stopka i wersja angielska bez zmian.

## Zdjęcie
- Zdjęcia i makiet nie ma w tym repo, bo repo jest publiczne. Są w prywatnych plikach projektu, w katalogu `zdjecie-zalozyciela/`.
- Obraz utworzony lub zmieniony z użyciem AI wymaga widocznego podpisu (ocena robocza: art. 50 ust. 4 AI Act, nie opinia
  prawna). Zdjęcie bez AI nie wymaga podpisu. Szczegóły wariantów są w `plan.md` w plikach projektu.
- Kadr: głowa i kołnierzyk. Bez zmian twarzy i sylwetki. Ok. 640×640 px, WebP z zapasem JPG, bez EXIF.

## Gdyby właściciel zdecydował o wdrożeniu
- Pliki: `src/pages/kontakt.astro`, `src/pages/o-revagy.astro`, `public/assets/css/podstrony.css`, nowe obrazy w `public/assets/img/`,
  `src/i18n/strony.mjs` (skróty polskich źródeł po sprawdzeniu wersji angielskiej).
- D-088 dopuszcza osobę ze zdjęciem tylko na `/kontakt.html`; O REVAGY wymaga nowego wpisu w rejestrze decyzji.
- Kolejność: po scaleniu PR #457, który zmienia `kontakt.astro` i `strony.mjs`.
- Kontrole: build, `check:dist`, `test:tools`, typy, lint, smoke, Lighthouse dla `/o-revagy.html`, zrzuty 390 i 1280 px.
- Wycofanie: revert jednego PR; kopia zdjęcia zostałaby w historii publicznego repo.

## Zmiana w tym PR
Tylko ta karta. Kod strony, rejestr decyzji i obrazy bez zmian.
