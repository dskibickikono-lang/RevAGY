---
id: T-20261226-476
title: Treść nie wychodzi poza ekran przy 320 px (#476)
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #486)
created: 2026-12-26
updated: 2026-12-26
branch: agent/waskie-telefony-476
base: main (a9289dc)
---

# T-20261226-476 — Treść nie wychodzi poza ekran przy 320 px (#476)

Zlecenie: właściciel 26.12.2026 01:51 UTC (praca ciągła nad backlogiem do 9:00, z prawem scalania). Bez wydania.

## Cel
Na małym telefonie (320 px) i przy powiększeniu 400% klient czyta całą ofertę: tekst i przyciski nie wychodzą poza ekran. Zgłoszenie #476.

## Zmiana
- `styles.css`: poniżej 360 px przyciski w `<main>` łamią się na dwa wiersze. Wcześniej rozpychały hero strony głównej (324 px)
  i sekcję studia na `/marketing-revops.html` (326 px, przewijanie w bok).
- Test dymny 8f: wszystkie strony z mapy witryny przy 320 px, bez przewijania w bok i bez uciętych tekstów i przycisków.
- `tools/etapy/strona-glowna.json`: deklaracja zmiany przy 320 px (D-068).

## Wycofanie
Revert.

## Testy (Linux)
- Test 8f: przed zmianą błąd na `/` i `/marketing-revops.html`, po zmianie 82 z 82 stron.
- Zrzuty strony głównej: 390, 844 i 1280 px bez różnic (0 px), zmiana tylko przy 320 px.
- check:dist 6/6, typecheck 0 błędów, lint, test:tools 522/522.
