---
id: T-20261224-020
title: Referencje klientów na stronie głównej i przy wdrożeniach
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-24
updated: 2026-12-24
branch: skibiai/project-thread-iybi7h
base: main (e42b789)
depends_on: skany podpisanych listów i pisemne zgody (właściciel)
pr: https://github.com/dskibickikono-lang/RevAGY/pull/454
---

# T-20261224-020 — referencje klientów

**Cel klienta:** osoba wybierająca wykonawcę widzi, kto podpisał się pod pracą REVAGY i jakie firmy są ze sobą powiązane.
**Zgoda:** właściciel, 24.12.2026: 08:06 UTC „Tak” (plan i projekt), 13:35 UTC polecenie dalszej pracy bez czekania na skany.
Bez scalania i publikacji. Numer zmieniony z 010 na 020, bo 010 ma już karta z PR #453.

## Zakres

| Plik | Zmiana |
|---|---|
| `src/data/referencje.mjs` | miejsce na sześć listów (puste) i warunki publikacji |
| `src/components/Referencje.astro` | sekcja `#referencje`: trzy cytaty na głównej, wszystkie gotowe na `/wdrozenia.html` |
| `src/pages/index.astro`, `src/pages/wdrozenia.astro` | wstawienie sekcji (główna: przed pakietami; wdrożenia: po liście) |
| `public/assets/css/styles.css` | style sekcji na istniejących tokenach |
| `tools/tests/referencje.test.cjs` | testy warunków publikacji |

List pojawia się na stronie dopiero z kompletem treści, zgodą spółki i osoby oraz porównaniem ze skanem (D-034).
List z Grupy KONO bez zdania ujawnienia zatrzymuje build (D-055). Listów, skanów, cytatów i nazwisk nie ma w repo.

## Do publikacji brakuje

1. Skanów podpisanych listów i pisemnych zgód spółek oraz osób.
2. Decyzji właściciela o etykietach powiązań i zdaniu ujawnienia (D-020, D-055).
3. Zgody właściciela na sekcję na stronie głównej (D-089), wpisu w `tools/etapy/strona-glowna.json` i wiersza w rejestrze decyzji.

## Wycofanie

Cofnięcie jednego PR.

## Wynik kontroli

W opisie PR #454.
