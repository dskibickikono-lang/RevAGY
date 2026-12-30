---
id: T-20261230-668
title: Lista wdrożeń czytelna od pierwszej klatki (#668)
channel: pm-local
requested_by: owner
status: wdrozone (PR #672, wydanie b3e812c, T-20261230-050)
created: 2026-12-30
updated: 2026-12-30
branch: agent/668-karty-wdrozen
base: main (ab3ec7b)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/672
sha: d13f56e (kod)
---

# T-20261230-668 — Karty wdrożeń bez opóźnienia

Zlecenie: właściciel 30.12.2026, „robisz wszystko” na pięć zgłoszeń agenta UI/UX (#667–#671). Tu tylko #668.
Scala właściciel, wydanie za osobną zgodą.

## Zmiana
- `src/pages/wdrozenia.astro`: nagłówek sekcji `#lista` i karty wdrożeń bez klasy `reveal`. Inne sekcje bez zmian.
- `tools/tests/lista-wdrozen.test.cjs`: test, że w `#lista` nic nie startuje jako niewidoczne.

Skutek uboczny: karta po najechaniu myszą unosi się o 4 px (`.trust:hover`). Wcześniej blokowała to reguła `reveal`.

## Kontrole (Linux, Node 26.15.1)
- Nowy test czerwony na starym kodzie, zielony na nowym.
- W `dist/` zmienia się tylko `wdrozenia.html`.
- Pomiar 390 i 1440 px, 0,2 s po przewinięciu do listy: krycie nagłówka i widocznych kart przed 0,56–0,65, po 1.
  Po Enter i Tab nagłówek z odnośnikiem „Sprzedaż” ma krycie 1; przy ograniczonym ruchu też 1.
- check:dist 6/6, typy i lint bez błędów. test:tools: 493 zielone, 9 pominiętych, 1 błąd z powodu builda bez klucza
  formularza; po buildzie z kluczem ten plik testów zielony (9/9).
- CI na d13f56e zielone, razem z testem przeglądarkowym i Lighthouse.
- Próbne połączenie lokalne z PR 673 (#671), 676 (#670), 675 (#667) i 674 (#669): bez konfliktów, check:dist 6/6,
  test:tools 495 zielonych, 0 błędów, 9 pominiętych. Testu przeglądarkowego na połączeniu nie uruchamiano.

## Kolejność scalania
672, 673, 676; PR 674 i 675 w dowolnym momencie.

## Wycofanie
Revert PR. Bez zmian danych i serwera.
