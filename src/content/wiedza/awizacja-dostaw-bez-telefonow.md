---
tytul: "Awizacja dostaw bez telefonów i arkusza"
tytulSeo: "Automatyzacja awizacji dostaw do magazynu"
opis: "Jak dostawca rezerwuje okno rozładunku, automat porównuje awizację z zamówieniem w systemie ERP, a magazyn widzi plan rampy i tylko sporne dostawy."
lead: "Awizacja dostaw działa bez telefonów, gdy dostawca zgłasza dostawę w jednym miejscu, automat porównuje ją z zamówieniem w systemie ERP, proponuje wolne okno rozładunku i wpisuje je do planu rampy. Magazyn wie, co przyjedzie i kiedy. Dostawy bez zamówienia, spóźnione i sporne rozstrzyga człowiek."
klaster: produkcja-i-logistyka
usluga: /produkcja-i-logistyka.html
powiazane: [dokumenty-wysylkowe-bez-przepisywania, zamowienia-z-maila-do-erp, raport-zmianowy-bez-przepisywania]
datePublished: "2026-12-23"
dateModified: "2026-12-23"
fraza: "automatyzacja awizacji dostaw"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji przed pilotem"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Kierownik magazynu albo logistyki, którego zespół umawia rozładunki przez telefon i mail, a plan rampy prowadzi w arkuszu."
  - etykieta: Co zmienia
    tresc: "Dostawca zgłasza dostawę raz. Automat sprawdza ją z zamówieniem i wpisuje do planu rampy, a magazyn zajmuje się tylko spornymi dostawami."
  - etykieta: Jak zaczynamy
    tresc: "Od płatnego pilota na jednym procesie, z kryterium sukcesu zapisanym w umowie przed startem."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. W produkcji i logistyce zaczynamy od płatnego pilota w stałej cenie, ustalanej przed startem."
pytania:
  - pytanie: "Czy dostawcy muszą zakładać konto w nowym systemie?"
    odpowiedz: "Niekoniecznie. Awizacja może przychodzić przez formularz, przez mail o ustalonym układzie albo plikiem z systemu dostawcy. Drogę dobieramy do tego, jak pracują Wasi najwięksi dostawcy, bo to od nich zależy, czy rozwiązanie się przyjmie."
  - pytanie: "Co się dzieje z dostawą, która przyjedzie bez awizacji?"
    odpowiedz: "Decyduje magazyn, tak jak dziś. Automat pomaga znaleźć zamówienie, którego dotyczy dostawa, i pokazuje najbliższe wolne okno. Zapisuje też, że dostawa przyjechała bez awizacji, więc wiecie, z którym dostawcą porozmawiać."
  - pytanie: "Czy musimy wymienić system ERP albo WMS?"
    odpowiedz: "Nie. Łączymy systemy, na których pracujecie, drogą, którą wspiera dostawca: przez interfejs API, wymianę plików albo dostęp do bazy danych za jego pisemną zgodą. Jeśli żadna droga nie jest możliwa, mówimy to na konsultacji."
  - pytanie: "Czy automat sam przesuwa dostawy?"
    odpowiedz: "Tylko w granicach, które ustalicie. Może zaproponować inne okno, gdy wybrane jest zajęte. Przesunięcie dostawy, na którą czeka produkcja, zawsze trafia do człowieka."
szkic: false
---

## Dlaczego przed rampą robi się kolejka

Plan rozładunków w wielu magazynach powstaje z telefonów, maili i pamięci jednej osoby. Dostawca dzwoni, że będzie rano. Ktoś wpisuje to do arkusza. Zakupy wiedzą o opóźnieniu, ale magazyn dowiaduje się o nim, gdy zmiana już czeka na towar.

W ciągu dnia wygląda to tak:

- kilka samochodów przyjeżdża o tej samej porze, a potem rampa stoi pusta,
- kierowca czeka, bo nikt nie wie, którego zamówienia dotyczy dostawa,
- na zmianie brakuje osoby z uprawnieniami albo sprzętu do rozładunku,
- magazyn przyjmuje towar, a rozbieżność z zamówieniem wychodzi dopiero przy fakturze,
- produkcja pyta o materiał, który według systemu ERP miał już być.

Informacja o dostawie zwykle istnieje. Ma ją dostawca, przewoźnik albo dział zakupów. Brakuje jednego miejsca, w którym spotyka się z zamówieniem i z planem magazynu.

## Jak działa awizacja w jednym przepływie

Źródłem jest zamówienie zakupu w systemie ERP. Awizacja dopisuje do niego to, czego system jeszcze nie wie: kiedy towar przyjedzie, czym i w jakiej ilości.

| Etap | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Zgłoszenie dostawy | Przyjmuje awizację z formularza, maila o ustalonym układzie albo pliku od dostawcy | Ustalenie z dostawcą, którą drogą zgłasza |
| Porównanie z zamówieniem | Szuka zamówienia w systemie ERP i porównuje pozycje, ilości i termin | Decyzja o dostawie, która nie pasuje do zamówienia |
| Okno rozładunku | Pokazuje wolne okna według rodzaju towaru, rampy i obsady | Zasady: które dostawy mają pierwszeństwo |
| Potwierdzenie | Wysyła dostawcy termin, numer rampy i listę wymaganych dokumentów | Rozmowa, gdy dostawca nie może przyjechać w żadnym oknie |
| Plan dnia | Układa listę dostaw dla zmiany i aktualizuje ją po każdej zmianie | Przydział ludzi i sprzętu |
| Opóźnienie | Oznacza dostawę, która nie przyjechała w oknie, i zawiadamia zakupy | Decyzja, co z produkcją, która czeka na materiał |
| Przyjęcie | Podstawia dane z awizacji do dokumentu przyjęcia | Przeliczenie towaru i podpis |

Dziennik zapisuje, kto zgłosił dostawę, jakie okno dostał i kiedy towar przyjechał. Przy rozmowie z dostawcą albo przewoźnikiem o przestoju macie fakty, a nie wspomnienia.

## Kontrola, zanim dostawa trafi do planu

Awizacja z błędem jest gorsza niż jej brak, bo magazyn planuje pod nią ludzi. Dlatego każde zgłoszenie przechodzi kilka sprawdzeń:

- numer zamówienia istnieje i zamówienie jest otwarte,
- pozycje i ilości mieszczą się w tym, co zostało do dostarczenia,
- termin zgadza się z terminem w zamówieniu albo różnica jest oznaczona dla zakupów,
- rodzaj towaru pasuje do rampy i sprzętu dostępnego w tym oknie,
- ta sama dostawa nie została już zgłoszona drugi raz.

Zgłoszenie, które nie przeszło kontroli, nie zajmuje okna w planie. Wraca do dostawcy z prośbą o uzupełnienie albo trafia do osoby z zakupów, zależnie od tego, czego dotyczy.

Porównania i plan okien działają na regułach. Model językowy może się przydać tylko wtedy, gdy część dostawców zgłasza dostawy zwykłym mailem bez stałego układu. Odczytuje wtedy pola z wiadomości, a wynik przechodzi tę samą kontrolę. Podobnie opisujemy [zamówienia z maila do systemu ERP](/wiedza/zamowienia-z-maila-do-erp.html).

## Zasady, bez których plan się rozsypie

Zanim cokolwiek połączymy, ustalamy z magazynem i zakupami:

- **Okna i ich pojemność.** Ile dostaw mieści się w danej porze i od czego to zależy: rampy, wózka, obsady.
- **Pierwszeństwo.** Które dostawy wchodzą przed innymi, na przykład materiał, bez którego stanie linia.
- **Spóźnienia.** Po jakim czasie okno wraca do puli i kto decyduje o przyjęciu spóźnionego samochodu.
- **Wyjątki stałe.** Dostawcy, którzy przyjeżdżają regularnie o tej samej porze, i przesyłki kurierskie, które nie potrzebują okna.
- **Kto rozstrzyga spory.** Jedna osoba na zmianie, a nie grupa adresatów w mailu.

Te zasady zwykle już istnieją, tylko nikt ich nie zapisał. Spisanie ich pomaga nawet wtedy, gdy na automatyzację się nie zdecydujecie.

## Jak przekonać dostawców

Awizacja działa, gdy korzystają z niej dostawcy, a oni nie mają powodu uczyć się Waszego systemu. Pomagają trzy rzeczy:

- zacznijcie od kilku dostawców, którzy przyjeżdżają najczęściej, i zapytajcie, jaka droga zgłoszenia jest dla nich najprostsza,
- dajcie im coś w zamian: potwierdzone okno i krótsze czekanie kierowcy,
- przez pewien czas przyjmujcie też zgłoszenia po staremu, ale wpisujcie je do tego samego planu, żeby magazyn patrzył w jedno miejsce.

Awizację, którą to Wy wysyłacie do odbiorcy albo przewoźnika, opisujemy osobno, w tekście o [dokumentach wysyłkowych](/wiedza/dokumenty-wysylkowe-bez-przepisywania.html).

## Co sprawdzić przed pilotem

- Policzcie, ile dostaw przyjeżdża w typowym tygodniu i ile z nich jest dziś zapowiedzianych.
- Zapiszcie przez kilka dni godziny przyjazdu i początku rozładunku. Różnica to czas czekania kierowcy.
- Sprawdźcie, ilu dostawców odpowiada za większość dostaw.
- Zbierzcie przykłady rozbieżności między dostawą a zamówieniem i to, kiedy zostały zauważone.
- Ustalcie, czy zamówienia zakupu w systemie ERP mają aktualne terminy. Jeśli nie, zacznijcie od tego.
- Wybierzcie jedną rampę albo jedną grupę towarów na początek.

To, co policzycie, staje się wartością bazową. Kryterium sukcesu pilota ustalamy razem i zapisujemy w umowie, zanim zaczniemy.

## Gdzie zostaje człowiek

Automat zbiera zgłoszenia, porównuje je z zamówieniami, pilnuje okien i zawiadamia o opóźnieniach. Przeliczenie i przyjęcie towaru, decyzja o dostawie niezgodnej z zamówieniem, rozmowa z dostawcą i zmiana planu produkcji zostają u ludzi.

Zasady pilota opisujemy na stronie [automatyzacja w produkcji i logistyce](/produkcja-i-logistyka.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy Wasza awizacja nadaje się na pilot i skąd wziąć dane o zamówieniach.
