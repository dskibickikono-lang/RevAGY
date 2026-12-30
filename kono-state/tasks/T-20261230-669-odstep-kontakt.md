---
id: T-20261230-669
title: Pusty odstęp nad sceną na stronie kontaktu (#669)
channel: pm-local
requested_by: owner
status: wdrozone (PR #674, wydanie b3e812c, T-20261230-050)
created: 2026-12-30
updated: 2026-12-30
branch: skibiai/project-thread-j3mpoj
base: main (ab3ec7b)
---

# T-20261230-669 — Odstęp na stronie kontaktu

Zlecenie: właściciel 30.12.2026, „robisz wszystko, do każdego spawn sesji, tutaj zrzuty” (#667–#671).
Scala właściciel, wydanie za osobną zgodą.

## Zmiana
- `public/assets/css/styles.css`: `.okruszki + main > #kontakt { padding-top: 0; }`. Strona główna ma ten sam układ
  `main#start > section#kontakt`, ale nie ma okruszków, więc reguła jej nie obejmuje. Selektor z treści #669 w tym
  wspólnym arkuszu zmieniłby także stronę główną.
- Ta sama reguła obejmuje `/en/contact.html`, bo ma identyczny układ i ten sam odstęp.
- `tools/smoke-test.cjs`: kontrola przy 390 i 1440 px, że scena stoi pod ścieżką nawigacji, a „Wybierz termin” mieści się
  w pierwszym ekranie.

## Pomiar `/kontakt.html` (baner zgody zamknięty)
| Szerokość | Odstęp przed → po | Góra „Wybierz termin” przed → po |
|---|---|---|
| 320 | 64 → 0 px | 643 → 579 px |
| 390 | 64 → 0 px | 556 → 492 px |
| 768 | 69 → 0 px | 459 → 390 px |
| 1440 | 130 → 0 px | 658 → 528 px |

Bez przewijania w poziomie w każdej z tych szerokości.

## Skutek uboczny
Kod formularza i Turnstile bez zmian. Formularz jest wyżej, więc na małym telefonie (320×700, pierwsza wizyta) wchodzi
w widok już po zamknięciu banera zgody i wtedy ładuje się Turnstile; wcześniej dopiero po przewinięciu. Przy 390 i 1440 px
moment ładowania się nie zmienił.

## Kontrole (Linux, Node 26.15.1)
- Nowa kontrola czerwona na starym stylu, zielona na nowym.
- build, check:dist 6/6, typy i lint bez błędów.
- test:tools: 493 zielone, 0 błędów, 9 pominiętych.
- Test przeglądarkowy: 694 zielone, 0 błędów, 1 pominięty (FAQ na stronie bez pytań). Test formularza na atrapach: 26 grup OK.
- Zrzuty strony głównej: 0 różnych pikseli w 4 szerokościach.

## Wycofanie
Revert PR. Bez zmian danych i serwera.
