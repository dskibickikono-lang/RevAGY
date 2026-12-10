# Plan paczki C — układy podstron (T-20261210-020)

Baza: `main` 84e641f. Zakres: 9 stron usług + kontakt i polityka. Strona główna, `styles.css` i `app.js` bez zmian
(D-015, D-068: zrzuty głównej w CI pokażą 0 różnic). Kierunek A (D-048): tylko istniejące klasy i tokeny,
nowe reguły wyłącznie w `podstrony.css` (ładowany tylko przez `PodstronaLayout`).

## 1. Co z paczki C jest już na main (nie powtarzam)

| Issue | Stan na 84e641f |
|---|---|
| #123 tabele z klawiatury | zamknięte (PR 202) |
| #128 og:image z kadru, separator | zrobione (PR 204, 9e64be4); issue otwarte tylko przez tytuł kontaktu, ten jest w D-073 i na main |
| #109 MetaUdostepnien, graf strony | zrobione (PR 187); zostaje `hasForm` liczone w `kontakt.astro` |
| #126/#127 `fetchpriority`, plakat bez `lazy` | zrobione (PR 205) |
| #116 `zasob(film.kadr)` | zrobione (PR 196); zostają id FAQ bez prefiksu |

## 2. Stan „przed” (pomiar lokalny, build 84e641f)

- Zrzuty 11 stron × 390 i 1280: `/mnt/project-files/paczka-c/przed/` (+ `pomiary.json`). Poziomego przewijania: 0/22.
- Wysokość przy 390: sprzedaż 16 267 px, agenci-ai 14 739, integracja 11 583, finanse 11 373, kadry 11 355,
  produkcja 10 463, wdrożenia 10 107, dla-firm 9 117, dane 8 958.
- LCP przy 390 (Playwright, CPU ×4): **dane-i-bezpieczeństwo 1 284 ms, integracja 1 488 ms, produkcja 1 364 ms** —
  element LCP to nagłówek/akapit w `.reveal` (start z `opacity:0`, 0,9 s). Pozostałe 6 stron: 288–360 ms.
- Blok „Poradniki do tego tematu”: 1 karta na 4 stronach (dane, kadry, produkcja, sprzedaż), 2 na dla-firm —
  przy 1280 karty stoją przy lewej krawędzi pod wyśrodkowanym nagłówkiem (siatka 3 kolumn, puste 1–2 kolumny).
- Linia „Jak mierzone” w opisach wdrożeń (drobny druk, 6–15 wierszy przy 390): sprzedaż 567 px, agenci-ai 378,
  wdrożenia 357, finanse 210, produkcja 189, integracja 126, kadry 126.
- Plakaty filmów podstron: 9 plików JPG 100–137 KB; te same obrazy w WebP q78 ≈ 36%, w AVIF ≈ 26% rozmiaru.

## 3. Zmiany do zgody (per podstrona)

| # | Co | Strony | Pliki | Zmienia wygląd? |
|---|---|---|---|---|
| C1 | Karty poradników wyśrodkowane, gdy są 1–2 (szer. karty jak w siatce 3 kolumn); telefon bez zmian | dane, kadry, produkcja, sprzedaż (1 karta), dla-firm (2) | `wiedza/PoradnikiTematu.astro` (zmienna `--n`), `podstrony.css` | tak, położenie kart przy ≥ 901 px |
| C2 | #126: pierwsza sekcja treści po scenie pojawia się od razu, bez animacji wejścia; dalsze sekcje bez zmian | 9 stron usług (efekt mierzalny na dane, integracja, produkcja) | `podstrony.css` | tak, ruch w 1. sekcji pod sceną |
| C3 | „Jak mierzone” zwinięte w `<details>` jak istniejące „Szczegóły techniczne”; tekst bez zmian, w HTML | sprzedaż, agenci-ai, wdrożenia, finanse, produkcja, integracja, kadry | `OpisWdrozenia.astro`, 1 zdanie FAQ na `wdrozenia.astro` („w linii” → „w polu”) | tak, krótsze opisy (−126…−567 px przy 390) |
| C4 | Plakaty AVIF/WebP z JPG jako zapas (`<picture>`), obraz bez zmian | 9 stron usług (scena przy ≥ 561 px, kadr agenci-ai) | `ScenaPodstrony.astro`, `MiejsceNaFilm.astro`, nowe pliki w `public/assets/video/` | nie |
| C5 | Porządki bez zmiany HTML: prefiks id w `Pytania` (#116), `hasForm` z klucza w kontakt (#109); zamknięcie #109, #116, #123-reszta, #128 | dla-firm, kontakt | `Pytania.astro`, `kontakt.astro`, `BaseLayout.astro` | nie |

Makiety (te same strony z wstrzykniętym CSS/JS, nie kod docelowy): `/mnt/project-files/paczka-c/makieta/`
— całe strony sprzedaż i dla-firm (390, 1280) oraz wycinki poradników przed/po.

Ryzyko C3: metodologia pomiaru znika z pierwszego widoku obok liczb (wiarygodność). Jeśli to ważniejsze niż
długość strony — pominąć C3. C2: bez zmiany stylu animacji pozostałych sekcji i strony głównej.

## 4. Poza zakresem (zależności do koordynatora)

- #127 minifikacja/podział CSS — konfiguracja builda (`astro.config`, `package.json`), zakres paczki A.
- #127 hero MP4, #125 — strona główna (D-015).
- #108, #114 (`integrations/`), #115 moduł UTM (`public/assets/js`) — inny zakres plików.

## 5. Wykonanie po zgodzie

Jeden PR (C1–C5) albo dwa (wygląd C1–C3 / technika C4–C5). Kontrola: build, `check:dist`, `test:tools`, smoke
z bazą `origin/main`, zrzuty głównej (0 różnic), zrzuty „po” 11 stron × 390/1280, pomiar LCP jak w pkt 2.
Merge robi właściciel. Bez wdrożenia.
