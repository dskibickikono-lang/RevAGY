---
tytul: "Dokumenty wysyłkowe i przewozowe bez przepisywania danych"
tytulSeo: "Dokumenty wysyłkowe bez przepisywania danych"
opis: "Jak dane z zamówienia w systemie ERP albo WMS trafiają do WZ, listu przewozowego, awizacji i potwierdzenia dla klienta bez ręcznego przepisywania."
lead: "Dokumenty wysyłkowe powstają bez przepisywania, gdy dane z zamówienia w systemie ERP albo WMS trafiają raz do dokumentu wydania, listu przewozowego, awizacji u przewoźnika i potwierdzenia dla klienta. Przed wydrukiem automat sprawdza adres, wagę i komplet pozycji. Wysyłki, które nie przeszły kontroli, czekają na decyzję osoby z magazynu albo spedycji."
klaster: produkcja-i-logistyka
usluga: /produkcja-i-logistyka.html
powiazane: [zamowienia-z-maila-do-erp, jak-wybrac-pierwszy-proces, jak-ai-laczy-sie-z-systemami]
datePublished: "2026-12-10"
dateModified: "2026-12-10"
fraza: "automatyzacja dokumentów wysyłkowych"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji przed pilotem"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Kierownik magazynu, spedycji albo logistyki, którego zespół przepisuje dane z zamówienia do dokumentów wydania, listów przewozowych i awizacji."
  - etykieta: Co zmienia
    tresc: "Dane z zamówienia wpisuje się raz. Dokumenty powstają z nich po kontroli, a człowiek rozstrzyga tylko wyjątki."
  - etykieta: Jak zaczynamy
    tresc: "Od płatnego pilota na jednym procesie, z kryterium sukcesu zapisanym w umowie przed startem."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. W produkcji i logistyce zaczynamy od płatnego pilota w stałej cenie, ustalanej przed startem."
pytania:
  - pytanie: "Czy musimy zmienić przewoźnika albo system magazynowy?"
    odpowiedz: "Nie. Łączymy systemy, na których pracujecie, i portale przewoźników, z którymi już współpracujecie, jeśli udostępniają interfejs API albo wymianę plików. Jeśli któryś przewoźnik nie daje takiej drogi, mówimy to na konsultacji."
  - pytanie: "Co się dzieje, gdy w zamówieniu brakuje danych do listu przewozowego?"
    odpowiedz: "List nie powstaje. Wysyłka trafia do osoby z magazynu albo spedycji z opisem, czego brakuje, na przykład wagi, wymiarów albo numeru telefonu odbiorcy. Po uzupełnieniu dokumenty powstają tą samą drogą."
  - pytanie: "Czy klient dostaje potwierdzenie wysyłki automatycznie?"
    odpowiedz: "Tylko jeśli tak ustalisz. Treść potwierdzenia i moment wysłania zapisujemy przed startem. Możesz też zostawić je handlowcom, a automat przygotuje im szkic z numerem przesyłki."
szkic: false
---

## Ile razy przepisujesz dziś te same dane

Jedna wysyłka to zwykle kilka dokumentów i kilka okien. Zamówienie jest w systemie ERP. Dokument wydania powstaje w systemie ERP albo w systemie WMS. List przewozowy ktoś wypełnia w portalu przewoźnika, przepisując adres, wagę i liczbę palet. Awizację wysyła się osobno, mailem albo przez kolejny formularz. Na koniec handlowiec pisze do klienta, że towar wyjechał, i wkleja numer przesyłki.

Za każdym razem to te same dane: odbiorca, adres dostawy, pozycje, ilości, waga, termin. Skutki ręcznego przepisywania wychodzą w najgorszym momencie:

- literówka w adresie albo kodzie pocztowym wraca jako przesyłka nie do doręczenia,
- waga albo liczba palet w liście nie zgadza się z tym, co odebrał kierowca, i przewoźnik dolicza korektę,
- dokument WZ wychodzi z inną ilością niż ta, która była w zamówieniu,
- przy dokumentach CMR brakuje danych, które są w zamówieniu, ale nikt ich nie przepisał,
- klient dzwoni z pytaniem, gdzie jest towar, bo potwierdzenie nie wyszło.

Problem nie leży w ludziach z magazynu. Leży w tym, że ten sam zestaw danych wpisuje się ręcznie w kilku miejscach, zwykle pod presją godziny odbioru.

## Jeden zestaw danych, kilka dokumentów

W jednym przepływie źródłem jest zamówienie w systemie ERP albo w systemie WMS. Z niego powstają wszystkie dokumenty, a każdy dostaje te same, sprawdzone dane.

| Etap | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Zamówienie gotowe do wydania | Pobiera dane zamówienia z systemu ERP albo WMS: odbiorcę, adres, pozycje, ilości, termin | Decyzja, które zamówienia jadą danego dnia |
| Kontrola przed wydrukiem | Sprawdza adres, komplet danych odbiorcy, wagę i liczbę opakowań względem kompletacji | Wysyłka, która nie przeszła kontroli |
| Dokument wydania | Przygotowuje WZ z danymi zamówienia i wykonanej kompletacji | Podpis i wydanie towaru |
| List przewozowy | Zakłada przesyłkę u przewoźnika i pobiera etykietę albo przygotowuje dane do CMR | Wybór przewoźnika w nietypowej sytuacji |
| Awizacja | Wysyła awizację do przewoźnika albo do magazynu odbiorcy w ustalonym formacie | Uzgodnienie okna dostawy, gdy odbiorca go nie potwierdza |
| Potwierdzenie dla klienta | Wysyła klientowi potwierdzenie z numerem przesyłki albo przygotowuje szkic dla handlowca | Odpowiedź na pytania klienta |
| Zapis zwrotny | Zapisuje numer przesyłki i status w systemie ERP przy zamówieniu | Nic, poza wglądem |

Dziennik zapisuje, który dokument powstał z którego zamówienia, kiedy i z jakimi danymi. Gdy klient albo przewoźnik zgłasza rozbieżność, widać całą drogę od zamówienia do etykiety.

## Kontrola przed wydrukiem

Automat, który drukuje wszystko, co dostanie, tylko szybciej wysyła błędy w świat. Dlatego każda wysyłka przechodzi kontrolę, zanim powstanie etykieta albo dokument:

- adres dostawy jest kompletny i zgadza się z adresem klienta w kartotece,
- odbiorca ma dane, których wymaga przewoźnik, na przykład telefon albo osobę kontaktową,
- ilości w dokumencie wydania zgadzają się z zamówieniem i z kompletacją,
- waga i liczba opakowań mieszczą się w zakresie typowym dla tych pozycji,
- dla wysyłki z dokumentem CMR uzupełnione są pola, które Wasz zespół spedycji wskaże jako obowiązkowe,
- dla tego zamówienia nie powstał już list przewozowy, więc ponowne uruchomienie nie tworzy drugiej przesyłki.

Wysyłka, która nie przeszła kontroli, nie jest drukowana ani zgłaszana przewoźnikowi. Trafia do osoby z magazynu albo spedycji z opisem, co się nie zgadza.

Takie przenoszenie danych i kontrole działają na regułach, bez modeli AI. Każdy krok da się sprawdzić w dzienniku.

## Wyjątki dla człowieka

Nie każdą wysyłkę da się obsłużyć regułą. Z góry ustalamy, co automat zostawia ludziom:

- **Brak danych.** Zamówienie bez wagi, wymiarów albo kontaktu do odbiorcy.
- **Niezgodność z kompletacją.** Magazyn wydał inną ilość niż w zamówieniu, na przykład z powodu braku towaru.
- **Nietypowa przesyłka.** Ładunek ponadgabarytowy, towar wymagający szczególnych warunków albo dostawa z terminem, którego zwykły przewoźnik nie obsłuży.
- **Odmowa po stronie przewoźnika.** Portal przewoźnika odrzucił zgłoszenie albo zwrócił błąd.
- **Zmiana w ostatniej chwili.** Klient zmienił adres albo termin po kompletacji.

Każdy wyjątek trafia do wskazanej osoby z opisem i z linkiem do zamówienia. Po decyzji dokumenty powstają tą samą drogą, z tą samą kontrolą. Progi, od których coś jest wyjątkiem, ustalamy z Wami.

## Jak łączymy się z systemami i przewoźnikami

Systemu ERP ani systemu WMS nie wymieniasz. Łączymy się z nimi jedną z trzech dróg: przez interfejs API, przez wymianę plików albo, gdy nie ma ani jednego, ani drugiego, przez dostęp do bazy danych tylko do odczytu i tylko za pisemną zgodą dostawcy. Z przewoźnikami łączymy się przez drogi, które sami udostępniają. Porównanie dróg opisujemy na stronie [Integracja systemów](/integracja-systemow.html).

Jeśli zamówienia trafiają do Was pocztą, pierwszy etap tej drogi opisujemy we wpisie [zamówienia z maila do systemu ERP](/wiedza/zamowienia-z-maila-do-erp.html). Ile kosztuje samo przepisywanie, liczymy w tekście [koszt ręcznego przepisywania danych](/wiedza/koszt-recznego-przepisywania-danych.html).

## Gdzie zostaje człowiek

Automat przenosi dane i pilnuje ich zgodności. Decyzja, co jedzie danego dnia, wybór przewoźnika w nietypowej sytuacji, rozmowa z kierowcą i z klientem oraz podpis na dokumencie wydania zostają u ludzi. Wysyłka, która nie przeszła kontroli, nie jest drukowana ani zgłaszana, tylko czeka na osobę, którą wskażecie.

## Co sprawdzić przed pilotem

Te punkty pozwalają ocenić, czy dokumenty wysyłkowe nadają się na pilot, jeszcze przed rozmową z nami:

- Spisz, jakie dokumenty powstają dziś przy jednej wysyłce i w ilu miejscach wpisuje się te same dane.
- Policz, ile wysyłek wychodzi w typowym dniu i ile czasu zajmuje przygotowanie dokumentów dla jednej.
- Zbierz przykłady błędów z ostatnich tygodni: zwroty, korekty od przewoźników, reklamacje ilości, i to, w którym dokumencie powstał błąd.
- Sprawdź, z którymi przewoźnikami pracujecie najczęściej i czy ich portale mają interfejs API albo import plików.
- Ustal, kto po Waszej stronie rozstrzyga wyjątki i kto w IT może nadać dostęp do systemu ERP albo WMS.
- Wybierz jeden magazyn, jedną zmianę albo jeden rodzaj wysyłek, od którego warto zacząć.

To, co policzysz, staje się wartością bazową. Kryterium sukcesu pilota ustalamy razem i zapisujemy w umowie, zanim zaczniemy.

## Od czego zacząć

W produkcji i logistyce zaczynamy od płatnego pilota: jedna linia albo jedna zmiana, jeden proces, kryterium sukcesu zapisane przed startem i stała cena. Mówimy też wprost: z produkcji mamy jeden pilotaż, opisany razem z warunkami pilota na stronie [automatyzacja w produkcji i logistyce](/produkcja-i-logistyka.html).

Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy Wasze dokumenty wysyłkowe nadają się na pilot i czy da się połączyć Wasze systemy z przewoźnikami.
