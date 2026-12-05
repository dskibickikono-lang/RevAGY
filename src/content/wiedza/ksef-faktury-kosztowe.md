---
tytul: "KSeF i faktury kosztowe: co zautomatyzować po wejściu KSeF"
tytulSeo: "KSeF i faktury kosztowe: co zautomatyzować"
opis: "KSeF daje faktury kosztowe jako dane, ale nie opisze kosztu ani go nie zaakceptuje. Sprawdź, co zautomatyzować w obiegu faktur i co zostawić ludziom."
lead: "KSeF zmienia sposób, w jaki faktura kosztowa trafia do firmy: przychodzi jako dane o ustalonej strukturze, więc jej pól nie trzeba przepisywać. Opis kosztu, dekretacja, akceptacja i zapis w programie księgowym nadal są po Twojej stronie. To właśnie te kroki warto teraz zautomatyzować."
klaster: finanse
usluga: /finanse.html
powiazane: [obieg-faktur-kosztowych, windykacja-bez-psucia-relacji]
datePublished: "2026-12-05"
dateModified: "2026-12-05"
fraza: "KSeF faktury kosztowe automatyzacja"
intencja: informacyjna
teza:
  liczba: "2027"
  opis: "KSeF obejmie wszystkie firmy."
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dyrektor finansowy i główna księgowa w firmie, która odbiera faktury kosztowe z KSeF i nadal opisuje je ręcznie."
  - etykieta: Co zmienia KSeF
    tresc: "Faktura przychodzi w ustalonej strukturze, więc jej pól nie trzeba odczytywać z obrazu. Opis, dekretacja i akceptacja zostają po Twojej stronie."
  - etykieta: Co zautomatyzować
    tresc: "Pobieranie faktur do jednej kolejki, kontrolę przed zapisem, propozycję opisu i dekretacji oraz ścieżkę akceptacji."
  - etykieta: Ile trwa start
    tresc: "Pierwsza automatyzacja: {{oferta.terminPierwszejAutomatyzacji}}."
pytania:
  - pytanie: "Czy KSeF sam automatyzuje obieg faktur kosztowych?"
    odpowiedz: "Nie. KSeF przyjmuje, przechowuje i udostępnia faktury. Nie przypisze kosztu do działu, nie zaproponuje dekretacji, nie wyśle faktury do akceptacji i nie zapisze jej w programie księgowym. Te kroki firma robi sama, ręcznie albo przez automatyzację."
  - pytanie: "Czy po wejściu KSeF nadal trzeba odczytywać faktury z plików PDF?"
    odpowiedz: "Faktur z KSeF nie trzeba, bo ich pola mają ustaloną strukturę. Odczyt z obrazu zostaje dla dokumentów spoza KSeF: faktur od dostawców, którzy korzystają z wyjątku do 31 grudnia 2026, części faktur zagranicznych oraz dokumentów, które nie są fakturami, na przykład not księgowych."
  - pytanie: "Czy integracja z KSeF potrzebuje danych logowania głównej księgowej?"
    odpowiedz: "Nie powinna. W KSeF nadajesz uprawnienia osobom i podmiotom. Integracja dostaje własne uprawnienie w zakresie, którego potrzebuje do pobierania faktur, a każda operacja zostaje zapisana w dzienniku po jej stronie."
temaPrawny: true
zrodla:
  - nazwa: "Ministerstwo Finansów, serwis KSeF: Od kiedy trzeba wystawiać faktury w KSeF"
    adres: "https://ksef.podatki.gov.pl/od-kiedy-trzeba-wystawiac-faktury-w-ksef/"
    stan: "2026-12-05"
  - nazwa: "Ministerstwo Finansów, serwis KSeF: Etapy wdrożenia KSeF"
    adres: "https://ksef.podatki.gov.pl/etapy-wdrozenia-ksef/"
    stan: "2026-12-05"
  - nazwa: "Ministerstwo Finansów, serwis KSeF: wyjątek dla najmniejszej sprzedaży (pytania i odpowiedzi)"
    adres: "https://ksef.podatki.gov.pl/ponizej-10-000-zl/"
    stan: "2026-12-05"
  - nazwa: "Ministerstwo Finansów, serwis KSeF: Co warto wiedzieć przed startem drugiego etapu wdrożenia"
    adres: "https://ksef.podatki.gov.pl/wyjasnienia/co-warto-wiedziec-przed-startem-ii-etapu-wdrozenia-krajowego-systemu-e-faktur/"
    stan: "2026-12-05"
filar: true
szkic: false
---

KSeF, czyli Krajowy System e-Faktur, przejął obieg faktur między firmami. Dla działu finansów to dobra wiadomość tylko w połowie. Faktura kosztowa przychodzi jako uporządkowane dane, ale wszystko, co dzieje się z nią potem, wygląda tak samo jak przed KSeF: ktoś musi ją znaleźć, opisać, przekazać do akceptacji i zaksięgować.

Ten tekst porządkuje terminy, pokazuje, co KSeF zmienia w fakturach kosztowych, i podpowiada, które kroki obiegu warto teraz zautomatyzować.

## Terminy KSeF, które dotyczą Twojej firmy

Terminy podajemy według serwisu KSeF Ministerstwa Finansów, stan prawny na <time datetime="2026-12-05">5 grudnia 2026</time>. Adresy stron znajdziesz w sekcji „Źródła” na końcu tekstu. Ten tekst opisuje obieg dokumentów w firmie i nie jest poradą podatkową: to, jak przepisy stosują się do Twojej firmy, rozstrzyga Twoja księgowość albo doradca podatkowy.

| Data | Co się zmieniło albo zmieni |
| --- | --- |
| 1 lutego 2026 | KSeF stał się jedynym systemem e-faktur. Od tego dnia faktury od kontrahentów odbierasz przez KSeF, a firmy, które w 2024 r. miały sprzedaż powyżej 200 mln zł (z VAT), zaczęły w nim wystawiać faktury. |
| 1 kwietnia 2026 | Obowiązek wystawiania faktur w KSeF objął pozostałe firmy. |
| do 31 grudnia 2026 | Firma może jeszcze wystawiać faktury poza KSeF, jeśli łączna wartość sprzedaży z VAT na takich fakturach w danym miesiącu nie przekracza 10 000 zł. Po przekroczeniu limitu wystawia faktury w KSeF, począwszy od tej, która go przekroczyła. |
| 1 stycznia 2027 | KSeF obejmie wszystkich, także firmy, które korzystały z tego wyjątku. |

Od kwietnia faktury od krajowych dostawców przychodzą przez KSeF, poza tymi, którzy korzystają z wyjątku dla najmniejszej sprzedaży. Część dokumentów kosztowych nadal przychodzi inną drogą, o czym niżej.

## Co KSeF zmienia w fakturach kosztowych

**Znika przepisywanie pól.** Faktura z KSeF ma ustaloną strukturę: dostawca, numer, daty, pozycje, stawki i kwoty są osobnymi polami. Nie trzeba ich odczytywać z obrazu ani przepisywać do programu księgowego. Znikają pomyłki w numerach i kwotach, które powstają przy ręcznym wpisywaniu.

**Faktura nie przychodzi sama do skrzynki.** Wcześniej dostawca wysyłał plik mailem do księgowości. Teraz faktura czeka w KSeF i ktoś albo coś musi ją stamtąd pobrać. Jeśli robi to jedna osoba „kiedy ma chwilę”, faktury czekają na opis, a termin płatności biegnie.

**Pojawiają się dwie wersje tej samej faktury.** Wielu dostawców nadal wysyła mailem plik PDF jako podgląd. Ta sama faktura istnieje wtedy w KSeF i w skrzynce pocztowej. Bez kontroli duplikatów trafia do obiegu dwa razy.

**Obieg wewnątrz firmy zostaje bez zmian.** KSeF nie wie, który dział zamówił usługę, na jaki projekt przypisać koszt ani kto ma go zaakceptować. Opis, dekretacja i akceptacja działają tak jak wcześniej: mailem, telefonem albo na papierze.

## Co zostaje poza KSeF

Nawet po pełnym wejściu KSeF część dokumentów kosztowych przyjdzie inną drogą:

- faktury od dostawców, którzy korzystają z wyjątku do 31 grudnia 2026,
- część faktur od dostawców zagranicznych (to, które z nich trafią do KSeF, ustala Twoja księgowość),
- dokumenty, które nie są fakturami: noty księgowe, rachunki, potwierdzenia opłat.

Dlatego obieg kosztów potrzebuje jednej kolejki dla wszystkich źródeł. Faktura z KSeF, skan z poczty i nota księgowa powinny przejść przez te same kroki kontroli i akceptacji. Jak potraktować dokumenty spoza KSeF w konkretnej firmie, ustalamy w audycie procesu.

## Co zautomatyzować po wejściu KSeF

Poniżej kroki obiegu faktury kosztowej, które da się oddać automatowi. Każdy z nich ma jasną regułę, więc wynik da się sprawdzić.

- **Pobieranie faktur z KSeF do jednej kolejki.** Automat pobiera nowe faktury regularnie i dokłada do nich dokumenty z poczty. Nikt nie musi pamiętać o logowaniu.
- **Kontrola przed zapisem.** Duplikat (ta sama faktura z KSeF i z maila), kwoty, które się nie sumują, rachunek dostawcy inny niż przy poprzednich płatnościach. Faktura z niezgodnością trafia do wskazanej osoby z opisem, co się nie zgadza.
- **Dopasowanie do zamówienia albo umowy.** Faktura jest łączona z zamówieniem, umową lub przyjęciem towaru według numeru, dostawcy i kwoty.
- **Propozycja opisu i dekretacji.** Według Twoich reguł: dostawca, rodzaj kosztu, dział, projekt. Propozycja czeka na akceptację, nie jest księgowana sama.
- **Ścieżka akceptacji.** Faktura trafia do właściwej osoby według kwoty, działu albo dostawcy. Brak decyzji uruchamia przypomnienie, a nieobecność akceptującego kieruje fakturę do zastępcy.
- **Zapis w programie księgowym.** Dopiero po akceptacji, razem z numerem KSeF, żeby każdy zapis dało się powiązać z fakturą źródłową.
- **Korekty.** Faktura korygująca jest łączona z fakturą pierwotną i przechodzi tę samą ścieżkę.

Jak ułożyć ten obieg w firmie, w której fakturę ogląda kilka osób, opisujemy w tekście o [obiegu faktur kosztowych w średniej firmie](/wiedza/obieg-faktur-kosztowych.html).

## Przed i po automatyzacji

| Krok | Bez automatyzacji | Z automatyzacją |
| --- | --- | --- |
| Pobranie faktury | Ktoś loguje się do KSeF i pobiera nowe faktury | Faktury trafiają do kolejki same, razem z dokumentami z poczty |
| Dane z faktury | Przepisywane albo kopiowane ręcznie | Pola ze struktury KSeF; odczyt z obrazu tylko dla dokumentów spoza KSeF |
| Kontrola | Przy księgowaniu, jeśli ktoś zauważy | Przed zapisem, dla każdej faktury |
| Opis i dekretacja | Mail do kierownika i czekanie na odpowiedź | Propozycja według reguł, do akceptacji |
| Akceptacja | Mail, telefon, podpis na wydruku | Zadanie z terminem, przypomnieniem i zastępstwem |
| Zapis | Ręcznie w programie księgowym | Po akceptacji, z numerem KSeF |

## Czego nie oddawać automatowi

Automatyzacja nie zastępuje decyzji. Te kroki zostają przy ludziach:

- akceptacja kosztu przez osobę, która za niego odpowiada,
- decyzja księgowa, gdy dopasowanie do zamówienia albo konta nie jest jednoznaczne,
- wyjaśnienie faktury, która nie przeszła kontroli,
- potwierdzenie zmiany rachunku bankowego dostawcy, zanim pójdzie przelew.

Automat przygotowuje te decyzje: zbiera dane, pokazuje, co się nie zgadza, i pilnuje terminu. Decyzję podejmuje człowiek, a ślad po niej zostaje w dzienniku.

## Od czego zacząć: lista kontrolna

- Spisz, skąd dziś przychodzą faktury kosztowe: KSeF, poczta, papier, portale dostawców.
- Sprawdź, kto pobiera faktury z KSeF, jak często i czy program księgowy robi to sam.
- Ustal, jakie uprawnienie w KSeF dostanie integracja, zamiast korzystać z konta jednej osoby.
- Zapisz reguły opisu i dekretacji, które dziś zna tylko główna księgowa.
- Opisz ścieżkę akceptacji: kto zatwierdza jakie koszty i kto go zastępuje.
- Wybierz jeden rodzaj kosztów na początek, na przykład usługi stałe albo koszty floty.

Jeśli należności od Twoich klientów też wymagają ręcznego pilnowania, zobacz tekst o tym, jak ustawić [automatyczną windykację bez psucia relacji](/wiedza/windykacja-bez-psucia-relacji.html). Co dokładnie automatyzujemy w dziale finansów, opisujemy na stronie [Finanse](/finanse.html), a pytania o dostęp do danych i dziennik zmian na stronie [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html).
