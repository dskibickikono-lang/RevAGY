---
id: T-20261226-060
title: Odnośniki do stron działów w kaflach na stronie głównej
channel: pm-local
requested_by: owner
status: wdrozone (5052ab9, 26.12.2026; PR #485)
created: 2026-12-26
updated: 2026-12-26
branch: skibiai/project-thread-ptbbtv
base: main (a9289dc)
depends_on: T-20261224-060
pr: https://github.com/dskibickikono-lang/RevAGY/pull/485
---

# T-20261226-060 — odnośniki w kaflach działów

**Cel klienta:** z kafla swojego działu na stronie głównej przechodzi od razu do strony, która opisuje jego procesy.
**Zgoda:** właściciel nie wybrał opcji na karcie z makietami (24.12). 26.12.2026 dał pracom w projekcie wolną rękę do 9:00
(„masz full Access do rozwoju tego projektu”); wariant wskazał koordynator według rekomendacji z przeglądu.

## Zmiana

- Kafle Sprzedaż, Finanse, Marketing i Logistyka dostają „Zobacz, jak to działa”, tak jak dotąd tylko Obsługa klienta.
- Każdy z pięciu odnośników ma etykietę z nazwą działu dla czytników ekranu; widoczny tekst jest ten sam.
- Kafel HR i operacje bez odnośnika: mówi o onboardingu i dostępach, a strona kadr głównie o umowach i płacach.
- Bez liczby klienta i bez zmian układu.

## Kontrole (Linux, Node 26.15.1, baza main a9289dc)

- build OK, `check:dist` 6/6 (ostrzeżenia tylko w plikach spoza tej zmiany), typy i lint OK.
- `test:tools` 463 z 470, 7 pominiętych, 0 błędów; test dymny 684 z 685, 1 pominięty, 0 błędów; formularz na atrapach 26 grup OK.
- Zrzuty 320, 390, 844 i 1280 px: wysokość strony bez zmian, różnica najwyżej 0,016% pikseli.
- Lighthouse tylko w CI.

## Wycofanie

Revert tego PR. Bez wydania na produkcję w tym zadaniu.
