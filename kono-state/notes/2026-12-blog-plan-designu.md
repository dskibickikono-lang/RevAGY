# Blog REVAGY — plan architektury informacji i designu (karta T-20261204-003)

Stan: 04.12.2026, `main` = `f27e012`. Plan bez kodu strony. Makiety do akceptacji w `2026-12-blog-makiety/`.
Wymagania: poziom co najmniej strony głównej, wyłącznie istniejące tokeny i kroje, zgodność z D-015, D-048 i D-064.
Plan podstaw: `2026-12-blog-plan-podstaw.md`; plan budowy: `2026-12-blog-plan-budowy.md`.

## 1. Makiety (do akceptacji)

Makiety to statyczne strony złożone z prawdziwego HTML podstrony z `dist/` (nagłówek, okruszki, scena, stopka) i nowej treści
`<main>`. Ładują `public/assets/css/styles.css`, `podstrony.css` i jeden plik makiety `makieta-blog.css`, w którym są
wyłącznie tokeny i wartości ze `styles.css` (zasady jak w nagłówku `podstrony.css`). Teksty oznaczone „[Tekst makiety]”
i „[liczba]” są miejscami na treść — liczby w finalnych wpisach pochodzą z rejestru twierdzeń.

| Widok | Makieta | Zrzuty 320 / 390 / 844×390 / 1280 |
|---|---|---|
| Listing `/wiedza.html` | `makieta-wiedza.html` | `zrzuty/wiedza-{320,390,844x390,1280}.jpg` |
| Hub klastra `/wiedza/finanse.html` | `makieta-hub-finanse.html` | `zrzuty/hub-finanse-{…}.jpg` |
| Wpis `/wiedza/ksef-faktury-kosztowe.html` | `makieta-wpis.html` | `zrzuty/wpis-{…}.jpg` |
| Panel „Wiedza” po zmianie E0-5 | (z listingu) | `zrzuty/menu-wiedza-1280.jpg` |
| Obraz udostępnienia wpisu | `makieta-og.html` | `zrzuty/og-wpis-1200x630.jpg` |

Jak otworzyć: z katalogu głównego repo uruchom dowolny serwer statyczny (np. `python3 -m http.server`) i otwórz
`/kono-state/notes/2026-12-blog-makiety/makieta-wpis.html`. Sprawdzone w Chromium: 0 błędów JS, brak poziomego
przewijania na żadnej z 4 szerokości.

Makiety pokazują nagłówek i stopkę **po** zmianie E0-5 („Wszystkie artykuły” zamiast „Ile kosztuje audyt automatyzacji”,
adresy poradników po migracji, link „Kanał RSS” w stopce). To podgląd decyzji, która wymaga osobnego „tak” (plan 004, sekcja 10).

## 2. Architektura informacji

```
Strona główna
└─ Wiedza (/wiedza.html)                        ← menu „Wiedza” › „Wszystkie artykuły” (E0-5), stopka
   ├─ Finanse (/wiedza/finanse.html)            ← chip w scenie listingu, kafel „Tematy”, okruszki
   │   └─ wpis (/wiedza/<slug>.html)            ↔ strona usługi /finanse.html („Poradniki do tego tematu”)
   ├─ … 5 pozostałych klastrów (+ ewentualnie 7., P-1)
   └─ Jak powstają nasze materiały (/wiedza/jak-powstaja-materialy.html)  ← podpis „Zespół REVAGY” na wpisie
```

Okruszki: listing 2 poziomy, hub 3, wpis 4 (Strona główna / Wiedza / Klaster / Wpis). Dziś okruszki mają 2 poziomy
(D-064 pkt 1 mówi o „widocznych 2-poziomowych okruszkach” na 15 podstronach). Głębsze okruszki dotyczą tylko nowych stron bloga
i nie zmieniają okruszków 15 obecnych podstron. **Pytanie P-2:** czy uznajesz to za zgodne z D-064 (rekomendacja: tak,
D-064 opisuje obecne strony; ścieżka bloga odpowiada adresowi), czy wpisujemy to jako uzupełnienie D-064 razem z E0-5.

W menu „Wiedza” zostaje układ 4/4/4 (E0-5). Wpis i hub podświetlają grupę „Wiedza” w nagłówku (`jest-aktywna`), choć ich
adresu nie ma w grupie — reguła „adres zaczyna się od `/wiedza`” w `Naglowek` (karta 011).

## 3. Szablony

### 3.1 Listing `/wiedza.html`
1. Okruszki.
2. Scena tytułowa kierunku A (D-048): `ScenaPodstrony` bez plakatu, H1, wstęp, chipy 6 klastrów jako linki SSR do hubów
   (`chip chip-glass`, cel dotyku ≥ 44 px).
3. Wpis wyróżniony: `card card-night` z etykietą, tytułem, zdaniem, metadanymi i tezą (`stat-num`/`stat-label` jak na głównej).
4. „Wszystkie artykuły”: siatka kart 3 / 2 / 1 kolumny (≥ 1101 / 561–1100 / ≤ 560 px), najnowsze na górze.
5. „Tematy”: 6 kafli hubów z liczbą wpisów.
6. Wezwanie końcowe `#wezwanie` (ten sam blok co na podstronach).

### 3.2 Hub klastra
Okruszki, scena z etykietą „Temat”, H1, wstępem (unikalny tekst, 2–3 zdania), przyciski „Zobacz, co automatyzujemy w…”
(strona usługi) i „Umów bezpłatną konsultację”; tekst filarowy jako karta wyróżniona; siatka wpisów; blok „Usługa”;
wezwanie końcowe.

### 3.3 Wpis
1. Okruszki (4 poziomy).
2. Scena: etykieta klastra (link do huba), H1, lead-odpowiedź 2–3 zdania (`lead`), linia metadanych: „Zespół REVAGY”
   (link do strony o redakcji), „Opublikowano …”, „Aktualizacja …”, „N min czytania”.
3. Kolumna treści ok. 70 znaków (`.tresc`): „Dotyczy usługi: …”, ramka „W skrócie” (lista definicji: dla kogo, co zmienia,
   ile trwa, ile kosztuje — wartości wyłącznie z rejestru, np. D-025, D-028/D-061), spis treści przy tekście > 1200 słów
   (zwykła lista linków do `h2`, bez JS), sekcje `h2`, jedno „zdanie do cytowania” na sekcję (ramka z pomarańczową kreską,
   jak `blockquote` w `.dowod`), tabele `doc-table`, lista kontrolna `ticks`.
4. CTA w treści po pierwszej lub drugiej sekcji (ciemna ramka, `btn btn-light`) i wezwanie końcowe. Oba prowadzą na
   `/kontakt.html` (formularz nie obsługuje parametru tematu; atrybucja przez zdarzenie Matomo, plan 002 sekcja 11).
5. FAQ (`Pytania`) tylko przy polu `pytania`.
6. „Czytaj dalej”: 3 karty z pola `powiazane`.

Bez obrazów stockowych i bez obrazu na górze wpisu (pierwszy ekran = scena, jak podstrony). Grafika w treści tylko jako
schemat przepływu lub tabela. Bez przyklejonego CTA, newslettera i lead magnetów (E0-11).

### 3.4 Karta wpisu
`card card-mist` bez stałej wysokości 500 px; etykieta klastra, tytuł `h4` (link rozciągnięty na kartę, jedna pozycja
w kolejności tabulacji), jedno zdanie, metadane (czas czytania, data aktualizacji). Fokus: obrys `--accent-deep` na całej karcie.

### 3.5 Obraz udostępnienia (karta 008)
Ta sama scena co `og.jpg` (poświaty `--accent`/`--rose`/`--plum`, welon, logo, pigułka adresu). Zmienne: etykieta klastra,
tytuł (do 3 wierszy, 62 px), teza (jedna liczba z rejestru + opis do 2 wierszy). Deterministyczny render w CI (D-032).

## 4. System wizualny — reguły dla karty 010

- Tylko tokeny i wartości ze `styles.css`: kolory `--paper`, `--mist`, `--mist-2`, `--line`, `--ink`, `--ink-2`,
  `--accent`, `--accent-deep`, `--night*`, `--on-night*`, `--glass-light`; kroje Onest / Instrument Sans / JetBrains Mono;
  skala `--fs-*`; promienie `--r-xl/lg/md`; `--wrap`, `--gutter`, `--ease`, `--header-h`.
- Istniejące klasy przed nowymi: `cta scena`, `hero-shade`, `card card-mist/night`, `chip`, `stat-num`, `ticks`, `doc-table`,
  `section`, `section-tight`, `section-head left`, `btn btn-light/glass/dark`, `okruszki`.
- Nowe style bloga w osobnym pliku (np. `public/assets/css/wiedza.css`), ładowanym tylko przez layout bloga. `styles.css`
  i `podstrony.css` bez zmian, więc główna i 16 podstron bez zmian bajtowych CSS. `check-podstrony-css` rozszerzony na
  nowy plik (te same zakazy).
- Ruch: `load-in` w scenie i `reveal` w sekcjach jak na podstronach; `prefers-reduced-motion` wyłącza animacje (istniejące
  reguły). Bez nowych animacji.
- Działanie bez JS: wszystko w HTML SSR; JS tylko nawigacji, zgody i analityki.
- Dostępność WCAG 2.2 AA: kontrast AA (makiety używają tylko par kolorów już obecnych na podstronach; pomiar axe w karcie 010), cele ≥ 24 px, chipy ≥ 44 px,
  tabela przewijana z `tabindex="0"`, `role="region"` i nazwą (rozwiązanie **#123** dla bloga; obecne 7 stron poprawia
  osobny PR z #123), widoczny fokus, `aria-current` w okruszkach i chipach, jeden `h1`.
- Wydajność: zero obrazów nad zgięciem na wpisie (LCP = tytuł sceny), kroje z wyprzedzeniem jak podstrony, obrazy
  w treści z wymiarami i `loading="lazy"`. Progi Lighthouse 90 / 95 / 100 (wydajność / dostępność / SEO).

## 5. Uwagi z makiet do budowy

- Na 320–390 px listing z 12 kartami ma ok. 6 700 px wysokości (390 px). To zgodne z poziomem podstron (do 15 tys. px, #129),
  ale przy > 20 wpisach wchodzi paginacja.
- Długie tytuły kart łamią się na 3–4 wiersze przy 320 px; limit tytułu 70 znaków z planu 002 to utrzymuje.
- Etykieta „[klaster: pytanie do Dawida]” na dwóch kartach czeka na P-1.
- Panel „Wiedza” na 1280 px: „Wszystkie artykuły” jako pierwsza pozycja mieści się w 4 kolumnach; najdłuższa etykieta
  („Ile kosztuje ręczne przepisywanie danych”) łamie się na 2 wiersze, jak dziś.

## 6. Narzędzia projektowe w budowie

Na `main` są od T-058 (PR #132) skille Impeccable i tasteskill oraz `PRODUCT.md`. W kartach 010 i 013 sesje mogą użyć
`/impeccable critique` i `audit` na stronach bloga jako drugiej opinii; kolejność nadrzędności: rejestr decyzji →
`PRODUCT.md` i `kono-state/notes/audyt-design/DESIGN.md` → Impeccable → tasteskill (zgodnie z `CLAUDE.md`). Na stronie głównej
tylko `critique`/`audit` bez edycji. Skille nie zastępują porównania zrzutów z tymi makietami.

## 7. Kryteria akceptacji makiet (dla Dawida)

1. Układ listingu, huba i wpisu (sekcje 3.1–3.3) — „tak” albo lista poprawek.
2. Wzór obrazu OG (3.5).
3. Pytanie P-2 (okruszki 3–4-poziomowe).
Zgoda na E0-5 (menu i stopka) to osobna decyzja z planu 004, sekcja 10 — makieta tylko ją pokazuje.
