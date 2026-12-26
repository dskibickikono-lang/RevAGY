---
tytul: "Lead z reklamy w CRM razem z kampanią"
tytulSeo: "Lead z reklamy do CRM ze źródłem kampanii"
opis: "Jak lead z reklamy, formularza i ogłoszenia trafia do CRM bez arkusza, razem z kampanią, z której przyszedł, i dlaczego bez tego nie ocenisz żadnej kampanii."
lead: "Lead z reklamy trafia do CRM bez arkusza, gdy wszystkie źródła mają jeden wlot: formularz reklamy, formularz na stronie i ogłoszenie oddają zgłoszenie w to samo miejsce, a ono zakłada albo uzupełnia kontakt w CRM. Razem z leadem idzie kampania, z której przyszedł. Dopiero wtedy marketing może policzyć, które kampanie dają szanse sprzedaży, a nie tylko formularze."
klaster: marketing-i-revops
usluga: /marketing-revops.html
powiazane: [czas-reakcji-na-leady, lead-z-formularza-w-crm, raport-sprzedazy-z-crm]
wdrozenie: jeden-wlot-leadow-z-reklam
datePublished: "2026-12-20"
dateModified: "2026-12-20"
fraza: "lead z reklamy do CRM"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji jednego procesu"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Marketing i sprzedaż w firmie, w której leady z reklam leżą w panelu reklamowym, w skrzynce i w arkuszu, a CRM nie wie, z której kampanii przyszedł klient."
  - etykieta: Co zmienia
    tresc: "Każdy lead trafia do CRM raz, bez przepisywania i bez dubli, z kanałem i kampanią. Raport kampanii powstaje z CRM, a nie z kilku arkuszy."
  - etykieta: Ile trwa
    tresc: "Pierwsza automatyzacja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cenę wdrożenia podajemy po audycie."
pytania:
  - pytanie: "Co, jeśli ten sam klient wyśle formularz z reklamy i ze strony?"
    odpowiedz: "Wlot leadów sprawdza, czy kontakt albo firma już jest w CRM, na przykład po adresie e-mail, telefonie albo numerze NIP. Zamiast nowego kontaktu powstaje kolejne zgłoszenie przy istniejącym, z obiema kampaniami w historii. Przypadki niepewne trafiają do wskazanej osoby, a nie są łączone na ślepo."
  - pytanie: "Skąd wiadomo, z której kampanii przyszedł lead?"
    odpowiedz: "Formularz reklamy przekazuje identyfikator kampanii sam. Formularz na stronie odczytuje parametry z adresu, z którego klient wszedł, i zapisuje je razem ze zgłoszeniem. Ustalamy jedną listę nazw kanałów i kampanii, żeby ta sama kampania nie występowała w CRM pod trzema nazwami."
  - pytanie: "Czy to wymaga zgody na pliki cookie?"
    odpowiedz: "Zapis kampanii przy zgłoszeniu, które klient sam wysyła, nie wymaga śledzenia jego wizyt. Jeśli chcecie łączyć lead z wcześniejszymi wizytami na stronie albo przekazywać zdarzenia do systemu reklamowego, zakres zgód i informację na stronie ustalamy z Wami przed wdrożeniem."
  - pytanie: "Czy musimy zmienić CRM albo system reklamowy?"
    odpowiedz: "Nie. Łączymy się z CRM i z systemem reklamowym, na których już pracujecie, przez interfejs API, wymianę plików albo powiadomienia o nowym zgłoszeniu. Jeśli któryś z nich nie ma żadnej z tych dróg, mówimy to na konsultacji, przed audytem."
szkic: false
---

## Gdzie dziś giną leady z reklam

Reklama zbiera zgłoszenia we własnym formularzu, strona ma swój formularz, a część klientów pisze po prostu maila. Każde źródło trafia gdzie indziej: do panelu reklam, do skrzynki, do powiadomienia na telefonie. Ktoś raz dziennie przepisuje je do arkusza, a potem do CRM. Typowe skutki:

- lead czeka do następnego przepisywania, zamiast od razu trafić do handlowca,
- ten sam klient pojawia się w CRM dwa razy, bo wysłał formularz z reklamy i ze strony,
- część zgłoszeń nie trafia do CRM wcale, bo została w panelu reklam,
- CRM nie wie, z której kampanii przyszedł klient, więc nikt nie powie, które kampanie dają sprzedaż.

Ostatni punkt kosztuje najwięcej. Bez kampanii przy leadzie marketing ocenia reklamy po kliknięciach i formularzach, a sprzedaż po rozmowach. Te dwie oceny się nie spotykają.

## Jeden wlot leadów

Rozwiązaniem nie jest kolejny arkusz, tylko jedno miejsce, do którego trafia każde zgłoszenie, niezależnie od źródła. Wlot leadów robi za każdym razem te same kroki:

| Krok | Co się dzieje | Po co |
| --- | --- | --- |
| Odbiór | Zgłoszenie z formularza reklamy, strony albo maila trafia do wlotu od razu | Bez czekania na ręczne przepisanie |
| Sprawdzenie | Wymagane pola, poprawny adres e-mail i telefon, zgoda na kontakt | Błędne zgłoszenie nie psuje danych w CRM |
| Dopasowanie | Szukanie kontaktu i firmy w CRM po adresie, telefonie albo numerze NIP | Bez dubli; historia klienta w jednym miejscu |
| Zapis | Nowy kontakt albo zgłoszenie przy istniejącym, z kanałem i kampanią | Raport kampanii z CRM |
| Przypisanie | Właściciel leada według reguł zespołu | Lead od razu u osoby, która ma się nim zająć |
| Dziennik | Każdy krok zapisany, także odrzucone zgłoszenia | Wiadomo, co się stało z każdym leadem |

Wlot działa tak samo jak przy zgłoszeniu ze strony, które opisujemy w tekście o [leadzie z formularza w CRM bez przepisywania](/wiedza/lead-z-formularza-w-crm.html). Różnica polega na tym, że źródeł jest więcej, a każde przekazuje informację o kampanii inaczej.

## Kampania przy leadzie

Żeby kampania przy leadzie była coś warta, trzeba ustalić trzy rzeczy, zanim zacznie się zapis:

- **słownik kanałów i kampanii**: jedna nazwa dla każdego kanału i kampanii, zamiast kilku wersji wpisywanych ręcznie,
- **pierwsze i ostatnie źródło**: czy zapisujemy kampanię, od której klient zaczął, tę, po której wysłał formularz, czy obie,
- **co dzieje się z kampanią przy kolejnym zgłoszeniu** tego samego klienta: dopisujemy ją do historii, a nie nadpisujemy poprzedniej.

Formularz reklamy zwykle przekazuje kampanię sam. Formularz na stronie odczytuje ją z adresu, z którego klient wszedł, i wysyła razem ze zgłoszeniem. Mail jest najtrudniejszy: kampanię da się przypisać tylko wtedy, gdy adres skrzynki albo treść wiadomości wskazuje źródło.

## Co daje raport z CRM

Gdy każdy lead ma kampanię, raport powstaje z jednego miejsca. Dla każdej kampanii widać nie tylko liczbę formularzy, ale też ile leadów handlowiec uznał za szansę sprzedaży, ile z nich dostało ofertę i ile zakończyło się umową. To podstawa, żeby przesuwać budżet do kampanii, które dają sprzedaż, a nie tylko ruch. Takie zestawienie może trafiać do cotygodniowego [raportu sprzedaży z CRM](/wiedza/raport-sprzedazy-z-crm.html).

Ten sam zapis pozwala zmierzyć, ile lead z każdego źródła czeka na pierwszy kontakt. Jak to liczyć, opisujemy w tekście o [czasie reakcji na leady](/wiedza/czas-reakcji-na-leady.html).

## Co zostaje ludziom

Wlot przyjmuje zgłoszenia, sprawdza je, łączy z CRM i zapisuje kampanię. Słownik kampanii i reguły przydziału ustala zespół. Ocena, czy lead jest szansą sprzedaży, rozmowa z klientem i decyzje o budżecie reklam zostają u ludzi.

Co automatyzujemy w marketingu i RevOps, pokazujemy na stronie [marketing i RevOps](/marketing-revops.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, skąd dziś przychodzą Wasze leady i od którego źródła zacząć.
