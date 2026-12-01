# Discovery produkcyjne: Lead Engine (HR KONO) i porządkowanie CRM (`LE-00`)

Data odczytu i zatwierdzenia przez właściciela: **01.12.2026**
Powiązane decyzje: `D-033`, `D-034`, `D-053`, `D-055`, `D-059`, `D-060`
Powiązana karta: [`T-049`](../tasks/T-049-badanie-d033-i-klaster-agenci-ai.md)

> **Uwaga o D-033 (`D-059`, Wariant 0):** Ta notatka wewnętrzna w `kono-state/notes/` zachowuje pełne nazwy narzędzi ze źródłowego discovery do celów audytowych i weryfikacji. **Na stronie publicznej (`src/pages/*`, `src/data/dowody.mjs`, JSON-LD, `llms*.txt`, `*.html.md`, `api-static/*.json`) wolno używać wyłącznie kategorii systemów z sekcji 1.7 poniżej** (bez `Pipedrive`, `Signal`, `OLX`, `monitorfirm`, `rejestr.io`). Rejestry państwowe (REGON / GUS, KRS / MS, CBOP / gov.pl, kody TERC i PKD) nie są nazwami dostawców komercyjnych.

---

## 1. Lead Engine — wdrożenie produkcyjne w HR KONO (Grupa KONO)

### 1.1. Podmiot i zgody
- **Spółka:** `HR KONO`
- **Etykieta powiązania:** `Grupa KONO` (obowiązkowe zdanie ujawnienia `D-055`: *„Opisy oznaczone „Grupa KONO” pochodzą ze spółek Grupy KONO, która jest klientem REVAGY.”*)
- **Zgoda właściciela (01.12.2026):** jawna publikacja nazwy spółki i liczb produkcyjnych potwierdzona ze zgodami.
- **Cytat:** pole puste (`null` — nie zebrano jeszcze pisemnego cytatu).

### 1.2. Przepływ krok po kroku
`SYGNAŁ → IDENTYFIKACJA → WZBOGACENIE → KWALIFIKACJA → ROUTING → DOSTAWA`

1. **Sygnał:** dwa źródła podpięte jako niezależne moduły oddające dane w wspólnym, wersjonowanym kontrakcie JSON (`raw-leads v1`): publiczny portal ofert pracy (`gov.pl` / CBOP przez REST API) oraz komercyjny portal ogłoszeń (wewnętrznie: OLX Praca). Nowe źródło wpina się bez modyfikacji rdzenia.
2. **Identyfikacja firmy:** NIP jest identyfikatorem kanonicznym. Przy braku NIP-u uruchamia się wymienny łańcuch modułów weryfikacji tożsamości (wewnętrznie: darmowy `monitorfirm`, następnie płatny `rejestr.io` z twardym limitem kosztów). Dopasowanie nazw uwzględnia polską fleksję i formy prawne z progiem pewności `0,85`. Rozstrzygnięcia trafiają do trwałej bazy wiedzy (brak podwójnego płacenia za tę samą firmę).
3. **Wzbogacenie:** darmowe rejestry państwowe — **REGON (GUS)** (adres, telefon, e-mail, www, forma prawna, PKD, data rejestracji) i **KRS (MS)** (kapitał zakładowy), z pamięcią podręczną **90 dni**.
4. **Kwalifikacja:** deterministyczne reguły biznesowe — wykluczone stanowiska, wykluczone kody PKD (odfiltrowanie konkurencji: agencje pracy `78.10` / `78.20`), okno ciszy **30 dni** bez ponownego wysyłania tej samej firmy, próg scoringu.
5. **Routing terytorialny:** region wyznaczany z kodu **TERC** (najpierw województwo miejsca pracy z ogłoszenia, potem adres z REGON) → przypisanie konkretnego handlowca. Konfiguracja działa w trybie **fail-closed**: przy błędnej mapie terytoriów system nie uruchamia się, zamiast zgadywać.
6. **Dostawa:** system CRM (wewnętrznie: `Pipedrive`) dostaje organizację, osobę kontaktową i lead z przypisanym opiekunem i kanałem pozyskania; komunikator zespołu (wewnętrznie: `Signal`) dostaje poranny digest pogrupowany per handlowiec.

### 1.3. Rola AI a reguły (100% zgodności z `D-060`)
- **Lead Engine nie używa żadnego modelu AI w przetwarzaniu.** W potoku produkcyjnym nie ma LLM-a ani zewnętrznego API AI.
- Każda decyzja jest deterministyczna i audytowalna (algorytm podobieństwa nazw, reguły PKD, kody TERC, okna czasowe).
- Dane wejściowe to wyłącznie publiczne ogłoszenia i rejestry publiczne. Dane z CRM klienta są odczytywane wyłącznie lokalnie do deduplikacji i nie trafiają do żadnego modelu AI.
- **Brak jakiejkolwiek sprzeczności** z oświadczeniem `aiNaDanychKlienta` w `src/data/bezpieczenstwo.mjs` (*„modele AI nie przetwarzają danych klientów”*).

### 1.4. Zweryfikowane metryki produkcyjne i metoda pomiaru (`jakMierzone`)
- **Źródło pomiaru:** produkcyjna baza `leads.db` (odczyt read-only `immutable=1`, wykonany **01.12.2026** poza oknem nocnego uruchomienia); harmonogram cron + znaczniki start/koniec w `run.log`.
- **Jak mierzone (gotowe do `dowody.mjs` i `rejestr-twierdzen.json`):**
  *„Odczyt tylko do odczytu z produkcyjnej bazy systemu (01.12.2026): skala ogłoszeń (`raw_offers`) i dostaw (`deliveries`, status OK) za okres 01.09–30.11.2026; stabilność (`runs`) i liczba unikalnych firm za okres 29.06–01.12.2026; czas dostawy z harmonogramu i dziennika uruchomień.”*

| Parametr | Wartość produkcyjna | Okres / tabela w `leads.db` |
|---|---|---|
| Na produkcji od | **29.06.2026** (**5 miesięcy** nieprzerwanie) | `runs`, `29.06–01.12.2026` |
| Harmonogram | **codziennie**, start `04:00 UTC`, koniec ok. `05:00 UTC` (gotowe przed **7:00** czasu polskiego) | cron + `run.log` |
| Stabilność uruchomień | **154 z 159** uruchomień zakończonych sukcesem; w listopadzie **30 na 30 dni** | `runs`, `29.06–01.12.2026` |
| Przerobione ogłoszenia | **ok. 6 700 / mies.** (**20 207** w 3 miesiące; ok. **220** dziennie) | `raw_offers`, `01.09–30.11.2026` |
| Leady na komunikator zespołu | **ok. 1 840 / mies.** | `deliveries` (`status='ok'`), `01.09–30.11.2026` |
| Leady do CRM (zweryfikowane NIP-em) | **ok. 830 / mies.** | `deliveries` (`status='ok'`), `01.09–30.11.2026` |
| Unikalne firmy od startu | **8 710**, w tym **3 274** w CRM | `COUNT(DISTINCT company_id)`, `29.06–01.12.2026` |
| Zablokowane powtórzenia (okno 30 dni) | **10 720** | `29.06–01.12.2026` |
| Odfiltrowana konkurencja (PKD `78.x`) | **1 103** leady | `29.06–01.12.2026` |
| Czas dostawy od pobrania sygnału | **poniżej 24 h** (jedna noc) | cron + `run.log` |

### 1.5. Przed → po
- **Przed:** ręczne przeglądanie portali i ręczna weryfikacja NIP oraz rejestrów przez handlowców; przy ok. `220` ogłoszeniach dziennie codzienne pokrycie całego rynku nie było wykonalne ręcznie.
- **Po:** handlowiec zaczyna dzień przed `7:00` z gotowym wsadem w CRM (opiekun, NIP, adres, PKD, forma prawna, kapitał) oraz porannym podsumowaniem w komunikatorze — **ok. 830 zweryfikowanych leadów miesięcznie** dostarczanych w ciągu jednej nocy (**poniżej 24 h**).

### 1.6. Kontrola wyjątków i duplikatów
- **Deduplikacja:** NIP jako klucz kanoniczny (lub dopasowanie nazwy z progiem `0,85`); istniejąca firma w CRM nie jest dublowana (uzupełniane są wyłącznie puste pola, ręczne poprawki handlowca nigdy nie są nadpisywane); przy otwartym leadzie lub szansie w CRM dopisywana jest notatka z nowym sygnałem zamiast nowego rekordu; `30`-dniowe okno ciszy (`10 720` zablokowanych powtórzeń) i filtr PKD konkurencji (`1 103` odrzucone rekordy).
- **Weryfikacja człowieka:** firma bez potwierdzonego NIP-u **nigdy nie trafia do CRM** (trafia do sekcji ręcznej weryfikacji w digeście); region bez przypisanego handlowca trafia do jawnego koszyka domyślnego z powodem; lead bez telefonu i bez e-maila jest wstrzymywany.

### 1.7. Tabela techniczna oczyszczona pod D-033 (gotowa do `src/data/dowody.mjs`)

| Kategoria systemu | Droga łączenia | Kierunek danych |
|---|---|---|
| Publiczny portal ofert pracy | Interfejs API | Wysyła nowe ogłoszenia do silnika leadów |
| Portal ogłoszeń | Moduł poboru w wspólnym kontrakcie JSON | Wysyła nowe ogłoszenia do silnika leadów |
| Moduły weryfikacji tożsamości firmy | Interfejs API i moduły wymienne z limitem kosztu | Odbierają nazwę firmy, zwracają zweryfikowany NIP |
| Rejestry publiczne firm (REGON, KRS) | Interfejs API | Zwracają dane rejestrowe, PKD, adres i kapitał |
| System CRM | Interfejs API | Odczyt do kontroli duplikatów, zapis zweryfikowanego leada |
| Komunikator zespołu | Interfejs API | Przyjmuje poranne podsumowanie leadów per handlowiec |

---

## 2. Porządkowanie danych w CRM (`LE-00`) — rozgraniczenie względem wpisów z `sprzedaz.astro`

Podczas discovery dostarczono także twarde dane z projektu porządkowania CRM (`LE-00`, `29.09–01.10.2026`):
- **Podmiot:** anonimowo („agencja pracy tymczasowej”).
- **Skala i wynik:** `1 798` nieaktywnych leadów zarchiwizowanych (bez kasowania), `2 691` leadów z uzupełnionym kanałem pozyskania (KPI kanałów liczone od tego momentu z jednego pola w CRM).
- **Jak mierzone:** logi JSONL ze skryptów zapisu (`tools/le-00`), raport z `01.10.2026` (`2026-10-01_LE00_PUNKT_ZERO.md`).
- **Systemy (kategorie D-033):** system CRM przez interfejs API (dwukierunkowo, z trybem próbnym dry-run i cofaniem), arkusz konfiguracji terytoriów z monitoringiem rozjazdu, monitoring uruchomień przez timery systemowe.

> **Ważne rozgraniczenie kodowe (zweryfikowane w `src/pages/sprzedaz.astro:209-236`):**
> - Istniejący wpis `'sprzedaz-crm'` w `src/data/dowody.mjs` odpowiada sekcji *„Nowy lead i obsługa CRM z komunikatora zespołu”* (powiadomienia, pulpit czasu reakcji, głosowe/tekstowe zakładanie wpisów z komunikatora) — **nie należy mieszać go z `LE-00`**.
> - Istniejący wpis `'sprzedaz-oferty'` odpowiada sekcji *„Oferta z kalkulatora i z komunikatora zespołu”* — brak jeszcze liczb skali/pomiaru, więc oba te wpisy zostają w dotychczasowej formie anonimowej do czasu dostarczenia dedykowanych liczb.
> - Dane `LE-00` można w przyszłości dodać jako osobny wpis w `dowody.mjs` (`'sprzedaz-porzadkowanie-crm'`), gdy właściciel zdecyduje o jego publikacji.
