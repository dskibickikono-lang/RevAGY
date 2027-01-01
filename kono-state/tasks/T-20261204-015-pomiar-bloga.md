---
id: T-20261204-015
title: Blog REVAGY — zdarzenia Matomo, filtr GSC i raport D+30
channel: pm-local
requested_by: owner
status: wdrozone (PR #236 c01cdee, wydanie T-20261208-030)
created: 2026-12-08
depends_on: T-20261204-005, T-20261204-013
---

# T-20261204-015 — raport implementacyjny

Baza: bieżący checkout, zgodnie ze zleceniem. Nie weryfikowano SHA. Nie tworzono gałęzi, commita ani PR;
te kroki obsługuje kono-ctl. Brak merge, deployu, zmian serwera i zmian w panelach.

## Zmiany

- `public/assets/js/analytics.js`: kategoria `wiedza`, akcje `wyswietlenie`, `przewiniecie-75`, `cta-srodek`,
  `cta-koniec`, `kalkulator`, `formularz-po-wpisie`; nazwa = slug. Start wyłącznie przez istniejący mechanizm
  zgody i ograniczenie hosta. Ostatni wpis w `sessionStorage` po zgodzie, kasowany przy jej cofnięciu.
- `src/pages/wiedza/[strona].astro`: niewidoczne znaczniki identyfikatora opublikowanego wpisu i pozycji CTA.
  Szkice, listing, huby i redakcja nie są mierzone jako wpisy. Treść i wygląd wpisów bez zmian.
- `src/pages/polityka-prywatnosci.astro`: nowa wersja z 08.12.2026, opis klucza sesyjnego do analityki bloga.
  Dotychczasowy `KONTAKT_NOTICE`, formularz, jego payload i obsługa przez bramkę bez zmian.
- `tools/lib/smoke-wiedza.cjs`, podpięty do `tools/smoke-test.cjs`: testy z istniejącą atrapą Matomo,
  z lokalną atrapą formularza przy buildzie z Turnstile. Bez prawdziwych danych w panelach.
- [Instrukcja pomiaru i raportu](../notes/2026-12-blog-pomiar.md): GSC `/wiedza/`, segment Matomo, eksporty,
  ograniczenia atrybucji i termin D+30. Według zapisu publikacji 05.12.2026 termin raportu to 04.01.2027.
- [Osobna karta forms-gateway dla RevOps-Lead](T-20261204-015-FG-atrybucja-wpisu.md): lokalny projekt do
  przekazania, wraz z kandydatem nowej informacji formularza. Nie włączono atrybucji do CRM.

## Zmiany strony głównej

| Obszar | Zmiana | Uzasadnienie |
|---|---|---|
| Skrypt analityki | Automatyczna zmiana `?v=<hash>` adresu `assets/js/analytics.js` po buildzie | Nowa wersja pomiaru; `zasob()` liczy SHA-256 z treści |

Treść, nagłówek, stopka, style i geometria głównej bez zmian. Brak nowych domen CSP i nowych zależności.
Obowiązuje obecna ochrona wizualna D-068, `tools/etapy/strona-glowna.json` bez deklarowanej zmiany wyglądu.

## Wyniki strażników i dowody

Zgodnie z instrukcją użytkownika testy uruchamia bramka. W tej sesji nie uruchamiano testów ani builda.
Nie zgłaszamy zielonych wyników bez wykonania.

| Strażnik / dowód | Stan |
|---|---|
| `npm run test:tools` | Do wykonania przez bramkę |
| `npm run check:dist` | Do wykonania przez bramkę |
| `npm run test:smoke -- --serve=dist` | Do wykonania przez bramkę; pełny formularz wymaga builda z formularzem |
| `npm run test:form` | Do wykonania przez bramkę |
| `npm run test:deploy` | Do wykonania przez bramkę |
| `npm run test:nginx` | Do wykonania przez bramkę |
| Lighthouse: wydajność ≥90, dostępność ≥95, SEO 100 | Do wykonania przez bramkę |
| Porównanie wyglądu głównej / geometria | Do wykonania przez bramkę |
| Zrzuty 320, 390, 844×390 i 1280 px | Do wykonania przez bramkę; wpis, kontakt, polityka prywatności |
| Link PR / SHA | Nadaje kono-ctl |

Przy porażce bramki zatrzymać się i zgłosić wynik bez automatycznej kolejnej próby.
