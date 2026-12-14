---
id: T-20261211-040
title: Punkt 3b — kolejna seria wpisów /wiedza/ (plan 8+1 tematów, linkowanie, luki hubów)
channel: pm-local
requested_by: owner
status: wdrozone (PR 254–258, wydanie db67ad3)
created: 2026-12-11
updated: 2026-12-14
branch: agent/pkt3b-plan-wpisow
base: main (e0c5b99)
pr: [254 (plan, zmergowany 6c96ca2), 255, 256, 257, PR B]
decisions: [D-018, D-025, D-033, D-042, D-044, D-060, D-062, D-063, D-065, D-070, D-071, D-072, D-074]
---

# T-20261211-040 — Punkt 3b: kolejna seria wpisów

## Podstawa
Właściciel 11.12.2026 17:02 czasu lokalnego: „Zabieraj się za punkt 3” (kolejne wpisy bloga; tryb jak T-20261210-030:
najpierw plan, potem wpisy po zgodzie).

## Plan
`kono-state/notes/2026-12-11-plan-pkt3b-seria-wpisow.md` (9 tematów z hubem, frazą, intencją, linkowaniem; pytania
w sekcji 5).

## Zakres zapisu
`src/content/wiedza/`, obrazy nowych wpisów w `public/assets/img/wiedza/`, `kono-state/`; w PR B także
`tools/rejestr-twierdzen.json` (tylko wiersze art. 28/32/33 RODO, zgoda właściciela na karcie 11.12.2026 20:13).
Poza zakresem: layouty, CSS, nawigacja, strona główna, serwer, wydanie.

## Stan
- 11.12.2026: plan gotowy, czeka na zgodę właściciela (reguła 8). Kodu nie zmieniono, testów strony nie uruchamiano
  (PR zmienia tylko `kono-state/`, CI uruchamia dla niego tylko Lighthouse).
- Przy okazji: karta T-20261210-030 → status „zmergowane (ce0a758)”.
- 11.12.2026 17:09 czasu lokalnego: właściciel scalił plan (PR #254) i odpowiedział „1 tak, 2. Tak, 3. Tak”
  (lista 1–8, wpis 9 teraz, linki zwrotne).
- Wykonanie (każdy PR od `main` 6c96ca2, testy na Linuksie w kontenerze: build, check:dist 4/4,
  test:tools 330/331 z 1 pominiętym, smoke 533/534 z 1 pominiętym, 0 błędów; CI zielone):
  - PR #255 @ 8172f09 (A): uzgodnienia bankowe, oferta z danych CRM; linki zwrotne w obiegu faktur i leadzie.
  - PR #257 @ 2cbc4c4 (C): agent AI w back office (pierwszy wpis usługi `/agenci-ai.html`), API/plik/baza;
    linki zwrotne we wpisie o MCP.
  - PR #256 @ e2a4160 (D): przygotowanie do wdrożenia, utrzymanie automatyzacji, raport zmianowy;
    linki zwrotne w jak-wybrac-pierwszy-proces i arkuszu w produkcji.
  - PR B: offboarding, umowa powierzenia (temat prawny, źródła EUR-Lex i EROD) + 3 wiersze rejestru twierdzeń
    (art. 28 o nową stronę, nowe art. 32 i art. 33 RODO); linki zwrotne w onboardingu i AI a RODO; ta karta.
- 11.12.2026 20:14 czasu lokalnego: PR #255 (996bb9b), #256 (cf69437) i #257 (7f3709a) scalone przez właściciela,
  `main` = 7f3709a. NIE wydane na revagy.pl (wydanie = osobne zlecenie). PR B od 7f3709a.
