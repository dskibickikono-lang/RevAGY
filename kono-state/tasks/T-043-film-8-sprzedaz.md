---
id: T-043
title: Etap filmowy F8 — film w miejscu na film strony /sprzedaz.html
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-29
updated: 2026-11-29
branch: feat/film-8-sprzedaz
base: main (40888e5)
depends_on: T-032, T-042, T-023
pr: https://github.com/dskibickikono-lang/RevAGY/pull/59 (scalony do main: f81e13f, wdrożone w T-044)
sha: 1c2e7d8 (film i kontrakt; runda 1: 5f71714); kolejne commity zmieniają tylko kartę
decisions: [D-022, D-027, D-032, D-033, D-038]
---

# T-043 — Film F8: sprzedaż

Numer z `origin/main` (40888e5, po scaleniu PR #58 z filmem F7): najwyższa karta to T-042, więc ta karta to T-043.

## Cel

Film zastępuje kadr w miejscu na film strony `/sprzedaz.html` (D-022), według wzorców F6 (T-023) i F7 (T-042).
Pokazuje zapytanie od odbioru do przypisania handlowca, zgodnie z tekstem obok filmu:
- zapytanie z formularza na stronie trafia do jednej kolejki;
- pięć pól jest odczytanych i sprawdzonych przed zapisem;
- zapytanie trafia do CRM z oceną według kryteriów, handlowcem przypisanym według regionu i zadaniem dla handlowca;
- handlowiec dostaje powiadomienie.

W scenie są tylko teksty, które miał już szkielet z T-032. Nie ma nowych liczb ani nazw systemów (D-033, D-038).
Firma w przykładzie to „POLPAK” bez formy prawnej (D-027; `tools/tests/film.test.cjs` odrzuca formy prawne w scenach).
Plik strony `src/pages/sprzedaz.astro`, układ i style zostają bez zmian. Strona główna i pozostałe strony
nie zmieniają się ani o bajt.

## Zakres

1. `tools/scenes/sprzedaz.html`: oś czasu 14 s, kadr startowy w 12 s (`POSTER_AT`) z kompozycją
   dotychczasowego kadru. Mechanika jak w `tools/scenes/finanse.html` i `tools/scenes/kadry-i-place.html`,
   teksty szkieletu bez zmian. Inaczej niż w F6 i F7: w 12 s proces jest już domknięty, czyli znacznik stoi na „CRM”
   (100 %), a powiadomienie jest widoczne. Tak wygląda dotychczasowy kadr.
   - 0–1,5 s (Odbiór, oś 0 %): panele, źródła, nazwy pól, etykiety wierszy CRM i oś widoczne przez cały czas.
     Źródło „Formularz na stronie” (`#src-formularz`) płynnie się podświetla w 0,2–0,8 s, do stanu `.src.on`:
     ramka `--accent`, tło `rgba(255, 91, 20, .12)`. Karta „Zapytanie — POLPAK · formularz na stronie” (`#doc`)
     pojawia się od 0,6 s.
   - 1,5–6,8 s (Odczyt, oś 25 % od 2,0 s): pięć pól wypełnia się po kolei: wartość w 2,1 / 3,0 / 3,9 / 4,8 / 5,7 s.
     Po 0,4 s pojawia się plakietka, a ramka pola przechodzi na zieloną `rgba(25, 183, 122, .55)` (jak `.field.ok`).
     Ostatnie pole jest gotowe w 6,5 s.
   - 6,8–9,2 s (Ocena 50 % w 6,8–7,3 s, Przypisanie 75 % w 7,9–8,4 s): w panelu „Zapisane w CRM” pojawiają się
     `.acc-title` (7,0 s) i `#r-ocena` (7,3 s), potem `#r-handlowiec` (8,2 s) i `#r-zadanie` (8,6 s).
   - 9,2–12,8 s (CRM, oś 100 % w 9,2–9,8 s): od 9,9 s wchodzi zielona pigułka `#sent` („Powiadomienie
     do handlowca wysłane”), z krótkim przesunięciem i skalą od 0,96. Od 10,5 s scena stoi i jest czytelna.
   - 12,0 s: kadr startowy.
   - 13,3–13,9 s: wszystkie elementy, podświetlenie źródła, ramki pól i znacznik wracają płynnie do stanu z 0 s.
   - Panele i oś mają `position: relative`. Animowane elementy tworzą własne konteksty stosu i bez tego rysowałyby
     się nad cieniem panelu obok, jak w F7.
   - `#doc` nie ma klasy `.t` (`will-change`). Ruch i krycie nadal liczy `TL.apply`. Jako osobna warstwa
     kompozytowana karta miała inaczej wygładzony tekst niż w kadrze ze szkieletu: PSNR klatki z 12 s spadał
     z 60,7 do 47,3 dB, a różnice skupiały się na napisach karty.
2. `src/config/filmy.mjs`: `czasSekundy: 14`, `dataPublikacji: '2026-11-29'` dla `sprzedaz`.
3. `tools/etapy/film-sprzedaz.json`: porównanie B kontraktu dla tego filmu (`tools/compare-film.cjs`).
4. Runda 2:
   - trzy pliki z artefaktu `media-<sha>` (workflow „Render mediów”) do `public/assets/video/`;
   - usunięcie `sprzedaz-kadr.jpg`;
   - kontrakt z builda w stanie „film” przez `tools/update-contract.cjs`.

## Runda 1 (2026-11-29): weryfikacja lokalna sceny

Wykonana w worktree `/home/kono/work/revagy-f8` na VPS. Zrzuty pojedynczych klatek robił Chromium (Playwright),
w tych samych ustawieniach co `tools/render-kadr.cjs`. Filmu lokalnie nie renderowano, bo renderuje go CI (D-032).

- Klatki PNG z 14 chwil: 0; 0,8; 2,5; 4,5; 6,5; 7,5; 8,5; 9,5; 10,5; 12,0; 12,5; 13,45; 13,5; 13,95 s.
  W środowisku sesji klatek nie dało się wyświetlić jako obrazu, bo narzędzie zwracało surowe bajty pliku.
  Ocenę wzrokową zastąpiły pomiary poniżej. Obraz do oceny właściciela to kadr i film z artefaktu CI (runda 2).
- Kadr w 12 s wobec zrzutu szkieletu z `main` w 12 s:
  - PSNR 60,7 dB;
  - 421 z 1 440 000 pikseli różni się o więcej niż 8 poziomów, prawie wszystkie w wygładzaniu liter plakietek
    pól (warstwy kompozytowane, jak w F7).
  - Z `#doc` jako warstwą kompozytowaną wynik wynosił 47,3 dB (2 227 pikseli, napisy karty).
- PSNR (RGB) względem opublikowanego `sprzedaz-kadr.jpg`: nowa klatka 42,85 dB, zrzut szkieletu 42,90 dB.
  Różnicę daje kompresja JPG.
- Pętla: klatka z 13,95 s jest identyczna pikselowo z klatką z 0 s.
- Stan DOM w 43 chwilach osi czasu jest zgodny z zakresem: krycie elementów, kolory ramek pól i źródła, położenie
  znacznika, kolory kroków.
- Geometria w tych samych 43 chwilach, 0 problemów:
  - elementy statyczne (panele, paski, źródła, pola, etykiety, wiersze, kroki, piny) stoją w tym samym miejscu;
  - pudełka elementów animowanych mają stały rozmiar i położenie;
  - poświaty stoją;
  - widoczne napisy nie nakładają się, nie wychodzą poza panel i kadr, a wartości nie są ucinane wielokropkiem.
- Tekst sceny (parser z `tools/lib/html.cjs`) jest identyczny z tekstem szkieletu z `main`.
- Testy narzędzi: 117 zaliczonych, 15 pominiętych (wymagają `dist`), 0 błędów.
- Commit `5f71714`, PR #59.

## Runda 2 (2026-11-29)

- „Render mediów” dla `5f71714` (run 46219056780) wyrenderował film (plan: `sprzedaz film`). Artefakt
  `media-5f717140f197b4f29d2ed43652e3f3d063cdd44e`, pliki zgodne z jego `SHA256SUMS`:

  | Plik | Waga | Limit | SHA-256 |
  |---|---:|---:|---|
  | `sprzedaz.mp4` | 286 029 B | 1 100 000 B | `441637c7eafb3ea6c420ff2cdac5b53e5f74e425eb5fe6817212a8f91c1bdf60` |
  | `sprzedaz.webm` | 353 476 B | 700 000 B | `a5fa4c61e1315b165290031f72955006a6ad7b0402e176e11edf754e705492eb` |
  | `sprzedaz.jpg` (kadr startowy) | 128 392 B | 150 000 B | `5e8b1be0f35a26574db577ad6ace98d7c2e7842bac1204bd238465f9d2e951a8` |

  Oba pliki filmu: 14,0 s, 1600×900, 30 kl./s (h264 z 420 klatkami i vp9).
- Kadr startowy z CI wobec dotychczasowego `sprzedaz-kadr.jpg`: PSNR 56,7 dB (kompozycja 1:1). Różnice dotyczą
  1 150 pikseli w wygładzaniu liter plakietek.
- Klatki mp4 z 12 chwil osi czasu (0; 0,8; 2,5; 4,5; 6,5; 7,5; 8,5; 9,5; 10,5; 12,0; 12,5; 13,5 s) wobec lokalnych
  zrzutów sceny: PSNR 37,6–42,1 dB (kompresja h264). Kontrola przesunięcia: klatka mp4 z 8,5 s wobec zrzutów
  z 7,5 i 9,5 s daje ok. 26 dB, więc film jest zgodny z osią czasu sceny.
- Trzy pliki filmu dodane do `public/assets/video/`, `sprzedaz-kadr.jpg` usunięty.
- Lokalny build z publicznym kluczem witryny z `tools/baseline/index.html` (Node 22.23.4), potem
  `node tools/update-contract.cjs dist`. Zmieniły się tylko:
  - `pages["sprzedaz.html"]`: pola `videos`, `keyedElements`, `localRefs`, `jsonLd`;
  - `htmlBaseline["sprzedaz.html"]`;
  - `publicFiles`: +3 pliki filmu, −kadr.
- `REVAGY_BAZA_REF=origin/main npm run check:dist`: 6 z 6 kroków.
  - `validate-dist`: 76 plików, 60/60 assetów zgodnych bajtowo, 14/14 stron zgodnych z kontraktem DOM
    i z `htmlBaseline`, `index.html` zgodny z migawką.
  - Przewidziany manifest: `db84f67191b648c677cd6b36ff1bf4facf39c561691f5158176e86ec046484c1`.
  - `compare-home`: strona główna bajtowo równa migawce, migawka równa bazie.
  - `compare-film`: zmiany odpowiadają etapowi `film-sprzedaz`, czyli tylko `sprzedaz.html` (ramka filmu
    i dane strukturalne).
  - Testy narzędzi: 132 z 132.
- `npm run test:smoke -- --serve=dist`: 351 z 351, 0 błędów, 0 pominiętych. `sprzedaz.html` w stanie „film”:
  - wybrane źródło i odtwarzanie w kadrze;
  - przycisk pauzy i wznowienia z `aria-pressed`;
  - odpowiedź 206 na zakres bajtów;
  - film wstrzymany przy ograniczonym ruchu;
  - ramka 16:9 w 1280 i 390 px.
- Commit `1c2e7d8`. „Render mediów” dla niego (run 46219840499) pominął scenę, bo pliki filmu są w repozytorium,
  a scena nie zmieniła się od poprzedniego wypchnięcia.

## Wynik CI (2026-11-29)

Przebieg dla `1c2e7d8` (run 46219840439, „Build, testy i artefakt wydania”), zielony:

- `check:dist`: 6 z 6 kroków, 76 plików, 14/14 stron zgodnych z kontraktem i z zapisanym HTML.
  Manifest `db84f67191b648c677cd6b36ff1bf4facf39c561691f5158176e86ec046484c1`, taki sam jak przewidziany lokalnie.
- `compare-film`: zmienia się tylko `sprzedaz.html`, ramka filmu i dane strukturalne.
- Testy narzędzi: 132 z 132.
- Test dymny: 349 z 350, 0 błędów, 1 pominięty (geometria strony głównej względem bazy, bo strona główna jest
  identyczna z bazą).
- Testy `wydanie.sh`: 16 z 16. Nginx: 28 z 28. Kopia Matomo: 9 z 9.

## Lighthouse (2026-11-29)

Przebieg dla `1c2e7d8` (run 46219840477, „Lighthouse podstron”, Lighthouse 13.6.0): wszystkie progi spełnione.
Telefon, mediana z 3 przebiegów.

| `sprzedaz.html` | Wynik | Próg |
|---|---:|---:|
| Wydajność | 100 | 90 |
| Dostępność | 96 | 95 |
| SEO | 100 | 100 |

Wynik jest taki sam jak w stanie „kadr” (run 46219056831 dla `5f71714`). Niezaliczony audyt `color-contrast` był już
przed filmem i występuje też na innych podstronach. To pomiar builda z CI, nie produkcji.

## Do akceptacji właściciela

- Film na podglądzie (artefakt `media-5f717140f197b4f29d2ed43652e3f3d063cdd44e` albo pliki w PR):
  - podświetlenie „Formularz na stronie” i wejście karty zapytania w pierwszej sekundzie;
  - tempo wypełniania pięciu pól (co 0,9 s);
  - kolejność w panelu „Zapisane w CRM”: ocena przy kroku „Ocena”, handlowiec i zadanie przy „Przypisanie”;
  - wejście pigułki „Powiadomienie do handlowca wysłane” po dojściu znacznika do „CRM” (ok. 9,9 s);
  - spokojny odcinek ok. 10,5–13,3 s i powrót pętli w 13,3–13,9 s.
- Wydanie na produkcję: osobna zgoda, procedura `deploy/PROMPT-AGENT-VPS.md`.
