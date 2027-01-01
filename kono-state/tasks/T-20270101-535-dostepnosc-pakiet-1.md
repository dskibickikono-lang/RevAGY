---
id: T-20270101-535
title: Pierwszy pakiet dostępności, fokus, FAQ, zgody, taśma, proces i wysoki kontrast (#535–#539, #600, #602)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2027-01-01
updated: 2027-01-01
branch: skibiai/project-thread-vsg9xo
base: main (913b0fb)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/688
sha: d6b9f29 (kod)
---

# T-20270101-535 — Pierwszy pakiet dostępności

Zlecenie: właściciel 01.01.2027 21:50 czasu lokalnego, „Tak” na przygotowanie PR z 7 poprawkami z partii 5 weryfikacji
(plany w issues, sekcja „Weryfikacja (Codex)”). Zakres w granicach D-089 pkt 2, taśma zostaje (D-050).
Scala właściciel, wydanie za osobną zgodą.

## Zmiana (`styles.css`, `podstrony.css`)
- #535, #600: obrys fokusu na kartach pomarańczowych i beżowych ma kontrast co najmniej 3:1 (było 1:1 i 2,76:1).
- #536: na niskim ekranie (do 900 × 640 px) makieta procesu nie jest przyklejona i nie zasłania tekstów kroków.
- #537: klawisz Tab i czytnik ekranu omijają zwinięte odpowiedzi FAQ; wydruk nadal pokazuje wszystkie.
- #538: ustawienia zgód przypięte do dołu okna przewijają się w sobie, gdy się nie mieszczą. Panel pierwszej wizyty na
  telefonie (D-114) jest częścią strony, więc zostaje bez ograniczenia wysokości. Treść i działanie zgód bez zmian.
- #539: przy ograniczonym ruchu stojącą taśmę systemów da się przewinąć, więc dostępne są wszystkie nazwy.
- #602: w trybie wysokiego kontrastu widać wybraną opcję, zakładkę, tor suwaka i znak plus w FAQ.
- `tools/tests/uklad-dostepnosc.test.cjs`: 6 testów w przeglądarce na zbudowanej stronie.

Zrzuty strony głównej różnią się tylko przy taśmie (wpis `wyglad` w `tools/etapy/strona-glowna.json`).

## Wycofanie
Revert PR. Bez zmian danych i serwera.

## Kontrole (Linux, Node 26.15.1)
- 6 nowych testów: bez poprawek 0 z 6, z poprawkami 6 z 6.
- build, check:dist 6/6, typy i lint bez błędów, test:tools 585 z 585, test przeglądarkowy 702 z 703 (0 błędów, 1 pominięty).
- Zrzuty strony głównej (320, 390, 844 × 390, 1280 px): te same wymiary, różnica na taśmie systemów (0,18–0,47% pikseli).
