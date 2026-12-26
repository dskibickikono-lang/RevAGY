---
tytul: "Onboarding pracownika w jednym przepływie"
opis: "Jak dane nowego pracownika przechodzą z umowy do systemu HR, kadr i płac, IT i do przełożonego w jednym przepływie, bez przepisywania i zgubionych zadań."
lead: "Onboarding pracownika działa w jednym przepływie, gdy dane z podpisanej umowy wpisuje się raz, a automat przekazuje je do systemu HR, programu kadrowo-płacowego i osób, które mają coś przygotować. Każdy dostaje zadanie z terminem, a kontrola przed zapisem wyłapuje literówki, zanim wyjdą przy wypłacie. Decyzje i rozmowa z nowym pracownikiem zostają u ludzi."
klaster: kadry-i-place
usluga: /kadry-i-place.html
powiazane: [lead-z-formularza-w-crm, zamowienia-z-maila-do-erp, offboarding-pracownika]
wdrozenie: umowy-bez-przepisywania
datePublished: "2026-12-05"
dateModified: "2026-12-05"
fraza: "automatyzacja onboardingu pracowników"
intencja: informacyjna
teza:
  liczba: "1 990 zł netto"
  opis: "audyt, po którym znasz stałą cenę"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Kierownik kadr i płac, dyrektor personalny i właściciel firmy, w której dane nowej osoby wpisuje się do kilku systemów i rozsyła mailem."
  - etykieta: Co zmienia
    tresc: "Dane z umowy wpisujesz raz. System HR, kadry i płace, IT i przełożony dostają je bez przepisywania, a każdy ma zadanie z terminem."
  - etykieta: Ile trwa
    tresc: "Pierwsza integracja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cena wdrożenia jest stała i znasz ją po audycie."
pytania:
  - pytanie: "Czy musimy zmieniać system HR albo program kadrowo-płacowy?"
    odpowiedz: "Nie. Łączymy systemy, na których pracujesz. Jeśli program nie ma interfejsu API ani eksportu i importu plików, a dostawca nie zgadza się na dostęp do danych, połączenia nie da się zrobić. Mówimy to na konsultacji, przed audytem."
  - pytanie: "Czy przenoszenie danych pracownika korzysta z modeli AI?"
    odpowiedz: "Nie. Przenoszenie pól między systemami i kontrole przed zapisem działają na regułach, bez modeli AI."
  - pytanie: "Co z danymi osobowymi nowych pracowników?"
    odpowiedz: "Umowę powierzenia podpisujemy przed startem prac i wskazujemy w niej, gdzie dane są przetwarzane. Każda integracja dostaje minimalny zakres dostępu, a każdy zapis ma wpis w dzienniku."
szkic: false
---

## Ile razy wpisujesz dziś dane nowej osoby

Przyjęcie jednego pracownika to zwykle kilka list i kilka skrzynek. Dane z umowy trafiają do systemu HR, a potem jeszcze raz do programu kadrowo-płacowego. Osobno idzie mail do IT o konto i sprzęt, osobno do przełożonego, osobno do osoby od szkoleń. Każdy dostaje inną wersję tych samych danych.

Skutki widać później:

- literówka w numerze rachunku albo w stawce wychodzi dopiero przy pierwszej wypłacie,
- nowa osoba przychodzi w pierwszy dzień, a konto albo sprzęt nie są gotowe,
- zmiana daty rozpoczęcia pracy dochodzi do jednego systemu, a do drugiego nie,
- nikt nie widzi w jednym miejscu, co z listy przyjęcia jest zrobione, a co czeka.

Problem nie leży w ludziach, tylko w tym, że ten sam zestaw danych wpisuje się ręcznie w kilku miejscach.

## Jeden przepływ zamiast kilku list

W jednym przepływie dane wpisujesz raz, w miejscu, z którego i tak korzystasz: w systemie HR albo w podpisanym dokumencie umowy. Resztę robi automat.

| Krok | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Podpisana umowa | Odczytuje dane z umowy albo z systemu HR | Przygotowanie i podpisanie umowy |
| Kontrola przed zapisem | Sprawdza sumę kontrolną numeru PESEL i numeru rachunku oraz kolizję dat z poprzednią umową | Decyzja, gdy coś się nie zgadza |
| Kadry i płace | Zakłada kartotekę w programie kadrowo-płacowym drogą, którą wspiera jego dostawca | Naliczenie i zatwierdzenie listy płac |
| Zadania dla działów | Wysyła zadania do IT, przełożonego i osoby od szkoleń, z danymi i terminem na dzień przed rozpoczęciem pracy | Przygotowanie konta, sprzętu i stanowiska |
| Postęp | Pokazuje w jednym miejscu, które zadania są zrobione, a które czekają, i przypomina o zaległych | Rozmowa z nową osobą w pierwszym dniu |
| Zmiany | Zmiana stawki albo daty w systemie źródłowym dochodzi do kadr i płac | Zgoda na zmianę |

Dziennik zapisuje, co trafiło do którego systemu, skąd, kiedy i jaka była poprzednia wartość. Do zamknięcia okresu płacowego zapis można wycofać, później obowiązuje korekta według procedury Twoich kadr.

## Od czego zacząć: jeden kawałek procesu

Pełny onboarding obejmuje wiele działów, dlatego nie wdrażamy go naraz. Zaczynamy od jednego przepływu, który dziś zabiera najwięcej ręcznej pracy. Najczęściej jest to jeden z tych dwóch:

- **Dane z umowy do kadr i płac.** Dane z podpisanej umowy albo z systemu HR trafiają do programu kadrowo-płacowego bez przepisywania, z kontrolą każdego pola.
- **Zadania przyjęcia dla działów.** Po podpisaniu umowy IT, przełożony i osoba od szkoleń dostają zadania z danymi i terminem, a kadry widzą postęp.

Kolejne kroki dokładamy po pierwszym, gdy wiadomo, że działa i jak go mierzyć.

## Przykład z wdrożenia

W agencji pracy kadry wpisywały każdą podpisaną umowę ręcznie, najpierw do systemu HR, potem do kadr i płac. Literówki wychodziły dopiero przy korektach, a umowa czekała na wpis kilka dni. Połączyliśmy dokument umowy podpisywany na tablecie, system HR i program kadrowo-płacowy. Dane z podpisanego dokumentu trafiają do obu systemów same, a kadry sprawdzają tylko wyjątki.

W innych wdrożeniach z kadr połączyliśmy kartotekę pracowników z powiadomieniami o kończącej się ważności zezwoleń oraz formularze zgłoszeniowe kandydatów z systemem rekrutacyjnym. Liczby z tych wdrożeń i to, jak je mierzyliśmy, są na stronie [Przykłady wdrożeń](/wdrozenia.html). Nie są obietnicą dla Twojej firmy: punkt wyjścia Twojego procesu mierzymy na konsultacji i w audycie.

## Co przygotować przed konsultacją

- Spisz, do ilu systemów i do ilu osób trafiają dziś dane nowego pracownika.
- Policz, ile osób przyjmujesz w typowym miesiącu i ile czasu zajmuje wpisanie danych jednej osoby.
- Zbierz przykłady korekt z ostatnich miesięcy: co było źle wpisane i kiedy to wyszło.
- Zapisz, kto po Twojej stronie zatwierdza wyjątki i kto w IT może nadać dostęp do systemów.

To będzie wartość bazowa. Po wdrożeniu mierzymy to samo, tak samo.

## Gdzie zostaje człowiek

Automat przenosi dane i pilnuje terminów. Decyzja o zatrudnieniu, warunki umowy, naliczenie listy płac i rozmowa z nową osobą zostają u Ciebie. Wartość, która nie przeszła kontroli, nie jest zapisywana, tylko czeka na decyzję osoby z kadr.

Zakres pakietu i sposób pracy opisujemy na stronie [kadry i płace bez ręcznego wpisywania](/kadry-i-place.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) wybierzemy przepływ, od którego warto zacząć.
