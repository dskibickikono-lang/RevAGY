# Pomiar kontaktu w Matomo

Co wysyła `public/assets/js/analytics.js` i jakie cele z tego ustawić. Zdarzenia idą dopiero po zgodzie na statystyki
(D-039) i tylko z revagy.pl. Bez adresów e-mail, numerów telefonu i treści pól.

## Jedno wejście, jedna wizyta

Po zgodzie najpierw idzie odsłona, a zdarzenia czekają 3 s od uruchomienia `matomo.js` albo do wyjścia ze strony. Bez tego
Matomo zakładało z jednego wejścia do trzech wizyt, gdy odsłona dotarła później niż pierwsze zdarzenia (T-20261228-040).
Liczba wizyt i odsetek odrzuceń sprzed wydania tej poprawki są zawyżone: nie porównuj ich wprost z późniejszymi.

## Zgoda i sekcje (T-20261228-050)

- Po cofnięciu zgody nic już nie wychodzi, a ciasteczka `_pk_*` znikają, także po wygaśnięciu zgody i w innych otwartych kartach.
- Kliknięcia w panelu zgód nie są zdarzeniami. Wcześniej dawały `Klik` / `zgoda`.
- `Sekcja` / `Widok` liczy się, gdy widać 30% sekcji albo gdy zajmuje ona pół okna. Drugi warunek jest nowy: dochodzą długie listy
  na `/wdrozenia.html` i `/wiedza.html`, a wysokie sekcje zaliczają się trochę wcześniej. Tych liczb sprzed wydania i po nim nie porównuj wprost.
- Po wygaśnięciu zgody pola w panelu są niezaznaczone, więc wizyt ze zgodą może być mniej.

## Zdarzenia drogi kontaktu

| Kategoria | Akcja | Nazwa | Kiedy |
|---|---|---|---|
| `Formularz` | `Przyjęty` | `revagy / <identyfikator zapytania>` | bramka przyjęła zapytanie (odpowiedź 202) |
| `Kontakt` | `Telefon` | sekcja strony | kliknięcie odnośnika `tel:` |
| `Kontakt` | `E-mail` | sekcja strony | kliknięcie odnośnika `mailto:` |
| `Kontakt` | `Termin` | sekcja strony | kliknięcie „Wybierz termin” (strona rezerwacji Google, D-082) |

Kliknięcie to nie rozmowa: nie wiemy, czy ktoś zadzwonił, wysłał e-mail albo zarezerwował termin. Potwierdzone jest tylko
przyjęte zapytanie. Tych czterech liczb nie sumujemy do „leadów”.

Każde z tych kliknięć zapisuje się też jako ogólne `Klik` (sekcja, etykieta), tak jak przed zmianą. Do liczenia dróg
kontaktu służy kategoria `Kontakt`, nie obie naraz.

## Cele w panelu

Cel „Zapytanie przyjęte” (kategoria zdarzenia `Formularz`, raz na wizytę) już jest. Do dodania po wydaniu tej zmiany, każdy
raz na wizytę, warunek „akcja zdarzenia jest dokładnie”:

1. „Kliknięcie: telefon”: `Telefon`
2. „Kliknięcie: e-mail”: `E-mail`
3. „Kliknięcie: wybór terminu”: `Termin`

Segment wizyt z próbą kontaktu: `eventCategory==Kontakt,eventCategory==Formularz`. Cele liczą od dnia ustawienia, wstecz nie.

## Błędne adresy

Strona 404 wysyła po zgodzie zdarzenie `404` / `Adres` z samą ścieżką, bez parametrów. Zapis z innymi znakami niż w
adresach stron albo z długim numerem trafia jako `inny`. Służy do dopisania przekierowań, celu z tego nie ustawiamy.

## Źródło wejścia przy późniejszej zgodzie

Gdy zgoda pada dopiero na drugiej albo dalszej stronie, Matomo dostaje przy pierwszej odsłonie odsyłacz i parametry `utm_*`
z początku sesji (`fg_first_touch`, zapis z `wejscie.js`). Do 26.12.2026 taka wizyta wyglądała na wejście bezpośrednie, więc
udziału źródeł sprzed wydania tej zmiany i po nim nie porównujemy wprost. Bez zgody nic nie jest wysyłane.
