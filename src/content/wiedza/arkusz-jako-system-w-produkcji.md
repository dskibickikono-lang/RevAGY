---
tytul: "Arkusz w planowaniu produkcji: kiedy przestaje wystarczać"
tytulSeo: "Arkusz w planowaniu produkcji: kiedy nie wystarcza"
opis: "Objawy, że arkusz kalkulacyjny przestał wystarczać w planowaniu produkcji, co przenieść do połączenia z systemem ERP, a co zostawić w arkuszu."
lead: "Arkusz kalkulacyjny przestaje wystarczać w planowaniu produkcji, gdy krąży w kilku wersjach, dane z systemu ERP trzeba do niego kopiować ręcznie, a formuły zna jedna osoba. Nie trzeba go wtedy wyrzucać. Przepływ danych między systemami przenosimy do połączenia z kontrolą i dziennikiem, a w arkuszu zostaje to, w czym jest dobry: analiza i decyzja planisty."
klaster: produkcja-i-logistyka
usluga: /produkcja-i-logistyka.html
powiazane: [zamowienia-z-maila-do-erp, raport-zmianowy-bez-przepisywania, jak-wybrac-pierwszy-proces]
datePublished: "2026-12-10"
dateModified: "2026-12-10"
fraza: "arkusz kalkulacyjny w planowaniu produkcji"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji przed pilotem"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Kierownik produkcji, planista i właściciel zakładu, w którym plan produkcji powstaje w arkuszu zasilanym ręcznie danymi z systemu ERP."
  - etykieta: Co zmienia
    tresc: "Dane z systemu ERP i z hali trafiają do planu same, z kontrolą i dziennikiem. Planista decyduje, zamiast kopiować."
  - etykieta: Jak zaczynamy
    tresc: "Od płatnego pilota na jednym procesie, z kryterium sukcesu zapisanym w umowie przed startem."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. W produkcji i logistyce zaczynamy od płatnego pilota w stałej cenie, ustalanej przed startem."
pytania:
  - pytanie: "Czy musimy porzucić arkusz, żeby zautomatyzować planowanie?"
    odpowiedz: "Nie. Zabieramy z arkusza ręczne kopiowanie danych i przepisywanie wyników do systemu ERP. Widok planu, symulacje i notatki planisty mogą zostać w arkuszu, jeśli tak Wam wygodniej."
  - pytanie: "Czy musimy wymienić system ERP albo kupić osobny program do planowania?"
    odpowiedz: "Nie. Łączymy systemy, na których pracujecie: przez interfejs API, wymianę plików albo, za pisemną zgodą dostawcy, przez dostęp do bazy danych. Jeśli żadna droga nie jest możliwa, mówimy to na konsultacji."
  - pytanie: "Czy automat sam ułoży plan produkcji?"
    odpowiedz: "Nie. Połączenie dostarcza aktualne dane i pilnuje ich zgodności. Kolejność zleceń, priorytety klientów i reakcja na awarię zostają decyzją planisty."
szkic: false
---

## Arkusz, który stał się systemem

W wielu zakładach plan produkcji żyje w arkuszu kalkulacyjnym. Zaczęło się rozsądnie: szybki widok zleceń na tydzień, kilka kolumn z terminami, kolory dla pilnych pozycji. Z czasem arkusz urósł. Doszły zakładki z zapotrzebowaniem materiałowym, obłożeniem maszyn, stanami z magazynu i raportem z hali. Dziś to on, a nie system ERP, mówi, co i kiedy produkujecie.

To nie jest błąd. Arkusz jest elastyczny i każdy umie go otworzyć. Problem zaczyna się wtedy, gdy arkusz przejmuje rolę systemu, ale nie ma cech systemu: jednego źródła danych, kontroli przy zapisie i historii zmian.

## Objawy, że arkusz przestał wystarczać

Te sytuacje wracają w zakładach, w których plan opiera się na arkuszu:

- **Kilka wersji tego samego pliku.** Plan z dopiskiem „aktualny”, drugi z „poprawiony” i trzeci wysłany mailem do kierownika zmiany. Każdy pracuje na innej wersji i nikt nie wie, która jest obowiązująca.
- **Ręczne kopiowanie z systemu ERP.** Zlecenia, stany i terminy dostaw ktoś eksportuje z systemu ERP i wkleja do arkusza. Jeśli zapomni albo wklei w złe miejsce, plan powstaje na nieaktualnych danych.
- **Brak historii zmian.** Ktoś przesunął zlecenie albo zmienił ilość. Nie wiadomo kto, kiedy i dlaczego. Przy reklamacji albo spóźnionej dostawie nie da się odtworzyć, na jakiej podstawie zapadła decyzja.
- **Jedna osoba zna formuły.** Arkusz działa, dopóki jego autor jest w pracy. Urlop albo choroba tej osoby oznacza, że plan powstaje na wyczucie albo wcale.
- **Wyniki wracają do systemu ręcznie.** Wykonane ilości, zużycie materiału i przestoje ktoś przepisuje z arkusza z powrotem do systemu ERP. To drugie miejsce na błąd.
- **Zarząd widzi dwie liczby.** Arkusz mówi jedno, system ERP drugie. Wyjaśnianie różnic zajmuje czas, który miał iść na decyzje.

Jeśli rozpoznajesz u siebie więcej niż jeden z tych objawów, arkusz robi już pracę, do której nie został zaprojektowany.

## Co przenieść do połączenia systemów

Nie przenosimy całego arkusza. Przenosimy przepływ danych, czyli wszystko, co dziś ktoś kopiuje, wkleja i przepisuje.

| Zadanie | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Zlecenia i terminy | Pobiera zlecenia z systemu ERP do planu w ustalonym rytmie | Decyzja o kolejności i priorytetach |
| Stany i materiały | Dociąga stany magazynowe i terminy dostaw materiałów | Reakcja na brak materiału |
| Dane z hali | Zbiera wykonane ilości i przestoje z raportów zmianowych | Wyjaśnienie odchyleń |
| Zapis do systemu ERP | Zapisuje wykonanie po kontroli każdej pozycji | Zatwierdzenie pozycji, która nie przeszła kontroli |
| Zgodność danych | Porównuje plan z systemem ERP i pokazuje różnice | Decyzja, które źródło ma rację |
| Dziennik | Zapisuje, co zmieniło się w danych, skąd i kiedy | Nic, poza wglądem przy wyjaśnianiu |

Kontrola przed zapisem działa tak samo jak przy innych przepływach: indeks i zlecenie muszą istnieć w systemie ERP, ilość mieści się w ustalonym zakresie, zapis nie jest duplikatem. Pozycja, która nie przeszła kontroli, nie trafia do systemu. Czeka na osobę, która ją wyjaśni.

Takie połączenie działa na regułach, bez modeli AI. Nie zgaduje, tylko przenosi i sprawdza dane według zasad ustalonych z Wami.

## Co zostawić w arkuszu

Arkusz kalkulacyjny ma swoje mocne strony i nie ma powodu z nich rezygnować:

- **Symulacje i warianty.** Co, jeśli przesuniemy zlecenie albo dołożymy zmianę. Arkusz jest do tego szybszy niż większość systemów.
- **Widok planu dla zespołu.** Jeśli kierownicy zmian są przyzwyczajeni do tego układu, może on zostać. Różnica polega na tym, że dane w nim są aktualne i pochodzą z jednego źródła.
- **Analizy jednorazowe.** Zestawienie na spotkanie zarządu albo sprawdzenie jednej reklamacji.
- **Notatki i ustalenia planisty.** Wiedza, której nie ma w żadnym systemie, a która decyduje o planie.

Zasada jest prosta: arkusz czyta dane, ale nie jest ich jedynym miejscem. To, co ma trafić do systemu ERP, trafia tam przez połączenie z kontrolą, a nie przez ręczne przepisanie.

## Jak zacząć bez wymiany systemu

Nie trzeba wymieniać systemu ERP ani kupować osobnego programu do planowania. Łączymy się z systemami, na których pracujecie, jedną z trzech dróg: przez interfejs API, przez wymianę plików albo, gdy nie ma ani jednego, ani drugiego, przez dostęp do bazy danych tylko do odczytu i tylko za pisemną zgodą dostawcy. Porównanie dróg opisujemy na stronie [Integracja systemów](/integracja-systemow.html).

Zaczynamy od jednego kawałka, który dziś zabiera najwięcej ręcznej pracy. Najczęściej jest to jeden z tych:

- **Zlecenia z systemu ERP do planu.** Plan zawsze startuje z aktualnej listy zleceń, bez eksportu i wklejania.
- **Wykonanie z hali do systemu ERP.** Wykonane ilości z raportów zmianowych trafiają do systemu bez przepisywania.
- **Raport rozbieżności.** Codzienne zestawienie różnic między planem a systemem ERP, zanim zobaczy je zarząd.

Jeśli zlecenia trafiają do Was pocztą i dopiero potem do systemu ERP, ten etap opisujemy we wpisie [zamówienia z maila do systemu ERP](/wiedza/zamowienia-z-maila-do-erp.html). O tym, jak wybrać pierwszy proces, piszemy w tekście [jak wybrać pierwszy proces do automatyzacji](/wiedza/jak-wybrac-pierwszy-proces.html).

## Gdzie zostaje człowiek

Połączenie dostarcza dane i pilnuje ich zgodności. Plan produkcji, kolejność zleceń, priorytety klientów i reakcja na awarię maszyny zostają u planisty i kierownika produkcji. Pozycja, która nie przeszła kontroli, nie jest zapisywana, tylko czeka na decyzję osoby, którą wskażecie.

Zmienia się jedno: planista przestaje być osobą, która kopiuje dane między plikami. Zostaje osobą, która na podstawie aktualnych danych decyduje.

## Co sprawdzić przed pilotem

Te punkty pozwalają ocenić, czy przepływ danych wokół arkusza nadaje się na pilot, jeszcze przed rozmową z nami:

- Spisz, z jakich systemów i plików dane trafiają dziś do arkusza planu i kto je tam wkleja.
- Zapisz, ile czasu w typowym tygodniu zajmuje kopiowanie danych do arkusza i przepisywanie wyników do systemu ERP.
- Zbierz przykłady rozbieżności między arkuszem a systemem ERP z ostatnich tygodni i to, jak je wyjaśniano.
- Sprawdź, ile wersji pliku planu krąży dziś w firmie i która z nich jest obowiązująca.
- Ustal, kto zna formuły arkusza i kto po Waszej stronie zatwierdza wyjątki.
- Dowiedz się, kto w IT może nadać dostęp do systemu ERP i czy system ma interfejs API albo eksport plików.
- Wybierz jedną linię albo jedną zmianę, od której warto zacząć.

To, co policzysz, staje się wartością bazową. Kryterium sukcesu pilota ustalamy razem i zapisujemy w umowie, zanim zaczniemy.

## Od czego zacząć

W produkcji i logistyce zaczynamy od płatnego pilota: jedna linia albo jedna zmiana, jeden proces, kryterium sukcesu zapisane przed startem i stała cena. Mówimy też wprost: z produkcji mamy jeden pilotaż, opisany razem z warunkami pilota na stronie [automatyzacja w produkcji i logistyce](/produkcja-i-logistyka.html).

Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, który kawałek Waszego arkusza warto przenieść do połączenia systemów jako pierwszy.
