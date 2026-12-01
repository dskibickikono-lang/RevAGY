---
id: T-047
title: SEO i AEO strony głównej, llms-full.txt bez dziur, atrybucja przez 404 i politykę, porównania CI w trybie fail-closed
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-30
updated: 2026-12-01
branch: feat/t047-seo-aeo-glowna-llms-ci
base: main (79324f2)
depends_on: T-025, T-028, T-045
pr: https://github.com/dskibickikono-lang/RevAGY/pull/63 (CI zielone: build i testy, Lighthouse podstron)
decisions: [D-011, D-013, D-015, D-021, D-023, D-024, D-025, D-033, D-036, D-050, D-058]
---

# T-047 — SEO i AEO strony głównej, `llms-full.txt`, S-04, T-03, T-06, S-09

## Cel

Pierwszy z trzech kaskadowych PR programu właściciela z 30.11.2026 (T-047 → T-048 → T-049):

1. Optymalizacja SEO i AEO HTML strony głównej bez zmiany wyglądu, nawigacji i układu sekcji (D-058).
2. Domknięcie luk jakościowych z audytu kodu T-028: I-01..I-09 (generator `llms.txt`), S-04 (atrybucja),
   T-03 (porównania z bazą), T-06 i S-09 (kontrola treści i dat).

Zasada nadrzędna: każda reprezentacja treści (widoczny HTML, JSON-LD, `llms-full.txt`) pochodzi z jednego źródła
i jest pilnowana testem, który przy rozjeździe kończy CI kodem 1. Nic tu nie obiecuje pozycji w wyszukiwarce
ani cytowania w odpowiedziach AI: zmiany usuwają bariery odczytu maszynowego i rozjazdy encji.

## Stan wejściowy (zmierzony na 79324f2, build z kluczem Turnstile)

- `dist/llms-full.txt`: **72** puste nagłówki `####` (pytania FAQ w `<h3><button>`, I-01); makiety z hero
  (`Faktura FV/11/0412`, `Zamówienie 58 213`) i z ekranu procesu (`4 812 zadań`, `99,9%`) jako treść;
  taśma logotypów (D-050) z nazwami dostawców; tabele bez formatu GFM; zakładki pakietów zgubione, listy sklejone.
- `GITHUB_BASE_REF=nie-ma-takiej-galezi node tools/compare-film.cjs` → kod **0** („pomijam”);
  `compare-home.cjs` → kod **0** (cichy powrót do `index.baza.html`).
- JSON-LD strony głównej: 2 węzły (Organization, WebSite). `og:title`/`og:description` wpisane na stałe.
- `check-tresc.cjs`: tylko 10 podstron, bez JSON-LD; `'2026-02-31'` przechodzi build (S-09).
- Testy narzędzi: 132.

## Co zostało zmienione

| Obszar | Pliki | Zmiana |
|---|---|---|
| Metadane strony głównej | `src/pages/index.astro`, `src/layouts/BaseLayout.astro` | `<title>` „Automatyzacja procesów i agenci AI dla firm B2B \| REVAGY” (56 zn.), opis 154 zn. z warunkiem D-025; `og:title`/`og:description` z właściwości, nowe `twitter:title`/`twitter:description` (także w `PodstronaLayout.astro`). |
| Graf encji | `src/config/marka.mjs` (`grafStronyGlownej`), `src/data/uslugi.mjs` (nowy), `src/config/filmy.mjs` (`FILMY_GLOWNEJ`) | `Organization` (rozszerzone `knowsAbout`, `hasOfferCatalog` z 6 węzłami `Service` o tych samych `@id`, nazwach i opisach co na podstronach), `WebSite`, `WebPage` (`#glowna`, `dateModified` = stała `aktualizacja`), `FAQPage` z tej samej tablicy co `<Pytania>`, `VideoObject` filmu `agent-demo` (14 s, 1600×900, `uploadDate` z commita 8219d0d). Opisy usług podstron przeniesione do `src/data/uslugi.mjs` (wynik HTML podstron bez zmian w tym miejscu). |
| Semantyka i makiety | `src/pages/index.astro` | `aria-label` na `#hero-video` i `#dashboard-video`; `data-llms-ignore="true"` na `aside.hero-feed`, `.story-stage`, `.marquee`. |
| FAQ i linkowanie (L7) | `src/pages/index.astro`, `src/components/Pytania.astro` | Sekcja `#faq` z komponentu `Pytania` (ta sama struktura `.faq[data-faq] > .qa`); odnośniki pod odpowiedziami 1 i 2 do obu poradników. |
| Stopka (L7, D-011) | `src/layouts/BaseLayout.astro`, `src/layouts/PodstronaLayout.astro` | Kolumny po 5 pozycji: podstrony ofertowe, poradniki, LinkedIn (`rel="me"`). Pasek `header` bez zmian. |
| Generator `llms.txt` (I-01..I-09) | `integrations/llms-txt.mjs`, `src/config/daty.mjs` (nowy) | Tokenizer z pełnym rozbiorem atrybutów i `>` w cudzysłowach; przyciski w nagłówkach i `data-consent-open` jako treść; pomijanie `aside` i `data-llms-ignore`; tabele GFM; `summary`, `blockquote`, `code`; etykiety zakładek pakietów (`**Wdrożenie:**`, `**Stała opieka:**`); listy numerowane i rozdzielone; miękka granica elementów liniowych (`24/7`); odnośniki `[tekst](adres)`, bez przycisków `a.btn`; pusty nagłówek = błąd builda; `Identyfikator encji` w nagłówku obu plików, `Aktualizacja:` z `<lastmod>`; adres spoza `MARKA.url` lub brak daty w sitemapie = błąd. |
| Walidator | `tools/validate-dist.cjs`, `tools/lib/llms-kontrola.cjs` (nowy), `tools/lib/mp4.cjs` (nowy), `tools/lib/podstrona.cjs`, `tools/dom-contract.json` | Struktura Markdown (puste nagłówki, `#{7,}`, znaki sterujące, surowy HTML poza kodem w linii — I-06, tabele GFM, lokalne odnośniki); parytet 1:1 pytań FAQ: HTML ↔ `FAQPage` ↔ `llms-full.txt` na wszystkich stronach (72); graf strony głównej (`WebPage` = canonical/title/description, `og:*` i `twitter:*` = `<title>`/opis, `OfferCatalog` = `Service` podstron); `VideoObject` = nagłówek pliku MP4 (czas, wymiary); `WebPage.dateModified` = `<lastmod>`; `wejscie.js` w oczekiwanych skryptach 404, kontaktu i polityki. |
| Atrybucja (S-04) | `src/layouts/BaseLayout.astro`, `tools/test-formularz.cjs`, `tools/smoke-test.cjs` | `wejscie.js` na 404, `kontakt.html` i `polityka-prywatnosci.html` (po `kontakt.js`, przed `analytics.js`); E2E: wejście z UTM przez 404 i politykę → formularz na stronie głównej wysyła UTM i ścieżkę pierwszego wejścia; `wejscie.js` w kontroli składni ES2018. Klucz `fg_first_touch` i 7 pól bez zmian (D-036). |
| Porównania z bazą (T-03) | `tools/lib/baza.cjs`, `tools/compare-film.cjs`, `tools/compare-home.cjs`, `tools/smoke-test.cjs` | Wskazana baza (`GITHUB_BASE_REF`, `REVAGY_BAZA_REF`, `REVAGY_BAZA_PLIK`, `REVAGY_BAZA_KONTRAKT`), której nie da się wczytać → `BŁĄD: …` i kod 1 (`process.exitCode = main()`); `git fetch --no-tags --depth=1`; w teście dymnym błąd zamiast „pominięte”. |
| Kontrola treści (T-06, S-09) | `tools/lib/tresc.cjs`, `tools/check-tresc.cjs`, `tools/nazwy-systemow.json`, `tools/rejestr-twierdzen.json`, `src/config/podstrony.mjs`, `src/config/filmy.mjs` | Tryby `podstrona`, `glowna` (bez `form`, `time`, `[aria-hidden]`, `[data-llms-ignore]`, `.marquee`), `kontakt` (bez `#kontakt-form`), `dokument-prawny` (bez D-033 i rejestru); teksty JSON-LD z białej listy typów przez D-033, frazy i rejestr liczb; zaślepki (`TODO`, `undefined`, `null`, `{{`, `${`) i daty kalendarzowe; słownik nazw 20 → 45 z polem `odmiany`; 22 wpisy rejestru dla liczb strony głównej (źródło: D-023–D-026, D-030, kalkulator) i `index.html` w 5 istniejących wpisach; ścisła data RRRR-MM-DD w buildzie (S-09). |
| Kontrakty | `tools/baseline/index.baza.html`, `tools/baseline/index.html`, `tools/dom-contract.json`, `tools/etapy/zmiana-strony-glownej.json`, `public/sitemap.xml` | Baza = migawka `origin/main`; nowa migawka z kluczem Turnstile; `structuredData["index.html"].types` = 5 typów; lista 26 zmian; geometria: `#faq` i `footer`; `<lastmod>` strony głównej 2026-11-30. |
| Dokumenty | `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`, `kono-state/notes/audyt-kodu.md`, ta karta | D-058; stan pozycji audytu po T-047. |

## Zmiany HTML strony głównej i geometria

26 zmian względem migawki `main` (pełna lista: `tools/etapy/zmiana-strony-glownej.json`): 6 tekstów (tytuł, JSON-LD,
4 etykiety stopki), 12 atrybutów, 6 dodanych elementów, 0 usuniętych. Nawigacja, kotwice i kolejność `main > section` bez zmian.

| Element | 1280×800 | 1440×900 | 390×844 |
|---|---|---|---|
| `header` i wszystkie sekcje poza `#faq` | 0 px | 0 px (pomiar kolumn) | 0 px |
| `#faq` (akapit z odnośnikiem pod otwartą odpowiedzią 1) | +51,5 px | — | +51,5 px |
| `footer` | 0 px (496 px, kolumny w tych samych miejscach) | 0 px (500 px) | +77,5 px (siatka 2×2, jeden wiersz więcej) |
| Przewijanie w poziomie | 0 | 0 | 0 |

## Metryki przed → po

| Metryka | Przed (79324f2) | Po (T-047) |
|---|---:|---:|
| Puste nagłówki w `dist/llms-full.txt` | 72 | **0** |
| Pytania FAQ z parytetem HTML ↔ FAQPage ↔ `llms-full.txt` | 66 (bez strony głównej, bez `llms-full.txt`) | **72/72** |
| Tabele GFM w `llms-full.txt` | 0 | **15** |
| Węzły JSON-LD `index.html` | 2 | **5** (+ `OfferCatalog` z 6 `Service`) |
| `compare-film`/`compare-home` przy niedostępnej bazie | kod 0 | **kod 1** |
| Strony w `check-tresc` | 10 | **13** (+ JSON-LD) |
| Testy narzędzi (`node --test tools/tests/`) | 132 | **184** |

## Testy (lokalnie, worktree `/home/kono/work/revagy-t047`, Node 22.23.4, build z kluczem Turnstile)

- TDD: `tools/tests/llms-txt.test.cjs` — 22 testy czerwone na starym generatorze; testy T-03 (3) i `check-tresc` (nowe) czerwone przed zmianą.
- `npm run test:tools` — 184/184.
- `npm run check:dist -- --manifest-out=…` — 6/6 kroków OK (76 plików).
- `npm run test:smoke -- --serve=dist --zrzuty=…` — 357/357, geometria zgodna z listą.
- `npm run test:form`, `npm run test:deploy`, `npm run test:nginx`, `npm run test:kopia` — OK.
- `npm run test:lighthouse` (z `CHROME_PATH` Chromium Playwrighta, jak w CI) — wszystkie progi spełnione.

## Lighthouse (lokalnie, Lighthouse 13.6.0, telefon, mediana z 3 przebiegów)

Pełny przebieg 6 stron: `index.html` 82 / 100 / 100 (wydajność / dostępność / SEO; maszyna obciążona innymi procesami),
`kontakt.html` 99 / 100 / 100, `integracja-systemow.html`, `finanse.html`, `kadry-i-place.html`, `sprzedaz.html` 100 / 100 / 100.

Porównanie `index.html` na tej samej maszynie, kolejno, po dwa przebiegi po 3 pomiary:

| Build | Wydajność (3 pomiary) | LCP | TBT | CLS |
|---|---|---:|---:|---:|
| `main` (migawka 85d0f66) | 92, 93, 89 · 94, 92, 94 | 2 929–2 987 ms | 105–274 ms | 0,000 |
| T-047 | 89, 93, 90 · 93, 93, 90 | 3 078–3 135 ms | 71–255 ms | 0,000 |

Wniosek: CLS bez zmian (0,000), TBT w granicach wahań, LCP powtarzalnie ok. +0,1 s — koszt ok. 8 KB większego HTML
(graf JSON-LD w `<head>`). Próg CI (80) z zapasem. Ewentualne przeniesienie bloku JSON-LD na koniec `<body>`
to osobna zmiana HTML strony głównej do decyzji.

## Pliki `dist/` do wydania (względem `main`)

Zmienione (17): `index.html`, `404.html`, `kontakt.html`, `polityka-prywatnosci.html`, `integracja-systemow.html`,
`wdrozenia.html`, `dla-firm.html`, `dane-i-bezpieczenstwo.html`, `produkcja-i-logistyka.html`, `porownanie-rozwiazan.html`,
`jak-wybrac-pierwszy-proces.html`, `finanse.html`, `kadry-i-place.html`, `sprzedaz.html`, `llms.txt`, `llms-full.txt`, `sitemap.xml`.
Nowe: brak. Usunięte: brak. Razem w artefakcie: 76 plików.

## Czego nie zmieniono

- Wygląd, kolory, typografia, animacje, pasek nawigacji i kolejność sekcji strony głównej (D-015, D-021 poza D-058).
- D-033 i D-050: taśma logotypów zostaje na stronie (poza `llms-full.txt` dzięki `data-llms-ignore`).
- Klucz `fg_first_touch` i 7 pól (D-036). Zależności npm.

## Merge i wydanie

Merge i `deploy/wydanie.sh` wykonuje właściciel. PR #2 (T-048) i PR #3 (T-049) są rozgałęzione z tej gałęzi.
