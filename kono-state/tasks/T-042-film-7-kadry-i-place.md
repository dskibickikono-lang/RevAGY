---
id: T-042
title: Etap filmowy F7 — film w miejscu na film strony /kadry-i-place.html
channel: pm-local
requested_by: owner
status: wdrozone
created: 2026-11-29
updated: 2026-11-29
branch: feat/film-7-kadry-i-place
base: main (260ba18)
depends_on: T-034, T-023
pr: https://github.com/dskibickikono-lang/RevAGY/pull/58 (scalony do main: 40888e5, wdrożone w T-044)
sha: 10205d8 (film i kontrakt; runda 1: ade49f9, pliki filmu: 6591ac0); kolejne commity zmieniają tylko kartę
decisions: [D-022, D-032, D-033, D-038]
---

# T-042 — Film F7: kadry i płace

Zlecenie zakładało numer T-036. Na `main` (260ba18) karty T-036…T-041 były już zajęte, więc według
`kono-state/tasks/README.md` karta dostaje pierwszy wolny numer, T-042.

## Cel

Film zastępuje kadr w miejscu na film strony `/kadry-i-place.html` (D-022), według wzorca F6 (T-023).
Pokazuje arkusz godzin od odbioru do kadr i płac, zgodnie z tekstem obok filmu. Ewidencja trafia do jednej kolejki,
a pięć pól jest odczytanych i sprawdzonych przed zapisem. Godziny poza zakresem nie są zapisywane i czekają
na decyzję osoby z kadr i płac. Po zatwierdzeniu znacznik przechodzi na „Kadry i płace”. W scenie są tylko teksty,
które miał już szkielet z T-034: bez nowych liczb, bez nazw systemów, firm i osób (D-033, D-038).
Plik strony `src/pages/kadry-i-place.astro`, układ i style zostają bez zmian. Strona główna i pozostałe strony
nie zmieniają się ani o bajt.

## Zakres

1. `tools/scenes/kadry-i-place.html`: oś czasu 14 s, kadr startowy w 12 s (`POSTER_AT`) z kompozycją
   dotychczasowego kadru. Mechanika i rytm jak w `tools/scenes/finanse.html`, teksty szkieletu bez zmian.
   - 0–1,6 s (Odbiór, oś 0 %): panele, źródła „Arkusz godzin” i „Umowa”, nazwy pól i oś widoczne przez cały czas.
     Karta „Ewidencja godzin” (`#doc`) pojawia się w kolejce od 0,6 s.
   - 1,6–7,0 s (Odczyt 25 %, od 4,6 s Kontrola 50 %): pięć pól wypełnia się po kolei: wartość, po 0,4 s plakietka
     i zmiana koloru ramki. Pracownik, okres, stawka i premia dostają ramkę zieloną `rgba(25, 183, 122, .55)`
     (jak `.field.ok`). Godziny („poza zakresem”) dostają ramkę `--accent` `rgba(255, 91, 20, 1)` (jak `.field.warn`),
     bo ta pozycja jest wstrzymana jako wyjątek.
   - 7,0–12,0 s (Wyjątki, oś 75 %): w panelu „Wyjątek do decyzji” pojawiają się kolejno `.acc-title`, `#r-opis`,
     `#r-dekretacja`, `#who` („Czeka na: osoba z kadr i płac”) i `#decide` („Zatwierdzam”, „Do poprawy”).
   - 12,0 s: kadr startowy.
   - 12,1–13,3 s: „Zatwierdzam” krótko się wciska i dostaje obwódkę zaznaczenia, a „Do poprawy” przygasa.
     Znacznik osi przechodzi z „Wyjątki” (75 %) na „Kadry i płace” (100 %) w 12,35–12,85 s.
   - 13,3–13,9 s: wszystkie elementy, ramki pól, zaznaczenie przycisku i znacznik wracają płynnie do stanu z 0 s.
   - Panele i oś mają `position: relative`. Animowane elementy (transform i opacity) tworzą własne konteksty stosu
     i bez tego rysowałyby się nad cieniem panelu obok. Karta „Ewidencja godzin” byłaby wtedy przy prawej krawędzi
     jaśniejsza niż w dotychczasowym kadrze.
2. `src/config/filmy.mjs`: `czasSekundy: 14`, `dataPublikacji: '2026-11-29'` dla `kadry-i-place`.
3. `tools/etapy/film-kadry-i-place.json`: porównanie B kontraktu dla tego filmu (`tools/compare-film.cjs`).
4. Runda 2:
   - trzy pliki z artefaktu `media-<sha>` (workflow „Render mediów”) do `public/assets/video/`;
   - usunięcie `kadry-i-place-kadr.jpg`;
   - kontrakt z builda CI w stanie „film” przez `tools/update-contract.cjs`.

## Runda 1 (2026-11-29): weryfikacja lokalna sceny

Wykonana w worktree na VPS: tylko zrzuty pojedynczych klatek Chromium (Playwright), bez renderu filmu (D-032).

- Kadr w 12 s porównany ze zrzutem szkieletu z `main` w 12 s:
  - PSNR 56,1 dB;
  - 357 z 1 440 000 pikseli różni się o więcej niż 8 poziomów, wszystkie w wygładzaniu liter plakietek
    (warstwa kompozytowana).
  - Przed dodaniem `position: relative` wynik wynosił 49,4 dB i był widoczny pas przy prawej krawędzi `#doc`.
- PSNR względem opublikowanego `kadry-i-place-kadr.jpg`: nowa klatka 47,5 dB, zrzut szkieletu 47,2 dB.
  Różnicę daje kompresja JPG.
- Pętla: klatka z 13,95 s jest identyczna pikselowo z klatką z 0 s.
- Stan DOM w 26 chwilach osi czasu zgodny z zakresem (krycie elementów, kolory ramek, położenie znacznika, przycisk).
- Lokalny `astro build` niemożliwy: Node na VPS ma wersję 22.23.3, a Astro wymaga ≥22.23.4. Build, `check:dist`,
  test dymny i Lighthouse sprawdza CI. Lokalnie testy narzędzi dały 117 zaliczonych, 15 pominiętych i 0 błędów.
  `compare-film` i `check-podstrony-css` OK.

## Runda 2 (2026-11-29)

- „Render mediów” dla `ade49f9` (run 46211075480) wyrenderował film. Pliki zgodne z `SHA256SUMS` artefaktu:

  | Plik | Waga | Limit |
  |---|---:|---:|
  | mp4 | 282 564 B | 1 100 000 B |
  | webm | 356 219 B | 700 000 B |
  | kadr startowy | 125 469 B | 150 000 B |

  Oba pliki filmu: 14,0 s, 1600×900, 30 kl./s (h264 i vp9).
- Kadr startowy z CI wobec dotychczasowego `kadry-i-place-kadr.jpg`: PSNR 56,3 dB (kompozycja 1:1).
- Klatki mp4 z 18 chwil osi czasu wobec zrzutów sceny: PSNR 37–43 dB (kompresja h264). Wyjątek to 13,45 s (32 dB),
  środek szybkiego powrotu pętli, gdzie wynik zaniża przesunięcie o pół klatki przy wyciąganiu klatki.
  Klatka z innej chwili osi dałaby ok. 20 dB.
- `6591ac0`: trzy pliki filmu dodane, `kadry-i-place-kadr.jpg` usunięty. CI czerwone zgodnie z oczekiwaniem:
  30 problemów walidatora, wszystkie w `kadry-i-place.html` i w plikach filmu.
- `10205d8`: kontrakt odtworzony z `dist-roboczy` (build CI) przez `tools/update-contract.cjs`. Zmieniły się
  tylko wpis `kadry-i-place.html` (ramka filmu i dane strukturalne) i `publicFiles` (+3 pliki, −kadr).
  Lokalnie na tym `dist` `check-all` przeszedł 6 z 6 kroków. `compare-film` potwierdził zgodność z etapem
  `film-kadry-i-place`. Przewidziany manifest: `17591beafee453b4e59fb4cac8772bb80f4cb725cc81609cb4442d9c00374d51`.

## Wynik CI (2026-11-29)

Przebieg dla `10205d8` (run 46211724823), zielony:

- `check:dist`: 6 z 6 kroków, 74 pliki, 14/14 stron zgodnych z kontraktem i z zapisanym HTML.
  Manifest `17591beafee453b4e59fb4cac8772bb80f4cb725cc81609cb4442d9c00374d51`, taki sam jak przewidziany.
- `compare-film`: zmienia się tylko `kadry-i-place.html`, ramka filmu i dane strukturalne.
- Testy narzędzi: 132 z 132.
- Test dymny: 346 z 347, 0 błędów, 1 pominięty. `kadry-i-place.html` w stanie „film”:
  - wybrane źródło i odtwarzanie w kadrze;
  - przycisk pauzy i wznowienia z `aria-pressed`;
  - odpowiedź 206 na zakres bajtów;
  - film wstrzymany przy ograniczonym ruchu;
  - ramka 16:9 w 1280 i 390 px.
- Testy `wydanie.sh`: 16 z 16. Nginx: 28 z 28. Kopia Matomo: 9 z 9.

## Lighthouse (2026-11-29)

Przebieg dla `10205d8` (run 46211724813): wszystkie progi spełnione. Telefon, mediana z 3 przebiegów.

| `kadry-i-place.html` | Wynik | Próg |
|---|---:|---:|
| Wydajność | 100 | 90 |
| Dostępność | 96 | 95 |
| SEO | 100 | 100 |

Wynik jest taki sam jak w stanie „kadr” (run 46211075490). Niezaliczony audyt `color-contrast` był już przed filmem
i występuje też na innych podstronach. To pomiar builda z CI, nie produkcji.

## Do akceptacji właściciela

- Film na podglądzie:
  - tempo wypełniania pięciu pól i wyróżnienie godzin kolorem ostrzegawczym;
  - chwila, w której znacznik przechodzi z „Kontrola” na „Wyjątki”;
  - zaznaczenie „Zatwierdzam” i przejście znacznika na „Kadry i płace” tuż przed powrotem pętli.
- Wydanie na produkcję: osobna zgoda, procedura `deploy/PROMPT-AGENT-VPS.md`.
