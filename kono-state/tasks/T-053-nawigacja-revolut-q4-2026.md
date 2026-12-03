---
id: T-053
title: Jednolita nawigacja, stopka i okruszki na 17 stronach (hybryda Revolut Q4 2026)
channel: pm-local
requested_by: owner
status: w-toku
created: 2026-12-03
updated: 2026-12-03
branch: feat/t053-nawigacja-revolut-q4-2026
base: main (b2fadeb)
depends_on: T-047, T-048, T-052
decisions: [D-015, D-021, D-033, D-034, D-056, D-058, D-060, D-064]
plan: kono-state/notes/2026-12-03-plan-nawigacja-revolut-q4-2026.md
---

# T-053 — nawigacja, stopka i okruszki (`D-064`)

Wykonanie zatwierdzonego planu v2 (`D-064`) po ostatecznym review technicznym. Pełny plan i sekcja
„Korekty po ostatecznym review technicznym (T-053)”: `kono-state/notes/2026-12-03-plan-nawigacja-revolut-q4-2026.md`.

## Ustalenia review (skrót sekcji korekt planu)

- **K1 — adresy od `/`:** walidator obsługuje `/`, `/#sekcja`, `/plik.html` na 17 stronach (na `404.html` ich wymaga), ale
  nie sprawdza kotwic → sprawdza je nowy test SSR. Do zmiany: `sprawdzMenuHref` i jego test, selektory starej nawigacji
  w `smoke-test.cjs`, test `agenci-ai.test.cjs` (dotąd liczył `href="agenci-ai.html"` w całym HTML i przechodziłby
  przypadkiem). „Umów konsultację” na stronie głównej: `#kontakt` → `/kontakt.html` (§2.1 planu).
- **K2 — okruszki:** poza `<main>` (przed `<main id="start">`), na `--paper`, style w `styles.css` (kontakt i polityka nie
  ładują `podstrony.css`; `check-podstrony-css.cjs`), ostatnia pozycja z `aria-current="page"`, jedno źródło
  `okruszkiStrony()` dla `BreadcrumbList` i widoku.
- **K3 — `nav.js`:** cały blok „nagłówek” z `app.js` przechodzi do `nav.js` (17 stron); `expectedScripts`,
  `podstrony.json`, kontrola składni w `test-formularz.cjs`; `analytics.js` — tylko warunek w `focusin`;
  `MutationObserver` nadaje `inert` banerowi, który pojawi się przy otwartym menu.
- **K4 — bez JS:** bez skryptów inline (walidator, CSP) — wygląd bazowy = wygląd z JS; desktop `:hover`/`:focus-within`
  bez `nav-js`, telefon natywny `popover` + `popovertarget`; `nav.js` przejmuje sterowanie bez przesunięć.
- **K5 — szerokości:** 320 px wymaga węższego przycisku „Konsultacja” (14 px, 44 px wysokości); 1021–1279 px — pismo 14 px
  i mniejsze odstępy (przy 15 px pasek ma ok. 1085 px); panel desktopu `absolute` względem nagłówka (blok zawierający
  od `backdrop-filter`); nakładka w top-layer; kompaktowe „Konsultacja” jako osobny link poza `<nav>`.
- **K6 — CI:** `test:tools` deterministyczny (245 testów, ok. 25 s); krok po `Build`; lista zmian strony głównej wylicza
  każdą różnicę nagłówka i stopki, `footer` w `geometria.sekcje`.
- **K7 — treść:** dwa zdania z odnośnikami na `/wdrozenia.html` (umowy → kadry i płace, raport zarządu → finanse), bez liczb.

Żadne ustalenie nie wymaga zmiany `D-015`, `D-021`, `D-060` ani `D-064`.

## Co zrobiono

Uzupełniane w trakcie wdrożenia (sekcja poniżej i opis PR).
