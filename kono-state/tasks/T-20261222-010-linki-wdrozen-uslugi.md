---
id: T-20261222-010
title: Linki do przykładów wdrożeń na stronach usług (dla firm, marketing i RevOps)
channel: pm-local
requested_by: owner
status: zmergowane (PR #439 2395fd4)
created: 2026-12-22
updated: 2026-12-26
branch: agent/linki-wdrozen-uslugi (PR #439)
base: main (0258ca1)
---

# T-20261222-010 — przykład wdrożenia przed kontaktem

Zlecenie: właściciel 22.12.2026 19:40 UTC, „Tak” na pytanie o linki do przykładów wdrożeń na trzech stronach usług
(plan B z przeglądu 21.12). Bez nowych liczb, cen, nazw klientów i podstron. Bez wydania, SSH i merge.

## Zmiany

1. `/marketing-revops.html`, sekcja „Jeden wlot leadów do CRM”: link do `/wdrozenia/jeden-wlot-leadow-z-reklam.html`,
   ten sam wzór co link w sekcji „Czas reakcji na leady”. Bez liczb (D-097).
2. `/dla-firm.html`, zdanie pod tabelą zastosowań: linki do `/wdrozenia/raport-zarzadu-z-kilku-zrodel.html`
   i `/wdrozenia/jeden-wlot-leadow-z-reklam.html` (wiersze „Raporty dla zarządu” i „Marketing” w tabeli)
   oraz dotychczasowy link do wszystkich wdrożeń.
3. `/obsluga-klienta.html`: bez zmian. D-092 obowiązuje (strona bez opisów wdrożeń), a w `src/data/dowody.mjs` nie ma
   wdrożenia z obsługi klienta. Wrócić do tematu po pierwszym takim wdrożeniu.

Adresy linków pochodzą z `src/data/dowody.mjs` (`adresWdrozenia`), więc zmiana slugu nie zepsuje odnośnika.
Wycofanie: revert PR.

## Wynik

PR: https://github.com/dskibickikono-lang/RevAGY/pull/439. Kod w commicie z linkami, potem dołączony main 641f6cc (PR 438).

Testy lokalne na Linuksie, Node 26.15.1, razem z PR 438: build, check:dist (6/6), typecheck i lint bez błędów,
test:tools 496/496, test dymny 630 z 632 (2 pominięte, 0 błędów). Test formularza 25 grup, przed dołączeniem PR 438.
Zrzuty 390 i 1280 px przed i po: w wątku projektu.

Do pamięci: angielska wersja `/marketing-revops` ma ostrzeżenie „do ponownego sprawdzenia” (zmienione polskie źródło).
