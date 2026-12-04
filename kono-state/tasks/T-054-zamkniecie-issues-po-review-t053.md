---
id: T-054
title: Zamknięcie otwartych issues (#55, #56, #74, #76, #77; #75 ręcznie u właściciela)
channel: pm-local
requested_by: owner
status: plan-do-akceptacji
created: 2026-12-04
updated: 2026-12-04
branch: claude/project-thread-dq90yd
base: feat/t053-nawigacja-revolut-q4-2026 @ 59861c0 (PR #73, niescalony); PR do main
depends_on: T-053
decisions: [D-015, D-019, D-021, D-036, D-058, D-064]
---

# T-054 — zamknięcie otwartych issues

## Zakres

| Issue | Pakiet | Zmiana |
|---|---|---|
| #76 | A nawigacja | `nav.js`: Escape wycisza podgląd tylko, gdy kursor jest nad grupą (`:hover`); 2 testy dymne |
| #77 | A nawigacja | SSR bez `aria-expanded`/`aria-controls` na przyciskach grup, `nav.js` je nadaje; testy SSR, test bez JS; migawki strony głównej (D-064) |
| #74 | A nawigacja | `wdrozenia.astro:131,144` linki od `/` |
| #55 | B treść | strona główna, Enterprise: punkt „Wdrożenie w Waszej chmurze” warunkowany `maWartosc(BEZPIECZENSTWO.wdrozenieUKlienta)` — czeka na decyzję właściciela |
| #56 | B treść | wartość `topic=audyt` zostaje (bramka formularza poza repo), komentarz przy polu + test spójności etykieta↔wartość |
| #75 | — | test ręczny iPhone + VoiceOver po stronie właściciela; agent przygotowuje protokół |

## Stan

- 2026-12-04: plan wysłany właścicielowi (reguła 8), czekam na akceptację.
