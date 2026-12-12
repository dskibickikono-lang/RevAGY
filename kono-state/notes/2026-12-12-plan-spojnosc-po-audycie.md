# Plan: spójność cen, dokumentów i plików maszynowych po audycie właściciela (T-20261212-020)

Stan sprawdzony na `main` bc8dc0c (12.12.2026). Punkt 1 audytu (Meta Pixel/CAPI, baner, D-075) robi właściciel:
ten plan go nie dotyka (`analytics.js`, `kontakt.ts`, polityka prywatności, streszczenie pkt 10 rejestru).

## 0. Weryfikacja twierdzeń audytu

| Twierdzenie audytu | Wynik na bc8dc0c |
|---|---|
| Główna: „Wycena po audycie” w kaflach Start/Scale, obok link do pakietów z cenami | Prawda (`index.astro:471–499`). Ale to **świadoma decyzja**: D-072 mówi wprost „Strona główna bez zmian (D-015): kafle zostają z »Wycena po audycie«”. Zmiana = nowa decyzja właściciela. |
| JSON-LD głównej sprzeczny z cenami | Nieprawda: katalog ofert głównej (`OfferCatalog`) nie ma kwot. |
| (nowe, audyt tego nie widział) `api-static/offerings.json` sam sobie przeczy | Prawda: opis „Kwot pakietów nie podajemy: wycenę podajemy po audycie”, a pole `cena` = „od 14 900 zł netto” / „od 59 900 zł netto” (`integrations/agentic-web.mjs:164–193, 438, 475`). Brak cen opieki 1 490 / 4 990 zł. Źródło wskazuje główną zamiast `/dla-firm.html#pakiety`. |
| Rejestr, „Otwarte kwestie”: „Opinie klientów i cennik: brak danych” | Prawda, nieaktualne: cytaty ze zgodami od D-054 (`src/data/dowody.mjs`, 3 cytaty), cennik od D-072. |
| PRODUCT.md: „17 stron” | Prawda, nieaktualne: 13 stron + `/wiedza.html` + 7 hubów + 30 wpisów = 51 adresów w mapie strony. |
| PRODUCT.md: brak D-074 na liście wyjątków od D-015 | Prawda (streszczenie rejestru pkt 4 ma D-074, PRODUCT.md nie). |
| PRODUCT.md: „nie ma (…) cennika pakietów” | Prawda, nieaktualne (D-072). |
| Statusy do odświeżenia: D-012, D-017, D-036, D-044, D-059 | Częściowo. D-012 i D-036 świadomie zostawiono w T-20261206-050 (D-012 to nadal prawdziwy fakt; S1–S3 z D-036 są poza repo, nie da się potwierdzić). D-017, D-044, D-059 rzeczywiście nieaktualne. |
| (nowe) wiersz D-073 | Ma o jedną kolumnę za dużo (pionowa kreska w treści) i tabela pokazuje źródło w kolumnie „Status”. |

## A. Ceny na stronie głównej (wymaga decyzji właściciela)

- **A1 (rekomendacja):** kafle Start/Scale pokazują „od 14 900 zł netto” i „od 59 900 zł netto” (ta sama funkcja
  `cenaPakietu` z `src/data/oferta.mjs`, tylko odczyt), w zakładce „Stała opieka” „od 1 490 / 4 990 zł netto/mies.”;
  Enterprise bez zmian („Wycena indywidualna”). Zdanie nad kaflami:
  przed: „Wycenę podajemy po audycie, bo zależy od liczby procesów i systemów. Zakres poznasz już teraz.”
  po: „Ceny „od”, wszystkie netto. Stałą cenę wdrożenia podajemy po audycie, bo zależy od liczby procesów i systemów.”
  Wygląd kafli, kolory i układ bez zmian; zmienia się tylko tekst ceny. Nowa decyzja D-07x (wyjątek od D-015,
  zmienia zdanie D-072 o głównej) + zapis zmiany wyglądu w `tools/etapy/strona-glowna.json` (zrzuty CI).
- **A2:** kafle zostają z „Wycena po audycie”, zmienia się tylko zdanie nad nimi:
  „Ceny „od” znajdziesz w pakietach dla firm. Stałą cenę wdrożenia podajemy po audycie.” Też wyjątek od D-015.
- **A3:** główna bez zmian (obecne D-072).

Niezależnie od A (poprawka błędu, bez nowej decyzji): `offerings.json` mówi to samo co `/dla-firm.html`:
źródło `dla-firm.html#pakiety`, ceny „od” wdrożenia i opieki, opis „Ceny „od”, netto; stałą cenę wdrożenia
podajemy po audycie”. Plik: `integrations/agentic-web.mjs` (+ test `tools/tests/agentic-web.test.cjs`, jeśli
sprawdza tekst opisu).

## B. Dryft dokumentów

Bez zgody na rejestr (PRODUCT.md, opis repo):
- `PRODUCT.md`: „17 stron” → „13 stron usług i informacji oraz blog `/wiedza/` (lista, 7 hubów, 30 wpisów;
  51 adresów w mapie strony)”; lista wyjątków od D-015 + D-074; „Nie ma opinii klientów, cytatów bez zgód ani
  cennika pakietów” → „Cytaty klientów tylko z pisemnymi zgodami (D-054). Ceny „od” pakietów na `/dla-firm.html`
  (D-072); cena pilota Enterprise jeszcze bez kwoty (D-030).”

Rejestr (wymaga zgody właściciela, D-069), tylko kolumna „Status” i „Otwarte kwestie”:
- D-017: obowiązuje → „wykonana” (`/integracja-systemow.html` jest).
- D-044: obowiązuje → „obowiązuje; teksty stron domknięte przez D-071”.
- D-059: obowiązuje → „obowiązuje, Wariant 1 aktywowany (D-070)”.
- D-012, D-036: bez zmian (powód w tabeli wyżej).
- D-073: naprawa formatu wiersza (bez zmiany treści).
- „Otwarte kwestie”: „Opinie klientów i cennik: brak danych, na stronie ich nie ma.” → przekreślone,
  „Rozstrzygnięte: cytaty ze zgodami (D-054), ceny „od” pakietów (D-072).”
- Streszczenie pkt 10 (analityka): nie ruszam, to część punktu 1 (Meta) właściciela.

## C. Nazwy systemów w plikach maszynowych (D-070 pkt 5, wymaga nowej decyzji)

Propozycja D-07x: 18 nazw z białej listy trafia do plików maszynowych w tym samym zakresie co na stronie:
lista „Przykładowe systemy, z którymi integrujemy” z drogą połączenia (API / wymiana plików) w lustrach
`*.html.md` 6 podstron, w `llms-full.txt` (te same sekcje) i w `api-static/offerings.json` (pole `systemy`
przy usłudze). `llms.txt` (spis) bez zmian. Bez zmian: D-018, D-033 poza listą, taśma D-050 tylko w HTML,
n8n i Make poza decyzją, nazw klientów nie podajemy.
Pliki: generator luster/llms (`integrations/llms-txt.mjs`, `tools/lib/tresc-maszynowe.cjs`),
`integrations/agentic-web.mjs`, `tools/nazwy-systemow.json` (opis), strażnik w `tools/lib/tresc.cjs` + testy.
Ryzyko: małe; pliki maszynowe pokażą dokładnie to, co już stoi w HTML.

## Kolejność i PR-y

1. PR 1: B bez rejestru + poprawka `offerings.json` (od razu po zgodzie na plan).
2. PR 2: rejestr (statusy, otwarte kwestie, D-073; nowe wiersze dla A i C, jeśli wybrane).
3. PR 3: A (główna), PR 4: C (pliki maszynowe), każdy po wyborze właściciela.
Merge robi właściciel. Bez wydania na serwer.

## Zakres poza moim kontraktem (do zgody koordynatora)
- `integrations/agentic-web.mjs` (koordynator wskazał `src/data/agentic-web.mjs`, taki plik nie istnieje).
- `tools/etapy/strona-glowna.json` (tylko przy A1/A2), `integrations/llms-txt.mjs`, `tools/lib/tresc*.cjs`
  i ich testy (tylko przy C).
