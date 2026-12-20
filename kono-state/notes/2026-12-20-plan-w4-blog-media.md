# Plan paczki W4: UX bloga, treści i media (20.12.2026)

Karta `T-20261220-080`, gałąź `agent/w4-blog-media`, `main` @ `3617b50`. Tylko plan: kodu nie ma do akceptacji.

## Co sprawdziłem (fakty z `main`)

- **#369 spis treści:** szablon wpisu już ma spis (od PR 278), ale włącza się dopiero powyżej 1 200 słów
  (`PROG_SPISU_SLOW`). Najdłuższy z 32 wpisów ma ok. 1 075 słów treści, więc spis nie pokazuje się nigdzie (0 z 32).
- **#316 treści z akceptacją:** zrobione w PR 397 (`/marketing-revops.html`, sekcja „Treści z akceptacją człowieka”
  ze schematem, D-097 pkt 1). Do zamknięcia.
- **#320 awatar:** brief zatwierdzony (D-097 pkt 3), sam awatar to praca SPOTKAJ STUDIO poza repo.
- **#321 grafiki:** są 2 schematy SVG na `/marketing-revops.html`; we wpisach bloga 0 grafik.
- **#328 linki zewnętrzne:** jednorazowy przegląd 17 adresów z wpisów: 16 odpowiada (200/202), 1 do sprawdzenia
  ręcznie (`uodo.gov.pl/pl/138/4533`, brak odpowiedzi w 12 s z kontenera).

## Blok A — w zakresie wątku, bez decyzji biznesowej (PR po akceptacji planu)

| # | Co | Pliki | Ryzyko |
|---|---|---|---|
| #369 | Spis treści od 5 nagłówków H2 zamiast od 1 200 słów; istniejąca lista i styl `wiedza.css` bez zmian | `src/lib/wiedza/kolekcja.mjs`, `src/pages/wiedza/[strona].astro` | niskie; spis pojawi się we wszystkich 32 wpisach (każdy ma ≥ 5 H2), zrzuty 390/1280 w PR |
| #326 | Własne obrazy OG 1200×630 dla 7 hubów i listy `/wiedza.html` (nazwa i opis klastra, bez liczby wpisów) | `public/assets/img/wiedza/hub-*.jpg`, `src/lib/wiedza/obrazy.mjs`, `[wiedza].astro`, `[strona].astro` | niskie; **potrzebny tryb hubów w `tools/render-images.cjs`** (poza zakresem, patrz C) |
| #331 | Filtr działów na `/wiedza.html` (odnośniki do hubów, działają bez JS) + wyszukiwanie po tytule i opisie | `src/pages/[wiedza].astro`, `wiedza.css`; **nowy plik JS i test poza zakresem** | niskie; CLS przy filtrowaniu, karty ukrywane bez animacji |

## Blok B — wymaga decyzji Dawida

| # | Decyzja | Rekomendacja |
|---|---|---|
| #317 | Ósmy klaster „Marketing i RevOps” (zmiana D-065 pkt 4, nowy wiersz rejestru) | **Tak**: hub `/wiedza/marketing-i-revops.html`, usługa `/marketing-revops.html`; 4 wpisy w 2 PR (2+2), poza kalendarzem D-095; bez liczb z projektu klienta |
| #330 | Słownik pojęć `/wiedza/slownik.html` (nowa strona) | **Tak, bez zmiany menu**: 20–30 haseł, odnośniki z listy wpisów i z wpisów; lista haseł najpierw do akceptacji; wpis w `llms.txt` osobno (plik poza zakresem) |
| #321 | Schematy SVG w treści wpisów | **Pilot**: 2 schematy w 2 wpisach (paleta i kroje bez zmian, D-048/D-097 pkt 4), reszta po akceptacji pilota |
| #318 | Materiał do pobrania + zapis (druga fala, D-065 pkt 11) | **Odłożyć**: wymaga bramki formularza, CRM, RODO i polityki prywatności; wrócić po #317 |

## Blok C — poza zakresem wątku (do koordynatora)

- **#343** strona 404 (`src/pages/404.astro`, `analytics.js`, smoke), **#333** adres rezerwacji (`index.astro`, testy),
  **#332** cele Matomo (`analytics.js`, panel, `docs/`), **#344** Speculation Rules (`deploy/nginx`, test nginx, wydanie),
  **#328** narzędzie linków (`tools/`, `.github/`) — pasują do wątku CI/serwera (W3).
- **#319** filmy z lektorem, **#320** awatar — produkcja SPOTKAJ STUDIO, decyzje właściciela (pilot, budżet, umowa), bez kodu teraz.
- Zgoda na pliki spoza zakresu dla bloku A: tryb hubów w `tools/render-images.cjs` (#326) oraz nowe pliki
  `public/assets/js/wiedza-filtr.js` i `tools/tests/js-wiedza-filtr.test.cjs` (#331). Bez tej zgody #331 tylko jako
  odnośniki do hubów (bez wyszukiwania), a #326 czeka.

## Kolejność po akceptacji

1. PR 1: #369 (+ poprawka linku #328, jeśli martwy).
2. PR 2: #326 i #331 (po zgodzie na pliki z bloku C).
3. PR 3–5: #317 (klaster + 2 wpisy, potem 2 wpisy), #330 lista haseł → strona, #321 pilot — po decyzjach z bloku B.

Kontrole każdego PR: `npm run build`, `check:dist`, kontrole `wiedza`, smoke, zrzuty 390/1280. Wydanie na revagy.pl tylko
po zleceniu i dosłownej zgodzie SSH.
