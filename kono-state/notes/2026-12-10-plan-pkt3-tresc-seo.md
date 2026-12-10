# Punkt 3: treść i SEO — plan do akceptacji (karta T-20261210-030)

Stan: 10.12.2026, `main` = `0c9ee43`. Plan bez kodu (reguła 8). Wydanie `0c9ee43` robi osobny wątek; ten plan nie
dotyka serwera ani `deploy/`. Pakiet faktów (GSC, strategia) nie trafia do repo.

## 1. Stan wejściowy (build lokalny `0c9ee43`, Linux)

- 34 strony HTML, w mapie 28. Każda ma 1 × `h1`, canonical, `og:image`; title 27–60 znaków, opis 116–154.
  Dane strukturalne: podstrony `Service` + `FAQPage` + `BreadcrumbList`, wpisy `BlogPosting` + `FAQPage`. Braków
  technicznych w meta nie ma.
- Blog: 12 opublikowanych wpisów, 7 hubów. Hub jest indeksowany od 3 wpisów (D-065 pkt 4), więc dziś **5 z 7 hubów ma
  `noindex`**: Sprzedaż 1, Kadry i płace 1, Produkcja i logistyka 1, Dane i bezpieczeństwo 1, Automatyzacja procesów 2.
  Indeksowane: Finanse 3, Integracje i agenci AI 4.
- Huby mają 280–410 słów (karty + 1 zdanie wstępu z `src/lib/wiedza/klastry.mjs`).
- Strona główna linkuje do 4 poradników (odpowiedzi FAQ, D-058); 8 nowych wpisów z fali 1 nie ma linku z głównej.
- Nazwy systemów: 18 na białej liście (D-070); `droga` wypełniona dla 2 (Pipedrive, Google Workspace), 16 = `null`.
  Pole nie jest wyświetlane na stronie (tylko zapis w `tools/nazwy-systemow.json`).

## 2. Priorytety

| # | Zadanie | Wpływ SEO | Nakład | Decyzja Dawida |
|---|---|---|---|---|
| P1 | Druga fala wpisów: 7 wpisów → huby Sprzedaż, Kadry, Dane, Automatyzacja z `noindex` na indeksowane (+4 adresy w mapie, +7 wpisów) | **wysoki**: +11 stron w indeksie, frazy segmentu 50–250 | 7 PR-ów, 1 na wpis | lista tematów (sekcja 3) |
| P2 | Wstęp hubów 80–120 słów zamiast 1 zdania (7 hubów, `klastry.mjs`) | średni: huby przestają być „cienkie” | 1 PR | nie (drobna treść podstron, macierz autonomii) |
| P3 | Karta 014: sekcja „Z bloga” na stronie głównej (3 najnowsze wpisy) | średni: link z najsilniejszej strony do wpisów | makieta + 1 PR | **tak**: D-065 pkt 6 wymaga osobnej decyzji, zmiana wyglądu głównej (D-015) |
| P4 | Pole `droga` dla 16 nazw | **zero** (pole niewidoczne), porządek w dowodach D-070 | 1 PR | **tak**: wartości tylko od Ciebie (sekcja 5) |
| P5 | Produkcja i logistyka: +2 wpisy do indeksacji huba | niski teraz (segment Enterprise później, D-042) | 2 PR-y | czy teraz, czy później |

## 3. Druga fala wpisów (P1) — propozycja tematów

Tematy z listy „druga fala” planu 002 (sekcja 12) plus 2 dla kadr z pakietu K02 (D-045). Bez nazw systemów (D-033),
segment 50–250 osób (D-044, D-071), autor REVAGY (D-062), każdy wpis osobnym PR-em, publikacja = Twój merge (D-065 pkt 10).

| # | Tytuł roboczy | Klaster (hub) | Usługa | Uwagi |
|---|---|---|---|---|
| 1 | Godziny, premie i nadgodziny do płac bez przepisywania | Kadry i płace (1→2) | `/kadry-i-place.html` | pakiet K02 (D-045) |
| 2 | Umowy i aneksy: z systemu HR do kadr i płac bez ręcznego wpisywania | Kadry i płace (2→**3**) | `/kadry-i-place.html` | — |
| 3 | Raport sprzedaży, który składa się sam: dane z CRM bez arkusza | Sprzedaż (1→2) | `/sprzedaz.html` | — |
| 4 | CRM i program księgowy: faktury i płatności widoczne u handlowca | Sprzedaż (2→**3**) | `/sprzedaz.html` | kategorie, bez nazw |
| 5 | AI Act w firmie 50–250 osób: co musisz zrobić i od kiedy | Dane i bezp. (1→2) | `/dane-i-bezpieczenstwo.html` | źródło EUR-Lex, data stanu prawnego |
| 6 | Polityka korzystania z AI w firmie: wzór punktów do regulaminu | Dane i bezp. (2→**3**) | `/dane-i-bezpieczenstwo.html` | zgodność z D-063 |
| 7 | Raport zarządczy co tydzień bez ręcznego składania danych | Automatyzacja (2→**3**) | `/dla-firm.html` | — |
| 8* | Arkusz jako system: kiedy Excel przestaje wystarczać w planowaniu | Produkcja (1→2) | `/produkcja-i-logistyka.html` | P5 |
| 9* | Agent AI w back office: co może robić sam, a co z akceptacją | Produkcja albo Integracje | `/agenci-ai.html` | P5 / zapas |

Kolejność: 1–2, 3–4, 5–6, 7 (każda para domyka hub). Po fali: 7 z 7 hubów indeksowanych tylko przy P5; bez P5 6 z 7.
Wykonanie: ten wątek + najwyżej 2 podagentów terminalnych (po 1 wpis), zapis tylko w `src/content/wiedza/`
(+ obraz OG wg istniejącego skryptu, jeśli wpis go wymaga — do potwierdzenia przy pierwszym PR).

## 4. Karta 014 (P3) — warianty

- **A (rekomendacja):** najpierw makieta i zrzuty 320/390/844×390/1280 w `/mnt/project-files/pkt3-014/`, bez kodu;
  potem Twoja decyzja wyglądu i nowy wiersz rejestru (wyjątek od D-015). Sekcja: 3 karty wpisów + link „Wszystkie
  artykuły”, przed stopką, styl kart z `/wiedza.html`.
- **B:** bez sekcji; tylko więcej linków z odpowiedzi FAQ głównej (zakres D-058, bez zmiany wyglądu).
- **C:** odkładamy dalej.

## 5. Drogi połączenia (P4)

Dowody z repozytoriów (`/mnt/project-files/dowody.md`, `dowody-skibiai.md`, poza repo): kod tylko dla Pipedrive,
Google Workspace (produkcja), Asana (narzędzie wewnętrzne, API), Slack (prototyp, eksport plików). Dla 14 nazw brak
dowodu w kodzie; D-070 pkt 3: droga „do uzupełnienia przez właściciela”. Niczego nie wpisuję bez Twojej odpowiedzi.
Propozycja do potwierdzenia jednym słowem albo poprawki per nazwa (typowa droga producenta, nie dowód wdrożenia):

| Nazwa | Proponowana `droga` | Nazwa | Proponowana `droga` |
|---|---|---|---|
| HubSpot | API | Shopify | API |
| Salesforce | API | WooCommerce | API |
| Comarch ERP | API albo wymiana plików | Microsoft 365 | API |
| SAP | API albo wymiana plików | Teams | API |
| enova365 | API | Slack | wymiana plików (dowód: prototyp) |
| Subiekt | wymiana plików | Asana | API (dowód: kod, narzędzie wewnętrzne) |
| BaseLinker | API | Jira | API |
| Notion | API | PostgreSQL | dostęp do bazy danych |

## 6. Czego plan nie robi

Serwer, `deploy/`, wydanie, rejestr decyzji (nowy wiersz tylko po Twojej decyzji w P3), `package.json`, layouty,
nawigacja, n8n/Make, dostępność (#75 odłożona), nazwy klientów.

## 7. Pytania do Dawida

1. P1: lista wpisów 1–7 tak / poprawki?
2. P5: wpisy 8–9 teraz czy później?
3. P3 (karta 014): A makieta / B tylko FAQ / C odłożyć?
4. P4: drogi z tabeli tak / poprawki / zostawić `null`?
