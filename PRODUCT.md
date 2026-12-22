# Product

<!-- impeccable:product-schema 1 -->

Kontekst produktu dla skilli projektowych (Impeccable czyta ten plik przed pracą nad wyglądem).
Źródło prawdy dla decyzji: `kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md`. Gdy ten plik i rejestr
się różnią, wygrywa rejestr. System wizualny opisuje `kono-state/notes/audyt-design/DESIGN.md`
(inwentaryzacja z 22.11.2026) i `kono-state/notes/audyt-design/komponenty.md`; tokeny w kodzie:
`public/assets/css/styles.css` (`:root`) i `public/assets/css/podstrony.css`.

## Platform

web

## Users

Właściciele, zarządy i kierownicy działów (finanse, kadry i płace, sprzedaż, produkcja i logistyka) w polskich
firmach B2B. Segment: firmy 50–250 osób (D-044, D-071), także na stronach `dla-firm`, `finanse`, `sprzedaz`
i `wdrozenia`. Przychodzą z wyszukiwarki, z poleceń i z LinkedIn, oceniają, czy REVAGY zdejmie
z zespołu ręczne przepisywanie danych między systemami.

## Product Purpose

revagy.pl sprzedaje usługi REVAGY: automatyzację procesów i wdrożenia AI w B2B (D-001), w tym produkty
Lead Engine (D-053) i REVAGY Agent AI (D-063). Sukces strony to zapytanie z formularza lub umówiona
bezpłatna konsultacja jednego procesu, po której następuje płatny audyt 1 990 zł netto, potem wdrożenie
(D-019, D-028, D-061).

## Positioning

Większe projekty niż proste automatyzacje poczty (D-043): systemy bez przepisywania danych (D-017),
wizyta robocza u klienta w każdym wdrożeniu (D-052), stała cena wdrożenia podana po audycie (D-041),
dowody z produkcji z ujawnieniem powiązań z Grupą KONO (D-054, D-055).

## Operating Context

- Strona statyczna Astro (`output: 'static'`), ręcznie pisany CSS i vanilla JS w `public/assets/`;
  bez Tailwinda, bez React, bez bundlowania klienta. 13 stron usług i informacji oraz blog `/wiedza/`
  (lista, 7 hubów, 30 wpisów; 51 adresów w mapie strony), wspólna nawigacja i stopka (D-064).
- Build wyłącznie w CI (D-010); wydanie na serwer tylko za zgodą właściciela.
- Testy: `npm run build`, `npm run test:tools`, `npm run check:dist`, test dymny Playwright.

## Capabilities and Constraints

- **Strona główna: obecne elementy zostają, zmiany według D-089.** Jej wygląd, animacje, wideo, motyw, kolory,
  krój i odstępy chronią zrzuty ekranu w 4 szerokościach w CI (D-005, D-021, D-068). Drobne, techniczne poprawki
  bez istotnej zmiany wyglądu i treści agent robi sam w PR. Przebudowa układu, dodanie albo usunięcie dużej sekcji,
  zmiana oferty, tekstów sprzedażowych, mediów lub stylistyki wymaga wcześniejszej zgody właściciela (D-089).
- Podstrony: kierunek A „Scena wszędzie” (D-048), własny plik układu (D-031), miejsce na film (D-022).
- Nazwy własne systemów: w treści stron, nagłówkach i opisach wdrożeń tylko kategorie (D-018, D-033).
  Wyjątki: taśma logotypów na stronie głównej (D-050) oraz jedna lista „Przykładowe systemy, z którymi
  integrujemy” na 6 podstronach, wyłącznie z białej listy `tools/nazwy-systemow.json` (D-070). Ta sama lista
  trafia do luster `*.html.md`, `llms-full.txt` i `api-static/offerings.json` (D-079); poza nią w plikach maszynowych
  nazw nie ma.
- Nie kopiujemy zasobów, tekstów ani logotypów strony wzorcowej (D-003).
- Treści i interfejs po polsku, język biznesowy. Wyjątek: wersje językowe w katalogach rynków (`/en/` i kolejne),
  publikowane po zatwierdzeniu treści przez właściciela (D-103).

## Brand Commitments

- Nazwa REVAGY wersalikami (D-007). Opis marki = słowa właściciela z LinkedIn (`src/config/marka.mjs`, D-014).
- Telefon, NIP, REGON i adres są publiczne w stopce i danych strukturalnych (D-007, D-014). Reguły skilli,
  które każą je ukrywać, tu nie obowiązują.
- Styl: jasna baza, ciemne zaokrąglone sceny z poświatą, jeden gorący akcent pomarańczowy, animowany interfejs
  zamiast zdjęć, kroje Onest, Instrument Sans i JetBrains Mono (szczegóły w DESIGN.md z audytu).

## Evidence on Hand

- Opisy wdrożeń i liczby: `src/data/dowody.mjs`; wpisuje je wyłącznie właściciel (D-034). Puste pole = brak
  elementu na stronie.
- Cytaty klientów tylko z pisemnymi zgodami (D-054). Ceny „od” pakietów Start i Scale na `/dla-firm.html`
  i w kaflach strony głównej (D-072, D-076); cena pilota Enterprise jeszcze bez kwoty (D-030). Nie wymyślać
  liczb, klientów, cytatów, zdjęć ani logotypów.
- Na stronie nie ma fotografii; obraz to filmy z animowanymi ekranami i makiety w CSS.

## Product Principles

1. Najpierw jasno, co sprzedajemy i komu, potem efekt wizualny.
2. Każda liczba ma źródło i metodę pomiaru albo jej nie ma.
3. Zmiany małymi etapami. Drobne poprawki od razu w PR; nowa strona, menu, strona główna, oferta i ceny
   z planem i akceptacją właściciela (macierz autonomii w `docs/jak-pracujemy.md`).
4. Spójność z istniejącym systemem zamiast nowych tokenów i wariantów.

## Accessibility & Inclusion

Cel: WCAG 2.2 AA (kontrast 4,5:1, przycisk wstrzymania filmów, `prefers-reduced-motion`, fokus nie chowa się
pod banerem; D-046, D-056, D-057).
