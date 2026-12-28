---
id: T-20261226-475
title: Wynik klienta w pasku liczb strony głównej (#475)
channel: pm-local
requested_by: owner
status: w-przegladzie
created: 2026-12-26
updated: 2026-12-26
branch: skibiai/project-thread-701dkk
base: main (87a2a32)
depends_on: T-20261226-060
pr: https://github.com/dskibickikono-lang/RevAGY/pull/500
---

# T-20261226-475 — wynik klienta na stronie głównej

**Cel klienta:** zaraz pod pierwszym ekranem widzi mierzalny wynik wdrożenia u nazwanej firmy i może przejść do jego opisu.
**Zgoda:** właściciel, 26.12.2026: „Tak” dla #475, potem karta decyzji 11:40 UTC „Tak, z nazwą HR KADRA” (D-089 pkt 3, D-034).

## Zmiana

- Pasek liczb: „z 20% do ok. 2%” umów z korektą, HR KADRA Sp. z o.o., z odnośnikiem do `/wdrozenia/umowy-bez-przepisywania.html`
  zastępuje kafel „3 drogi”. Bez zmian w CSS.
- `tools/rejestr-twierdzen.json`: wiersz `is-a2-20-do-2-procent` obejmuje też `index.html`; nieużywany `gl-pasek-3-drogi` usunięty.
- `tools/etapy/strona-glowna.json`: deklaracja zmiany wyglądu i wysokości paska (D-068).
- Pierwsza część #475 (odnośniki w kaflach działów) jest na main od PR #485.

## Kontrole (Linux, Node 26.15.1, baza main 87a2a32)

- build OK, `check:dist` 6/6, typy i lint OK, `test:tools` 486 z 494, 8 pominiętych, 0 błędów.
- Test dymny 689 z 690, 1 pominięty, 0 błędów.
- Zrzuty 320, 390, 844 i 1280 px: strona wyższa odpowiednio o 49, 36, 37 i 56 px, zmiana zaczyna się od paska liczb.
- Lighthouse tylko w CI.

## Do wiadomości

Strona wdrożenia podaje ten sam wynik jako „ok. 90% mniej korekt”, razem z okresem i próbą; pary „20% i 2%” na niej nie ma.

## Wycofanie

Revert tego PR. Bez wydania na produkcję w tym zadaniu.
