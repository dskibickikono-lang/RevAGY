---
id: T-054
title: Zamknięcie issues po review T-053, pakiet A (#74, #76, #77)
channel: pm-local
requested_by: owner
status: zmergowane
pr: 78
merge_sha: 7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80
created: 2026-12-04
updated: 2026-12-04
branch: claude/project-thread-dq90yd
base: main (po scaleniu PR #73, 7517fcb; scalone merge'em, bez rebase)
depends_on: T-053
decisions: [D-015, D-021, D-064]
---

# T-054 — zamknięcie issues po review T-053 (pakiet A)

Właściciel 04.12.2026 zatwierdził wyłącznie pakiet A („Zrób tylko pakiet A”). Pakiet B (#55, #56) poza zakresem,
bez wpisu D-065. #75 (ręczny test iOS Safari + VoiceOver) zostaje po stronie właściciela.

## Co zrobiono

| Issue | Zmiana |
|---|---|
| #76 | `public/assets/js/nav.js`: Escape wycisza podgląd tylko, gdy kursor jest nad grupą (`g.item.matches(':hover')`); wcześniej pierwsze najechanie po Escape z kursorem poza grupą nie otwierało panelu. Test dymny dla 1024/1280/1440; istniejący test „Escape przy kursorze nad przyciskiem” pokrywa przypadek odwrotny. |
| #77 | `src/components/Naglowek.astro`: przyciski grup w SSR bez `aria-expanded` i `aria-controls` (bez JS panele są widoczne, „zwinięte” było fałszywe, WCAG 4.1.2). `nav.js` nadaje `aria-expanded="false"` i `aria-controls` z id panelu przy przejęciu sterowania. `sprawdzNawigacjeSsr` (`tools/lib/smoke.cjs`) wymaga braku obu atrybutów w SSR i id panelu; 3 nowe zepsute warianty w `nawigacja.test.cjs`; test dymny 9g2 (bez JS, zablokowany `nav.js`, z `nav.js`; 1280 i 390). Punkt 3 issue (martwy przycisk w kolejności Tab bez JS) świadomie pominięty: przycisk bez stanu jest poprawny semantycznie, a zmiana elementu ruszyłaby CSS i geometrię. |
| #74 | `src/pages/wdrozenia.astro:131,144`: `/kadry-i-place.html`, `/finanse.html`. |
| migawki | `tools/baseline/index.html`, `tools/dom-contract.json` (`update-contract.cjs dist --snapshot`); `tools/baseline/index.baza.html` = migawka z `origin/main` (7517fcb, po T-053); `tools/etapy/zmiana-strony-glownej.json` przepisany na etap T-054 względem tej bazy: `aria-expanded` false→∅ ×3, `aria-controls` panel-rozwiazania/dzialy/wiedza→∅, `nav.js?v=fc6be8ba`→`1e471b0f`; bez wyjątków geometrii. Wygląd i geometria bez zmian (test geometrii względem main OK). |

## Testy (kontener Linux, Node 22, build z kluczem z migawki)

| Krok | Wynik |
|---|---|
| `npm run build` | `0`, 17 stron |
| `npm run test:tools` | 251/251, 0 pominiętych |
| `npm run check:dist` (też z `REVAGY_BAZA_REF=origin/main`, jak w CI) | 6/6 kroków OK |
| `test:smoke --serve=dist` | 598/598 (pierwszy przebieg 595/598: mój test 9g2 za krótko czekał na animację panelu, poprawione; 2 testy czasowe — „bez pustej klatki” 1440 i `/#kalkulator` 390 — przeszły w ponownym przebiegu bez zmian kodu) |

## Stan

- 2026-12-04: PR #78 do `main` (kod: 1de37c1, poprawka listy zmian po CI: patrz commit), czeka na merge właściciela.
- 2026-12-04: PR #78 scalony przez właściciela do `main` jako merge `7e2143f` (7e2143fc62cdff6139cf8dfeb0bacaf4abef9e80); wydanie na revagy.pl w T-055. Status uzupełniony w T-056.
