---
id: T-053
title: Jednolita nawigacja, stopka i okruszki na 17 stronach (hybryda Revolut Q4 2026)
channel: pm-local
requested_by: owner
status: wdrozone (7517fcb, wydanie 7e2143f)
created: 2026-12-03
updated: 2026-12-06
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

1. **Jedno źródło danych i wspólne komponenty dla 17 stron:**
   - `src/config/nawigacja.mjs` (3 symetryczne grupy 4/4/4: *Rozwiązania*, *Dla działów*, *Wiedza* + *Przykłady wdrożeń* `/wdrozenia.html` + para CTA *Policz oszczędność czasu* `/#kalkulator` i *Umów konsultację* `/kontakt.html` + 5-kolumnowa stopka + `okruszkiStrony()`).
   - `src/components/Naglowek.astro` (jedno drzewo SSR w pojedynczym `<nav>` z 13 unikalnymi adresami podstron bez duplikacji, natywny `popover` + `popovertarget` jako wariant bez JS, kompaktowy przycisk *Konsultacja* + *Menu* w zamkniętym pasku telefonu, `aria-current="page"`).
   - `src/components/Stopka.astro` (wspólna 5-kolumnowa stopka z `<h4 aria-level="2">` wg `T-021`) i `src/components/Okruszki.astro` (2-poziomowe widoczne okruszki poza `<main>` na 15 podstronach, zgodne 1:1 z `BreadcrumbList`).
   - Podłączenie w `src/layouts/BaseLayout.astro` i `src/layouts/PodstronaLayout.astro` na wszystkich 17 stronach (w tym `/kontakt.html`, `/polityka-prywatnosci.html` i `/404.html` z dodanym `id="start"` oraz skip linkiem jako 1. dzieckiem `<body>`).
   - Dwa naturalne linki w treści `src/pages/wdrozenia.astro` (umowy → `/kadry-i-place.html`, raport zarządu → `/finanse.html`; bez mylącego linku integracji do agentów AI i bez nowych liczb).
2. **Skrypt `nav.js`, poprawka `analytics.js` i style `styles.css`:**
   - Wydzielenie logiki nawigacji z `app.js` do jednego lekkiego `public/assets/js/nav.js` ładowanego na wszystkich 17 stronach (zaktualizowane `expectedScripts` w `tools/validate-dist.cjs`, `tools/podstrony.json` oraz kontrola składni w `tools/test-formularz.cjs`).
   - Maszyna stanów desktop W3C Disclosure (hover preview 100 ms, płynne przełączanie bez pustej klatki, klik przypinający, `Enter`/`Spacja`, `Escape` ze zwrotem fokusu i wyciszeniem hover, brak otwierania samym `Tab`, `tabindex="-1"` na linkach zamkniętych paneli w 0 ms bez psucia animacji i bez dokładania `[inert]` poza tłem nakładki).
   - Nakładka modalna mobile (`role="dialog"`, `aria-modal="true"`, `aria-label="Menu główne"`, `inert` na całym tle w tym skip linku i banerze zgody także dodanym później przez `MutationObserver`, focus trap, zwrot `scrollY`, obsługa `/#kalkulator`, `Escape`, zmiany szerokości, `popstate`/`hashchange`/`pageshow`).
   - Poprawka w `public/assets/js/analytics.js`: wyłączenie `window.scrollBy` w `focusin` przy otwartym menu (`banner.inert || .site-header.menu-open`), wszystkie niezmienniki nienaruszone.
   - Poprawki wizualne po przeglądzie zrzutów w `public/assets/css/styles.css`: zastąpienie krzywego lewego obrysu `inset 3px 0 0` na zaokrąglonej pigułce aktywnego linku czystą kropką + subtelnym obrysem całej pigułki, oraz zastąpienie uciętej kreski `width: 32px` na mobile kropką aktywnego działu przed etykietą (kontrast `var(--ink)` / `var(--paper)` > 15:1, wsparcie `forced-colors`).
3. **Bramki CI i testy:**
   - `.github/workflows/ci.yml`: dodano krok `npm run test:tools` po `Build`.
   - `tools/lib/smoke.cjs`, `tools/smoke-test.cjs`, `tools/tests/nawigacja.test.cjs`: walidacja SSR surowego HTML 17 stron, pełna macierz Playwright (`320`–`1440` + `360×640` + krajobrazy `640×360` i `844×390`), powiększenie tekstu 200%, baner zgody + `analytics.js`, wariant bez JS i z zablokowanym `nav.js`, zagnieżdżony `404` (`/nie-ma/takiej/strony`), ścieżka `Konsultacja → formularz → fg_first_touch`, CLS nagłówka/okruszków (`0`), aktualizacja `sprawdzMenuHref` na `/#sekcja`.
   - `tools/tests/agenci-ai.test.cjs`: zgodnie z `D-064` zawężono sprawdzenie pojedynczego linku do `agenci-ai.html` na stronie głównej do `<main>` (przy sprawdzeniu po jednym w nagłówku i stopce).
   - Zsynchronizowano `tools/baseline/index.baza.html`, `tools/baseline/index.html` (z kluczem Turnstile), `tools/dom-contract.json` i `tools/etapy/zmiana-strony-glownej.json`.

## Weryfikacja lokalna (końcowy stan przed PR)

| Krok | Wynik |
|---|---|
| `npm run build` (`PUBLIC_TURNSTILE_SITEKEY` z migawki) | `0` (`17` stron, `16` w `sitemap.xml`, `16` luster `.html.md`, `0` pustych nagłówków w `llms-full.txt`) |
| `npm run test:tools` | `0` — **251/251** |
| `npm run check:dist` | `0` — **6/6** kroków OK (17/17 stron, migawka, lista zmian, CSS, treść, filmy, testy) |
| `npm run test:smoke` (`--serve=dist`) | `0` — **589/589**, `0` błędów, `0` pominiętych |
| `npm run test:form` | `0` — **15/15** grup sprawdzeń |
| `npm run test:deploy` | `0` — **16/16** |
| `npm run test:nginx` | `0` — **75/75** |
| `npm run test:kopia` | `0` — **9/9** |
| `npm run test:lighthouse` (11 stron, 3 przebiegi) | `0` — Dostępność **100** i SEO **100** na wszystkich 11 stronach; Wydajność **93** (`index.html`, próg 80) oraz **95–100** na 10 podstronach |

## Uwagi do decyzji i odbioru PR

- **Wyjątek geometrii `header` w `tools/etapy/zmiana-strony-glownej.json`:** porównanie z bazą renderuje stary HTML nagłówka z nowym `styles.css`, przez co na `390 px` stary HTML daje `1075 px` zamiast `65 px`. Faktyczna wysokość nowego nagłówka strony głównej jest identyczna z bazą sprzed `T-053` (`73 px` na `1280×800` i `65 px` na `390×844`) i pilnuje jej osobny test w `tools/smoke-test.cjs`.
- **Wymagany test ręczny poza Chromium przed formalną deklaracją pełnej zgodności WCAG 2.2 AA:** przejście głównych ścieżek na prawdziwym **iOS Safari z VoiceOver** (otwarcie/zamknięcie nakładki, blokada scrolla bez skoku i zwrot pozycji, grupy, CTA, `/#kalkulator`) oraz na desktopie z czytnikiem ekranu.
