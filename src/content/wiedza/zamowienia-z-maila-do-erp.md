---
tytul: "Zamówienia z maila do systemu ERP bez przepisywania"
opis: "Jak zamówienie z poczty trafia do systemu ERP bez ręcznego wpisywania: odczyt pól, dopasowanie indeksów, kontrola przed zapisem i wyjątki dla człowieka."
lead: "Zamówienie z maila trafia do systemu ERP bez przepisywania, gdy automat odczytuje jego pola, dopasowuje klienta i indeksy do kartoteki i sprawdza każdą pozycję przed zapisem. Pozycje niepewne nie trafiają do systemu, tylko do osoby z działu obsługi zamówień. Ona zatwierdza wyjątki zamiast przepisywać całe zamówienie."
klaster: produkcja-i-logistyka
usluga: /produkcja-i-logistyka.html
powiazane: [lead-z-formularza-w-crm, onboarding-pracownika]
datePublished: "2026-12-05"
dateModified: "2026-12-05"
fraza: "automatyzacja przyjmowania zamówień"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji przed pilotem"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dział obsługi zamówień w zakładzie produkcyjnym albo firmie dystrybucyjnej, który przepisuje zamówienia z poczty do systemu ERP."
  - etykieta: Co zmienia
    tresc: "Zamówienie trafia do systemu ERP po kontroli każdej pozycji. Człowiek zatwierdza tylko wyjątki."
  - etykieta: Jak zaczynamy
    tresc: "Od płatnego pilota na jednym procesie, z kryterium sukcesu zapisanym w umowie przed startem."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. W produkcji i logistyce zaczynamy od płatnego pilota w stałej cenie, ustalanej po rozmowie."
pytania:
  - pytanie: "Czy musimy wymienić system ERP, żeby przyjmował zamówienia automatycznie?"
    odpowiedz: "Nie. Łączymy się z systemem, na którym pracujesz: przez interfejs API, wymianę plików albo, za pisemną zgodą dostawcy, przez dostęp do bazy danych. Jeśli żadna z tych dróg nie jest możliwa, mówimy to na konsultacji, zanim cokolwiek podpiszesz."
  - pytanie: "Co się dzieje z zamówieniem, którego automat nie umie odczytać?"
    odpowiedz: "Nie trafia do systemu ERP. Trafia do osoby z działu obsługi zamówień z opisem, czego brakuje albo co się nie zgadza, na przykład nieznanego indeksu albo ilości poza zakresem. Po decyzji człowieka zamówienie idzie dalej tą samą drogą."
  - pytanie: "Czy klient dostaje potwierdzenie zamówienia automatycznie?"
    odpowiedz: "Tylko jeśli tak ustalisz. Treść potwierdzenia i moment jego wysłania zapisujemy w audycie. Możesz też zostawić potwierdzenia handlowcom, a automat przygotuje im tylko szkic."
szkic: false
---

## Gdzie dziś znika czas przy zamówieniach z poczty

Zamówienia przychodzą na wspólną skrzynkę i do skrzynek handlowców: jako arkusz, jako plik PDF wygenerowany z systemu klienta albo jako zwykła wiadomość z listą pozycji. Ktoś otwiera każdą z nich, szuka klienta w systemie ERP, zamienia nazwy towarów klienta na Twoje indeksy i wpisuje pozycję po pozycji.

Problemy wracają te same:

- klient używa własnych kodów towarów i ktoś musi pamiętać, który odpowiada któremu indeksowi,
- to samo zamówienie przychodzi drugi raz, z poprawką albo jako przypomnienie, i trafia do systemu podwójnie,
- pomyłka w ilości albo w adresie dostawy wychodzi dopiero przy kompletacji albo u klienta,
- w szczycie zamówienia czekają w skrzynce, a produkcja i magazyn planują na niepełnych danych.

Każde przepisanie to miejsce na błąd. Automatyzacja nie usuwa zamówień z poczty, tylko zdejmuje z ludzi przepisywanie i zostawia im decyzje.

## Jak wygląda przepływ krok po kroku

Przepływ ma te same etapy bez względu na to, jak przyszło zamówienie. Różni się tylko sposób odczytu.

| Etap | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Odbiór | Zbiera zamówienia ze wskazanej skrzynki do jednej kolejki | Nic, poza wskazaniem skrzynek |
| Odczyt | Wyciąga pola: klienta, numer zamówienia klienta, pozycje, ilości, termin i adres dostawy | Zamówienie, którego nie da się odczytać |
| Dopasowanie | Szuka klienta w kartotece systemu ERP i zamienia kody towarów klienta na Twoje indeksy według tabeli zamienników | Nowy kod towaru, którego nie ma w tabeli |
| Kontrola przed zapisem | Sprawdza, czy indeks istnieje, czy ilość mieści się w ustalonym zakresie, czy cena zgadza się z cennikiem i czy zamówienie nie jest duplikatem | Pozycja, która nie przeszła kontroli |
| Zapis | Zakłada zamówienie w systemie ERP, w statusie ustalonym z Tobą, na przykład do akceptacji | Akceptacja zamówienia, jeśli tak ustalisz |
| Potwierdzenie | Wysyła klientowi potwierdzenie albo przygotowuje szkic dla handlowca | Odpowiedź na pytania klienta |

Dziennik zapisuje, co trafiło do systemu, z którego maila i kiedy. Gdy klient pyta o zamówienie, widać całą drogę od wiadomości do zapisu.

## Trzy rodzaje zamówień i jak je odczytujemy

Nie każde zamówienie odczytuje się tak samo. Zanim zaczniemy, dzielimy Twoje zamówienia z ostatnich tygodni na trzy grupy, bo od tego zależy zakres pierwszego wdrożenia.

| Rodzaj zamówienia | Jak odczytujemy | Na co uważać |
| --- | --- | --- |
| Arkusz albo plik o stałym układzie | Reguły odczytu dla każdego układu | Klient zmienia układ pliku bez uprzedzenia |
| Plik PDF z systemu klienta | Reguły odczytu dla układu dokumentu tego klienta | Każdy klient ma inny układ, więc zaczynamy od klientów z największą liczbą zamówień |
| Wiadomość pisana swobodnie | Odczyt przez model językowy albo przekazanie człowiekowi | Wynik zawsze przechodzi tę samą kontrolę przed zapisem co pozostałe |

Jeśli do odczytu wiadomości pisanych swobodnie używamy modelu językowego, zakres danych, dostawcę i region przetwarzania ustalamy przy wdrożeniu i zapisujemy w umowie. Zasady opisujemy na stronie [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html). Dopasowanie indeksów, kontrola i zapis do systemu ERP działają na regułach, bez modeli AI.

## Kontrola przed zapisem to serce przepływu

Automat, który wpisuje wszystko, co odczyta, tylko przenosi błędy szybciej. Dlatego każda pozycja przechodzi kontrolę, zanim trafi do systemu ERP:

- indeks istnieje w kartotece i nie jest wycofany,
- ilość mieści się w zakresie, który ustalisz, na przykład w typowej wielkości zamówienia tego klienta,
- cena z zamówienia zgadza się z Twoim cennikiem albo z warunkami klienta,
- numer zamówienia klienta nie był już zapisany, więc poprawka nie tworzy drugiego zamówienia,
- adres dostawy jest jednym z adresów klienta w kartotece.

Pozycja, która nie przeszła kontroli, nie jest zapisywana. Trafia do osoby z działu obsługi zamówień z opisem, co się nie zgadza. Reszta zamówienia czeka razem z nią albo idzie dalej, jak ustalisz.

## Jak łączymy się z systemem ERP

Systemu ERP nie wymieniasz. Łączymy się z nim jedną z trzech dróg: przez interfejs API, przez wymianę plików albo, gdy nie ma ani jednego, ani drugiego, przez dostęp do bazy danych tylko za pisemną zgodą dostawcy. Którą drogą pójdziemy, zależy od tego, co udostępnia Twój system i na co pozwala jego licencja. Porównanie dróg opisujemy na stronie [Integracja systemów](/integracja-systemow.html).

Jeśli połączenia nie da się zrobić, mówimy to na konsultacji. Nie zaczynamy pilota, którego wynik zależy od czegoś, czego nie możemy zapewnić.

## Co sprawdzić przed pilotem

Te punkty pozwalają ocenić, czy przyjmowanie zamówień nadaje się na pilot, jeszcze przed rozmową z nami:

- Policz, ile zamówień przychodzi w typowym tygodniu i ile z nich to arkusze, pliki PDF i wiadomości pisane swobodnie.
- Zapisz, ile czasu zajmuje wpisanie jednego zamówienia i ile zamówień wymaga potem korekty.
- Sprawdź, czy masz tabelę zamienników kodów towarów klientów, choćby w arkuszu.
- Ustal, kto po Twojej stronie zatwierdza wyjątki i kto w IT może nadać dostęp do systemu ERP.
- Wybierz klientów, od których zaczniemy: tych z największą liczbą zamówień i stałym układem dokumentów.

To, co policzysz, staje się wartością bazową. Kryterium sukcesu pilota ustalamy razem i zapisujemy w umowie, zanim zaczniemy.

## Od czego zacząć

W produkcji i logistyce zaczynamy od płatnego pilota: jeden proces, jedna linia albo jedna zmiana, kryterium sukcesu zapisane przed startem i stała cena. Mówimy też wprost, ile mamy doświadczenia w tej branży: z produkcji mamy jeden pilotaż, opisany razem z warunkami pilota na stronie [automatyzacja w produkcji i logistyce](/produkcja-i-logistyka.html).

Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy Twoje zamówienia z poczty nadają się na pilot i czy da się połączyć Twój system ERP.
