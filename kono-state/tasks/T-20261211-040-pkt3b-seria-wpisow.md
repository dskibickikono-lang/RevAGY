---
id: T-20261211-040
title: Punkt 3b — kolejna seria wpisów /wiedza/ (plan 8+1 tematów, linkowanie, luki hubów)
channel: pm-local
requested_by: owner
status: czeka-na-zgode
created: 2026-12-11
updated: 2026-12-11
branch: agent/pkt3b-plan-wpisow
base: main (e0c5b99)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/254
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
Ten PR: tylko `kono-state/`. Po zgodzie: `src/content/wiedza/`, obrazy nowych wpisów w `public/assets/img/wiedza/`.
Poza zakresem: rejestr twierdzeń (`tools/`), layouty, CSS, nawigacja, strona główna, serwer, wydanie.

## Stan
- 11.12.2026: plan gotowy, czeka na zgodę właściciela (reguła 8). Kodu nie zmieniono, testów strony nie uruchamiano
  (PR zmienia tylko `kono-state/`, CI uruchamia dla niego tylko Lighthouse).
- Przy okazji: karta T-20261210-030 → status „zmergowane (ce0a758)”.
