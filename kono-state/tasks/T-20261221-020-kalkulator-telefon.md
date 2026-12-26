---
id: T-20261221-020
title: Kalkulator na telefonie — wyrównanie przycisku i dopracowanie liczb
channel: pm-local
requested_by: owner
status: zmergowane (PR #435 930ad2b)
created: 2026-12-21
updated: 2026-12-26
branch: agent/kalkulator-telefon (PR #435)
base: main (4760232)
---

# T-20261221-020 — kalkulator oszczędności na telefonie

Zlecenie: właściciel 21.12.2026 20:31 UTC („Tak nie może być na produkcji”, „Przede wszystkim przycisk nie jest na
środku i dopieść szczegóły”). Zgoda na plan: karta decyzji 21.12.2026 22:23 UTC, „Tak, wprowadź wszystkie”. Bez wydania, SSH i merge.

## Ustalenia (produkcja, Chromium, 390 i 320 px)

1. Przycisk: 24 px od lewej, 72 px od prawej krawędzi panelu (390 px). Przy 320 px 1,7 px od prawej krawędzi.
2. „104 h”: `tabular-nums` w Onest daje wąskiej jedynce pole 40 px zamiast 22 px, stąd dziura i wcięcie.
3. „130 h” i „26 h” przy paskach: JetBrains Mono zamiast Onest.
4. 40/60/80%: nie wypełniają szerokości, przy 320 px łamią się do dwóch wierszy; podpis wcięty o 2 px (`legend`).
5. Liczby zgodne ze wzorem: 5 osób × 6 h, 80%, 50 zł → 129,9 / 103,9 / 26,0 h, 62 352 zł, 0,65 etatu.

## Plan

`public/assets/css/styles.css`, sekcja „kalkulator” (plik globalny, przydział koordynatora), oraz deklaracja wyglądu
w `tools/etapy/strona-glowna.json`. Teksty, wzór i JS bez zmian. Wycofanie: revert jednego commita.

## Wynik

Po zmianie przycisk ma 24 px z obu stron przy 320 i 390 px; nic nie wystaje poza panel także przy wartościach
maksymalnych (60 osób, 30 h, 250 zł). Przy 768 i 1280 px położenie przycisku bez zmian.

Testy lokalne na Linuksie, Node 26.15.1: build, check:dist (5/5), typecheck i lint bez błędów, test:tools 468/468,
test dymny 632 z 633 (1 pominięty, 0 błędów), test formularza 25 grup. Zrzuty strony głównej: różnice zadeklarowane.
