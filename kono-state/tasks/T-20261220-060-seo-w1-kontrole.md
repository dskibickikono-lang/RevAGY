---
id: T-20261220-060
title: Plan SEO W1 — kontrole dat, security.txt, wieku wpisów prawnych, Lighthouse podstron i kart zadań (#324, #341, #327, #334, #338)
channel: pm-local
requested_by: owner
status: zmergowane (PR #405 e3ac84b)
created: 2026-12-20
updated: 2026-12-26
branch: agent/seo-w1-kontrole
base: main (85f5b96)
issue: "#324, #341, #327, #334, #338"
---

# T-20261220-060 — SEO W1: kontrole w narzędziach i CI

Decyzja właściciela 20.12.2026 (plan SEO W1): kroki „narzędzia i CI” według macierzy autonomii
(`docs/jak-pracujemy.md`), agent w PR bez pytania. Merge PR robi właściciel.

## Zakres

1. **#324, wariant minimalny B.** Nowy krok `daty` w `check:dist` (`tools/lib/daty-kontrole.cjs`): dla stron
   `src/pages/*.astro` z datą `aktualizacja` (stała, `sprawdzDate('…')` na głównej, atrybut na kontakcie) porównanie
   z datą ostatniego commita pliku. Commit nowszy = ostrzeżenie, nie błąd. Bez gita albo przy płytkiej historii
   kontrola jest pomijana z jedną linią informacji. Wpisy bloga pominięte. Strona główna tylko sprawdzana (D-058, D-089).
2. **#341.** `Expires` w `dist/.well-known/security.txt`: < 60 dni ostrzeżenie, po dacie błąd.
3. **#327.** Wpisy `temaPrawny: true` (bez szkiców) z `src/content/wiedza/*.md`: najnowszy `zrodla[].stan`
   > 180 dni ostrzeżenie z listą, > 365 dni błąd. Źródła tylko czytane.
4. **#334.** `tools/lighthouse.json`: dopisane `dla-firm`, `wdrozenia`, `produkcja-i-logistyka`, `marketing-revops`,
   `obsluga-klienta` (progi 90/95/100 jak pozostałe podstrony). Blog bez zmian (zestaw `wiedza`, próbka w PR).
   Test: każda podstrona z `tools/podstrony.json` i strony stałe mają pomiar.
5. **#338.** Sprostowanie 19 kart `w-przegladzie` ze scalonym PR (tylko `channel: pm-local`) na
   `zmergowane (PR #…, SHA)`; duplikat `T-20261217-040` (karta #91, PR #304, scalona później) → `T-20261217-042`.
   Test `tools/tests/karty-zadan.test.cjs`: unikalne `id:` i nazwa pliku zaczynająca się od `id`.

## Poza zakresem (do decyzji albo osobnego PR)

- **#324 w CI:** job `build-test-package` ma `actions/checkout` z domyślną głębokością 1, więc krok `daty` w CI
  się pomija („płytka historia git”). Żeby działał w CI, potrzebne `fetch-depth: 0` (zmiana `.github/`, poza tym PR).
  Automat liczący datę z gita przy buildzie (wariant A) to dalszy krok.
- **#338, część 2:** kontrola „karta z linkiem do scalonego PR nie może mieć `w-przegladzie`” (wymaga API GitHub
  albo pełnej historii) — nie zrobiona.
