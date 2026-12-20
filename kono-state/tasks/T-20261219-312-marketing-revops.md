---
id: T-20261219-312
title: Podstrona „Marketing i RevOps” z SPOTKAJ STUDIO, brief awatara i schematy (#312, #320, #321)
channel: pm-local
requested_by: owner
status: zmergowane (PR #397, b525566; sprostowanie #338 20.12.2026)
created: 2026-12-19
updated: 2026-12-20
branch: claude/project-thread-quicdk
base: main (b2e82b9)
---

# T-20261219-312 — Marketing i RevOps, SPOTKAJ STUDIO

Zlecenie: właściciel 19.12.2026 23:04 UTC (głosowo): marketing RevOps ze SPOTKAJ STUDIO jako warstwą wizualną
i częścią REVAGY. Zgody (UTC): 23:08/23:09 opis studia, 23:10 awatar syntetyczny, 23:11 „kobieta”, 23:12 „Zatwierdzam”
(brief awatara), 23:13 „Tak” (szkic treści strony). Wiersz rejestru: `D-097` (w tym PR). Merge PR: tylko właściciel.
Bez wydania na serwer. Film #319 robi osobna sesja (`T-20261219-319`, PR 396).

## Zmiana

- `src/pages/marketing-revops.astro`: nowa podstrona (kierunek A, D-048) według zatwierdzonego szkicu
  (`kono-state/notes/2026-12-19-marketing-revops-szkic.md`): scena, miejsce na film, 5 procesów w układzie
  „Dziś / Po wdrożeniu / Co zostaje człowiekowi”, sekcja SPOTKAJ STUDIO, kroki, dane, 7 pytań, poradniki, wezwanie.
  Bez liczb z wdrożeń i bez nazw systemów (D-033); odnośnik do opisu wdrożenia `/wdrozenia.html#kandydaci`.
- `public/assets/img/marketing/*.svg` (#321, pilot): 2 schematy (pomiar kampanii, akceptacja treści), wersja szeroka
  (≥760 px) i wąska, tekst jako krzywe z krojów strony (Onest, Instrument Sans, JetBrains Mono), ok. 41 kB każdy.
  Generator (poza repo): `/mnt/project-files/marketing-revops-312/generator-schematow.py`.
- `tools/scenes/marketing-revops.html` + `public/assets/video/marketing-revops-kadr.jpg` (126 105 B, limit 150 000 B):
  kadr miejsca na film (`node tools/render-kadr.cjs marketing-revops`), dane poglądowe.
- `src/config/filmy.mjs`: wpis `marketing-revops` w stanie „kadr” (zakres rozszerzony przez koordynatora 23:13 UTC;
  sesja filmu #319 przełącza go potem na stan „film”).
- `src/data/uslugi.mjs`: usługa `marketing-revops.html` i pozycja w `KATALOG_OFERT`; `tools/podstrony.json`: wiersz strony.
- `kono-state/notes/2026-12-19-brief-awatara.md` (#320): zatwierdzony brief syntetycznego awatara.
- Rejestr decyzji: wiersz `D-097`.

## Menu (drugi PR)

Właściciel 19.12.2026 23:26 UTC (głosowo): „miałeś zrobić wszystko … ja to widzę zaraz na produkcji”; koordynator
rozszerzył zakres o menu i stopkę (tylko wpisy dwóch stron) i wiersz rejestru. Wiersz `D-098` (zmiana `D-064`):
„Dla działów” = Sprzedaż, Marketing i RevOps, Finanse, Kadry i płace, Obsługa klienta, Produkcja i logistyka.
Pliki: `src/config/nawigacja.mjs`, `public/assets/css/styles.css` (panel 6 linków w jednym rzędzie ≥1021 px),
`tools/etapy/strona-glowna.json` (stopka wyższa). Zrzuty: `/mnt/project-files/marketing-revops-312/menu-*.png`.

## Poza zakresem

- Film z lektorem i awatar w filmie (#319).

## Testy (kontener Linux, Node 22.23.5)

Wynik w sekcji „Wynik”.

## Wynik

- `npm run build`: 57 stron, mapa strony 56 adresów.
- `npm run check:dist`: 4/4 kroki OK (validate-dist, compare-home, check-podstrony-css, check-tresc).
- `npm run typecheck`: 0 błędów; `npm run lint`: 0 problemów; `npm run test:tools`: 387 testów, 0 błędów.
- Smoke (`tools/smoke-test.cjs --serve=dist`): 606 z 607, 0 błędów, 1 pominięty (geometria bez REVAGY_BAZA_REF).
- Zrzuty 1280 i 390: `/mnt/project-files/marketing-revops-312/strona-1280.png`, `strona-390.png`.
- PR i SHA: w opisie PR (merge właściciel).
