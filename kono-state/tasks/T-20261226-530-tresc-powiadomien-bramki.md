---
id: T-20261226-530
title: Obcy link w powiadomieniu o zapytaniu (bramka formularza)
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-12-26
updated: 2026-12-27
branch: agent/bezpieczne-powiadomienia (forms-gateway)
base: forms-gateway main (53bb178)
sha: c43c6a016fe70a826cf426326ccf38a9845e6e32
---

# T-20261226-530 — Obcy link w powiadomieniu o zapytaniu

Zlecenie: właściciel 26.12.2026. Plan zatwierdzony na karcie w wątku, wdrożenie: „Tak, wdróż c43c6a0, powrót do 0af2596” (27.12.2026, 12:39 UTC). Karta powstała po wdrożeniu, zgodnie z decyzją właściciela, bo to repo jest publiczne.

## Problem
Nazwa firmy z formularza trafiała do powiadomienia w Google Chat bez zmian. Obca osoba mogła wpisać link z własnym podpisem albo wzmiankę całego pokoju. Dotyczyło to alertu o nowym zapytaniu oraz powiadomień `[ZALEGŁE]` i `[DZIAŁANIA]`. E-mail do klienta nie zawiera pól z formularza. Nie sprawdzano, czy ktoś z tego skorzystał.

## Zmiana
- forms-gateway PR 21: `forms_gateway/chat_safe.py`, użyte w `ports.py` i `sla.py`. Nazwa firmy jest w czacie zwykłym tekstem.
- Zgłoszenia nadal przechodzą, a CRM dostaje oryginalną nazwę. Strona, walidacja, e-maile, baza i konfiguracja bez zmian.
- Skutek uboczny: domena w nazwie firmy ma w czacie nawias przy kropce, np. `Allegro[.]pl`.

## Kontrole
- Linux, Python 3.12: 17 nowych testów czerwonych przed poprawką, po niej pełny pytest 497 passed (c43c6a0).
- Próbne lokalne połączenie z forms-gateway PR 20 (7a6ea2d): bez konfliktu, 538 passed.

## Wdrożenie (27.12.2026, UTC)
- Przed zmianą: 0af2596, bez lokalnych zmian, health 200, dead-letter 0. Plan zakładał f02c324, dlatego 26.12 wdrożenie wstrzymano do potwierdzenia właściciela.
- Kopia bazy `forms-gateway-20261227T124022Z.sqlite3.age`, integrity ok.
- Restart 12:41:23. Po nim: c43c6a0, health 200, dead-letter 0, 5 timerów, brak błędów w dzienniku.
- Jedna wiadomość próbna na Google Chat 12:41:59, wysłana bez błędu. Wygląd w czacie potwierdza właściciel.

## Wycofanie
Checkout 0af2596deb659da360768cf00b96bcbca12dbdb6 i restart `forms-gateway`. Ta zmiana nie rusza bazy.

## Osobno
Nocna kopia bazy z 27.12 nie wysłała się (`http_403`), przyczyna nieustalona. Kopia z 12:40 UTC przeszła. Do sprawdzenia kopia z nocy 28.12.
