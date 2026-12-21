---
id: T-20261221-020
title: Kalkulator na telefonie — wyrównanie przycisku i dopracowanie liczb
channel: pm-local
requested_by: owner
status: czeka-na-zgode
created: 2026-12-21
updated: 2026-12-21
branch: agent/kalkulator-telefon
base: main (4760232)
---

# T-20261221-020 — kalkulator oszczędności na telefonie

Zlecenie: właściciel 21.12.2026 20:31 UTC („Tak nie może być na produkcji”, „Przede wszystkim przycisk nie jest na
środku i dopieść szczegóły”). Kod dopiero po zgodzie właściciela na plan. Bez wydania, SSH i merge.

## Ustalenia (produkcja, Chromium, 390 i 320 px)

1. Przycisk: 24 px od lewej, 72 px od prawej krawędzi panelu (390 px). Przy 320 px 1,7 px od prawej krawędzi.
2. „104 h”: `tabular-nums` w Onest daje wąskiej jedynce pole 40 px zamiast 22 px, stąd dziura i wcięcie.
3. „130 h” i „26 h” przy paskach: JetBrains Mono zamiast Onest.
4. 40/60/80%: nie wypełniają szerokości, przy 320 px łamią się do dwóch wierszy; podpis wcięty o 2 px (`legend`).
5. Liczby zgodne ze wzorem: 5 osób × 6 h, 80%, 50 zł → 129,9 / 103,9 / 26,0 h, 62 352 zł, 0,65 etatu.

## Plan

`public/assets/css/styles.css`, sekcja „kalkulator” (plik globalny, przydział koordynatora), oraz deklaracja wyglądu
w `tools/etapy/strona-glowna.json`. Teksty, wzór i JS bez zmian. Wycofanie: revert jednego commita.
