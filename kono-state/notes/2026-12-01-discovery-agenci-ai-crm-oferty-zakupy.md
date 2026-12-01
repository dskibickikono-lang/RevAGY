# Discovery produkcyjne: REVAGY Agent AI (Agent CRM + Agent Ofert dla KONO Sp. z o.o.) oraz Agent Zakupowy

Data odczytu i przekazania przez właściciela: **01.12.2026**
Powiązane decyzje: `D-033`, `D-034`, `D-055`, `D-059`, `D-060`, `D-061`, `D-063`
Powiązana karta: [`T-049`](../tasks/T-049-badanie-d033-i-klaster-agenci-ai.md)

> **Uwaga o D-033 (`D-059`, Wariant 0) i higienie publicznego repozytorium:**
> Na stronach publicznych (`src/pages/*`, `src/data/*.mjs`, JSON-LD, `llms*.txt`, `*.html.md`, `api-static/*.json`) wolno używać **wyłącznie kategorii systemów** z sekcji 4 poniżej (bez nazw komunikatorów, CRM ani dostawców modeli AI). Ścieżki lokalne i konfiguracje wewnętrznych profili serwerowych celowo pominięto.

---

## 1. Pozycjonowanie produktowe (`D-063`)

**REVAGY Agent AI** to drugi flagowy produkt REVAGY obok **Lead Engine**:
- **Lead Engine** wychwytuje sygnały zakupowe i dostarcza zweryfikowane leady (100% deterministyczny potok reguł, bez modeli AI).
- **REVAGY Agent AI** przejmuje kolejne czynności w procesie: **jeden produkt, dwa moduły startowe — Agent CRM i Agent Ofert**. Klient może wdrożyć jeden moduł, oba razem albo tę samą architekturę w innym procesie (np. obsługa zapytań ofertowych w zakupach).
- **Niezależność od komunikatora i CRM:** w sprawdzonym wdrożeniu komunikator zespołu został wybrany przez klienta, ale warstwa komunikacji i logika operacji są rozdzielone. Można podpiąć dowolny komunikator zespołowy, czat webowy lub pocztę (pod warunkiem wiarygodnego przypisania tożsamości operatora) oraz dowolny CRM z dostępnym interfejsem integracji (API).

---

## 2. Jak działają oba moduły i gdzie leży kontrola człowieka

| Etap | Agent CRM (`sprzedaz-crm`) | Agent Ofert (`sprzedaz-oferty`) |
|---|---|---|
| **Polecenie** | Wiadomość tekstowa lub głosowa handlowca w komunikatorze (np. „Dodaj tę firmę, zapisz ustalenia i ustaw telefon na piątek”). W sprawdzonym wdrożeniu transkrypcja głosu działa lokalnie. | Wiadomość tekstowa w komunikatorze (np. „Przygotuj ofertę dla firmy o tym NIP-ie”). Głos można dołączyć jako osobny etap. |
| **Sprawdzenie danych** | Rozpoznaje intencję, sprawdza firmę po NIP i doprecyzowuje niejednoznaczne dane; wykorzystuje istniejący rekord. | Pobiera aktualne dane firmy z CRM i pyta o brakujące parametry; niejednoznaczne koszty, stawki i warunki wymagają odpowiedzi handlowca. |
| **Wykonanie** | Zapisuje firmę, kontakt, lead, notatkę lub aktywność przez API CRM i zwraca identyfikator obiektu lub komunikat o błędzie. | Rejestruje wersję oferty, przekazuje parametry do kalkulatora ofertowego, generuje lokalnie PDF i zapisuje notatkę w CRM; dokument wraca do uprawnionego wątku wewnętrznego. |
| **Decyzja człowieka i zabezpieczenia** | Tożsamość operatora z kanału, uprawnienia sprawdza kod; zmiana właściciela wymaga uprawnień administratora; operacja masowa wymaga podglądu i wyraźnego potwierdzenia; klucz idempotencji chroni przed duplikatami; standardowe uzupełnianie zachowuje istniejące pola; dziennik zapisuje operację, ID zdarzenia i obiektu, status, czas, skróty żądania/odpowiedzi oraz klasę błędu. | Stawki, marże i rabaty pochodzą wyłącznie z zatwierdzonych danych lub decyzji człowieka; **agent nie wysyła oferty klientowi** — wysyła ją handlowiec; rejestr wiąże operatora, wersję danych wejściowych i plik PDF z jego sumą kontrolną. |

---

## 3. Rola modelu AI a dane klienta — korekta `D-060` → `D-063`

Discovery kodu ujawniło kluczowe rozróżnienie, które musi znaleźć odzwierciedlenie w `src/data/bezpieczenstwo.mjs` (`aiNaDanychKlienta`) oraz na `/agenci-ai.html`:
- **Lead Engine i integracje oparte na regułach** działają **bez modeli językowych**.
- **W agentach konwersacyjnych (Agent CRM, Agent Ofert, Agent Zakupowy)** model językowy rozpoznaje intencję i pola, wybiera narzędzie, interpretuje jego wynik i formułuje odpowiedź. Do dostawcy modelu może trafić treść polecenia lub transkrypcji, kontekst rozmowy oraz dane zwrócone przez narzędzie (np. dane firmy z CRM, a w zakupach fragmenty e-maili i tekst odczytany z dokumentów). **Kalkulację cen, zapis do CRM i renderowanie PDF wykonuje deterministyczny kod.**
- **Zastrzeżenie prawne (nie obiecywać niepotwierdzonych gwarancji):** dla obecnych profili nie potwierdzono jeszcze konkretnego planu, umowy powierzenia z dostawcą modelu, ustawień retencji ani gwarancji regionu UE — warunki te potwierdza się per wdrożenie przed złożeniem zobowiązania klientowi.

**Zatwierdzone, uczciwe brzmienie do `src/data/bezpieczenstwo.mjs` (`aiNaDanychKlienta`, `D-063`):**
> *„Lead Engine i integracje oparte na regułach wykonują operacje bez użycia modeli językowych. W agentach konwersacyjnych model przetwarza polecenia oraz dane potrzebne do wykonania uzgodnionego zadania. Zakres danych, dostawców, region przetwarzania, retencję i warunki dotyczące trenowania określamy dla danego wdrożenia.”*

---

## 4. Tabela techniczna oczyszczona pod D-033 (gotowa do `src/data/dowody.mjs`)

### Agent CRM (`sprzedaz-crm`)
| Kategoria systemu | Droga łączenia | Kierunek danych |
|---|---|---|
| Komunikator zespołu | Interfejs API / moduł kanału | Przyjmuje polecenia tekstowe i głosowe, odsyła potwierdzenie z ID wpisu |
| Lokalny moduł transkrypcji | Wywołanie lokalne | Zamienia wiadomość głosową na tekst przed analizą polecenia |
| System CRM | Interfejs API (z kluczem idempotencji i dziennikiem) | Odczyt po NIP, dopisywanie wyłącznie pustych pól, zapis firm, kontaktów, leadów, notatek i aktywności |

### Agent Ofert (`sprzedaz-oferty`)
| Kategoria systemu | Droga łączenia | Kierunek danych |
|---|---|---|
| Komunikator zespołu | Interfejs API / moduł kanału | Przyjmuje polecenia tekstowe i parametry, odsyła gotowy plik PDF do wątku zespołu |
| System CRM | Interfejs API | Odczyt danych firmy po NIP, zapis notatki z parametrami oferty |
| Kalkulator ofertowy i generator PDF | Wywołanie lokalne | Wylicza ofertę w kodzie, generuje PDF i zapisuje sumę kontrolną pliku w rejestrze |

---

## 5. Zweryfikowane metryki produkcyjne (odczyt `01.12.2026`)

- **Podmiot:** `KONO Sp. z o.o.`
- **Etykieta powiązania:** `Grupa KONO` (obowiązkowe zdanie ujawnienia `D-055`)
- **Cytat:** `null` (brak zebranego pisemnego cytatu)
- **Zastrzeżenie metodologiczne:** daty oznaczają pierwsze zachowane ślady operacyjne w bazach (nie formalną datę startu produkcji). Liczba wiadomości obejmuje także doprecyzowania (425 wiadomości łącznie nie oznacza 425 wykonanych poleceń). Liczba identyfikatorów nadawców w sesjach nie daje liczby aktywnych handlowców. Podane czasy to **czasy techniczne** z logów — **brak porównawczego pomiaru pracy ręcznej, pełnej skuteczności end-to-end i odsetka korekt handlowca** (nie wolno ich dopowiadać ani sugerować na stronie!).

### Zestawienie miesięczne (`01.12.2026`)
| Miara | Wrzesień | Październik | Listopad | 1 grudnia | Łącznie |
|---|---:|---:|---:|---:|---:|
| Wiadomości w sesjach Agenta CRM | 78 | 186 | 105 | 4 | **373** |
| Leady utworzone przez Agenta CRM | 0 | 13 | 7 | 1 | **21** |
| Aktywności utworzone przez Agenta CRM | 13 | 257 | 295 | 2 | **567** |
| Wiadomości w sesjach Agenta Ofert | 27 | 18 | 7 | 0 | **52** |
| Rekordy ofert z wygenerowanym PDF-em | 0 | 7 | 2 | 0 | **9** |

### Szczegóły źródeł (do `dowody.mjs` i `tools/rejestr-twierdzen.json`)
- **Agent CRM (`sprzedaz-crm`):**
  - Pierwsza zachowana operacja: **26.09.2026** (okres odczytu: `26.09–01.12.2026`).
  - Operacje zakończone w dzienniku: **61** utworzonych organizacji, **167** kontaktów, **21** leadów, **7** szans sprzedaży, **567** aktywności; **373** wiadomości w sesjach (3 identyfikatory nadawców).
  - Czas techniczny: przybliżona mediana od zapisanej wiadomości z ID kanału do końca tury w logu — **9,5 s** (`361` dopasowań).
  - Źródła: baza sesji (`state.db`: `sessions`, `messages`) i dziennik operacji CRM (`revops_ledger.db`: `leads`, `activities`, `receipts`) oraz logi wykonania, odczyt `01.12.2026`.
- **Agent Ofert (`sprzedaz-oferty`):**
  - Pierwsza zachowana wiadomość: **23.09.2026** (`23.09–02.11.2026`); pierwszy PDF w rejestrze: **01.10.2026** (`01.10–02.11.2026`).
  - Wyniki w rejestrze: **52** wiadomości w sesjach, **9** rekordów ofert z wygenerowanym PDF-em (**10** udanych renderów PDF, `2` nieudane rendery dotyczące jednego z tych rekordów).
  - Czas techniczny: przybliżona mediana tury w logu — **17,3 s** (`24` dopasowania); mediana od zapisania danych wejściowych do powstania pliku PDF — **9,4 s** (`10` udanych renderów).
  - Źródła: baza sesji (`state.db`: `sessions`, `messages`), rejestr ofert i artefaktów (`data.db`: `offers`, `artifacts`) oraz logi wykonania, odczyt `01.12.2026`.

---

## 6. Trzeci agent — zakupy usług pracy tymczasowej (klient produkcyjny spoza Grupy KONO)

- **Podmiot:** klient z branży produkcyjnej **spoza Grupy KONO** (publikacja wyłącznie anonimowa).
- **Status zgody na liczby (`D-034`):** **BRAK jeszcze zgody klienta na publikację liczb.** Do czasu potwierdzenia zgody przez właściciela na stronie publicznej wolno opisać wyłącznie mechanizm procesu (bez poniższych liczb!).
- **Przepływ:** agent wyszukuje agencje pracy tymczasowej, wysyła zapytania ofertowe przez pocztę (IMAP/SMTP) według ustalonych reguł, obsługuje ponowienia, odczytuje odpowiedzi i załączniki (wsparcie modelu AI przy analizie korespondencji i ekstrakcji warunków) oraz przygotowuje zestawienie porównawcze stawek i warunków (kod obsługuje blokady ponownej wysyłki, stan spraw i raporty; komunikator służy do raportów i eskalacji). Wybór dostawcy, akceptacja stawek i zobowiązania zostają po stronie klienta.
- **Dane wewnętrzne z bazy (`agency-ops/data.db`: `leads`, `messages`, `report_offers`, `agency_reports`, okres `06.09–01.12.2026`, rzeczywista korespondencja od `07.09.2026` — ZABLOKOWANE DO PUBLIKACJI do zgody klienta):**
  - `359` agencji w bazie, `295` pierwszych zapytań, `258` wiadomości zwrotnych sklasyfikowanych jako odpowiedzi, `281` wariantów ofert od `67` agencji, `4` zapisane raporty.
  - Brak pomiaru oszczędności czasu i brak potwierdzenia zakończonego przetargu.
