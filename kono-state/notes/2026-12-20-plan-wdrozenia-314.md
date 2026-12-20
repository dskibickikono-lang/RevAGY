# #314: osobne strony wdrożeń + lista na /wdrozenia (plan do zgody)

Stan: main 3617b50, 20.12.2026. Decyzja właściciela z 18.12: „Tak, plus lista na /wdrozenia”.
Makieta (prawdziwy build Astro, niezacommitowany prototyp): zrzuty w tym folderze, kod w `makieta-prototyp.patch`.

## 1. Co powstaje

**9 stron `/wdrozenia/<slug>.html`**, jedna na każdy opis z `src/data/dowody.mjs`:

| Dział | Slug (stały, nie z tytułu) | Klucz w dowody.mjs | Indeksowana |
|---|---|---|---|
| Sprzedaż | `lead-engine-nocny-potok-leadow` | lead-engine | tak |
| Sprzedaż | `lead-i-crm-z-komunikatora` | sprzedaz-crm | nie, dopóki brak zdania „sytuacja przed” |
| Sprzedaż | `oferta-z-kalkulatora-i-komunikatora` | sprzedaz-oferty | tak |
| Sprzedaż | `zapytanie-u-handlowca-z-regionu` | sprzedaz-zapytania | nie, dopóki brak „Jak mierzone” |
| Kadry i płace | `umowy-bez-przepisywania` | agencja-pracy-umowy | tak |
| Kadry i płace | `alert-o-koncu-zezwolenia` | alert-zezwolenia | tak |
| Kadry i płace | `kontakt-z-kandydatem` | kandydaci-zgloszenia | tak |
| Finanse i zarząd | `raport-zarzadu-z-kilku-zrodel` | stan-zalogi | tak |
| Produkcja i logistyka | `raport-zmianowy-w-zakladzie` | pilotaz-produkcja | tak (krótka, sytuacja 1 zdanie) |

Reguła indeksowania (jak huby bloga): strona ma `noindex`, gdy brakuje któregoś z pól: sytuacja, co połączyliśmy, wynik, jak mierzone. Właściciel dopisuje brakujące zdanie i strona sama wchodzi do indeksu.

**Szablon** (zrzuty `wdrozenie-umowy-*.png`, wariant krótki `wdrozenie-zezwolenia-krotkie-*.png`):
1. Okruszki 3-poziomowe: Strona główna / Wdrożenia / tytuł.
2. Scena (kierunek A, D-048, bez plakatu): „Wdrożenie · dział”, tytuł, podpis (spółka albo rodzaj firmy, etykieta, skala), 2–3 duże liczby, 2 przyciski.
3. Sytuacja przed wdrożeniem.
4. Co połączyliśmy + tabela kategorii systemów (D-033) otwarta, nie zwinięta.
5. Wynik (punkty dosłownie jak dziś), „Jak mierzone” otwarte, cytat, zdanie ujawnienia Grupy KONO (D-055).
6. Inne wdrożenia z działu + link do strony działu.
7. Blok konwersji „Masz podobny proces u siebie?”.
- Dane strukturalne: `Article` (dział „Wdrożenie”) + `BreadcrumbList`; lustro `.html.md`, mapa strony, `llms.txt`, `case-studies.json` z polem `url`.
- Pola z issue „co zostaje u ludzi” i „czas wdrożenia”: dziś nie ma ich w danych, więc szablon ich nie pokazuje. Pojawią się, gdy wpisze je właściciel (D-034).

**Lista `/wdrozenia.html`** (zrzuty `lista-wdrozen-*.png`):
- Nagłówek bez „Cztery”: „Wdrożenia: co było, co połączyliśmy, co się zmieniło.” 4 liczby w scenie i film zostają.
- Filtr działów = 4 przyciski-kotwice z liczbą opisów (Sprzedaż 4, Kadry i płace 3, Finanse 1, Produkcja 1). Bez JavaScriptu, działa wszędzie, każdy dział ma własny adres `#dzial-…`.
- Karta: tytuł, podpis, 1 linia wyniku, „Zobacz całe wdrożenie”.
- Stare kotwice `#umowy`, `#raport`, `#zezwolenia`, `#kandydaci` zostają na kartach, więc linki z innych stron i z wyszukiwarki dalej trafiają w opis. Przekierowania niepotrzebne.
- Do poprawy przy kodzie: „Co łączy te cztery wdrożenia” → „Co łączy te wdrożenia”, tytuł i opis meta bez „cztery”.

**Na stronach działów** (sprzedaż, kadry, finanse, produkcja, integracja): pod każdym opisem link „Zobacz całe wdrożenie”. Treść opisów bez zmian (D-034).

## 2. Treść
Teksty „sytuacja” i „co połączyliśmy” przenoszę dosłownie ze stron do `dowody.mjs` (jedno źródło; kontrola przy buildzie sprawdza zgodność, jak dziś tytuł i wynik). Nowych liczb, nazw ani cytatów brak. Liczby na nowych stronach to te same frazy, które już mają wiersze w rejestrze twierdzeń.

## 3. Wiersz rejestru (projekt) D-099
„Strony wdrożeń i lista (zmienia D-020 i D-083; #314): każdy opis wdrożenia z `src/data/dowody.mjs` ma stronę `/wdrozenia/<slug>.html` ze stałym szablonem (sytuacja, połączone systemy, wynik, jak mierzone, cytat, ujawnienie). `/wdrozenia.html` jest listą wszystkich opisów z filtrem działów; cztery liczby w scenie i film zostają. Strona bez pełnego kompletu pól ma noindex. Treść, nazwy i liczby wpisuje nadal tylko właściciel (D-034).”

## 4. Pliki poza zakresem wątku (zgoda koordynatora)
- `src/layouts/PodstronaLayout.astro`: prop `posrednie` do okruszków (3 linie; komponent Okruszki już to obsługuje).
- `public/assets/css/podstrony.css`: ok. 10 linii (filtr, siatka kart 2 kolumny).
- `src/components/OpisWdrozenia.astro`: link „Zobacz całe wdrożenie”.
- `tools/podstrony.json`, `tools/rejestr-twierdzen.json` (pole `strony` nowych adresów), `integrations/agentic-web.mjs` (pole `url`, kontrola tekstów), ewentualnie `integrations/sitemap.mjs`/`llms-txt.mjs` (kolejność, sekcja).
- Strony działów: sprzedaz, kadry-i-place, finanse, produkcja-i-logistyka, integracja-systemow (tylko link).

## 5. Kontrole i nakład
build, test:tools, check:dist, smoke, Lighthouse jednej strony wdrożenia; zrzuty głównej nietknięte (główna bez zmian). 1 PR, ok. 1 dzień. Wydanie osobno, potem IndexNow/GSC.
