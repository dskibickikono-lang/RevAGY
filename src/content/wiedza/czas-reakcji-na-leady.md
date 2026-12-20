---
tytul: "Czas reakcji na leady: jak go mierzyć i skracać"
tytulSeo: "Czas reakcji na leady: pomiar i skracanie"
opis: "Jak zmierzyć czas od wpływu leada do pierwszego kontaktu handlowca, jaką miarę wybrać zamiast średniej i jak automat przypomina o leadzie, który czeka."
lead: "Czas reakcji na lead to czas od chwili, gdy zapytanie wpływa do firmy, do pierwszego kontaktu handlowca z klientem. Żeby go skrócić, trzeba go najpierw mierzyć tak samo dla każdego źródła: z jednego zapisu w CRM, medianą zamiast średniej i osobno w godzinach pracy. Automat pilnuje progów i przypomina, a rozmowa zostaje u człowieka."
klaster: marketing-i-revops
usluga: /marketing-revops.html
powiazane: [lead-z-reklamy-w-crm, przydzielanie-leadow-handlowcom, lead-z-formularza-w-crm]
datePublished: "2026-12-20"
dateModified: "2026-12-20"
fraza: "czas reakcji na leady"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji jednego procesu"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Szef marketingu, dyrektor sprzedaży i osoba odpowiedzialna za RevOps, którzy nie wiedzą, ile lead czeka na pierwszy telefon."
  - etykieta: Co zmienia
    tresc: "Każdy lead ma zapisaną chwilę wpływu i pierwszego kontaktu. Widać medianę i najdłuższe przypadki, a lead, który czeka za długo, sam wywołuje przypomnienie."
  - etykieta: Ile trwa
    tresc: "Pierwsza automatyzacja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cenę wdrożenia podajemy po audycie."
pytania:
  - pytanie: "Co liczy się jako pierwszy kontakt z leadem?"
    odpowiedz: "To ustalacie raz i zapisujecie: zwykle odnotowany w CRM telefon, wysłany mail albo wiadomość do klienta. Automatyczna odpowiedź z formularza nie jest pierwszym kontaktem, bo nie odpowiada na pytanie klienta. Ważne, żeby ta sama definicja obowiązywała w każdym źródle leadów."
  - pytanie: "Czy czas reakcji liczy się także w nocy i w weekend?"
    odpowiedz: "Najlepiej mierzyć oba: czas zegarowy, który widzi klient, i czas w godzinach pracy zespołu, za który odpowiada handlowiec. Progi przypomnień ustawia się zwykle w godzinach pracy, a raport dla zarządu pokazuje oba wyniki obok siebie."
  - pytanie: "Czy do pomiaru potrzebny jest nowy system?"
    odpowiedz: "Nie. Chwilę wpływu leada i pierwszego kontaktu zapisujemy w CRM, na którym już pracujecie, a zestawienie powstaje z tych samych danych. Jeśli CRM nie zapisuje któregoś zdarzenia, dodajemy pole albo zapis w dzienniku, bez zmiany systemu."
  - pytanie: "Czy automat może sam odpowiedzieć klientowi, żeby skrócić czas reakcji?"
    odpowiedz: "Może wysłać potwierdzenie, że zapytanie dotarło i kto się odezwie. Odpowiedź na pytanie klienta i rozmowa o ofercie zostają u handlowca. Potwierdzenie nie zatrzymuje pomiaru: czas reakcji liczymy do kontaktu człowieka."
szkic: false
---

## Dlaczego czas reakcji jest wąskim gardłem

Lead, który czeka, stygnie. Klient, który wysłał zapytanie, zwykle pyta też innych dostawców, a pierwsza rozmowa często ustawia całą sprzedaż. Mimo to w wielu firmach nikt nie wie, ile lead czeka na pierwszy kontakt. Problem wychodzi dopiero wtedy, gdy klient sam przypomina o sobie albo wybiera kogoś innego.

Marketing widzi w panelu reklam kliknięcia i formularze, sprzedaż widzi w CRM rozmowy. Czas pomiędzy jednym a drugim nie należy do nikogo, więc nikt go nie mierzy. To właśnie miejsce na wspólny pomiar marketingu i sprzedaży, czyli to, czym zajmuje się RevOps.

## Co dokładnie mierzymy

Czas reakcji ma dwa końce i oba trzeba zdefiniować, zanim powstanie pierwszy raport:

| Punkt | Co go wyznacza | Na co uważać |
| --- | --- | --- |
| Wpływ leada | Chwila, gdy zapytanie trafia do firmy: wysłany formularz, mail, wiadomość z reklamy | Nie chwila przepisania do CRM, bo wtedy ukrywamy opóźnienie |
| Przypisanie | Chwila, gdy lead ma właściciela | Przydatne do znalezienia przyczyny, gdy czas jest długi |
| Pierwszy kontakt | Pierwszy telefon, mail albo wiadomość handlowca, odnotowane w CRM | Automatyczna odpowiedź z formularza się nie liczy |

Zapis musi być taki sam dla każdego źródła. Jeśli leady z reklam trafiają do CRM z opóźnieniem, a leady z formularza od razu, porównanie źródeł będzie fałszywe. Jak doprowadzić lead z reklamy do CRM bez ręcznego przepisywania, opisujemy w tekście o [leadzie z reklamy w CRM razem z kampanią](/wiedza/lead-z-reklamy-w-crm.html).

## Mediana zamiast średniej

Średni czas reakcji łatwo zafałszować. Kilka leadów, które przeleżały cały weekend, podnosi średnią tak bardzo, że wynik nie mówi nic o zwykłym dniu. Kilka leadów obsłużonych od ręki potrafi z kolei ukryć długie oczekiwanie reszty.

Dlatego w raporcie pokazujemy:

- **medianę**, czyli czas, w którym obsłużona jest połowa leadów; to opis zwykłego dnia,
- **czas dla prawie wszystkich leadów**, na przykład dla dziewięciu na dziesięć; to miara najgorszych przypadków, które klient zapamiętuje,
- **leady bez kontaktu**, liczone osobno, bo nie mają czasu reakcji i łatwo wypadają z zestawienia,
- **podział na źródła i godziny**: formularz, reklama, mail, dzień roboczy, wieczór i weekend.

Każdą z tych miar liczymy dwa razy: w czasie zegarowym, który widzi klient, i w godzinach pracy zespołu.

## Jak automat skraca czas reakcji

Pomiar sam niczego nie skraca. Skraca go to, co dzieje się z leadem, który czeka:

- lead trafia do właściciela od razu po wpływie, według spisanych reguł przydziału; jak je ustalić, opisujemy w tekście o [przydzielaniu leadów handlowcom](/wiedza/przydzielanie-leadow-handlowcom.html),
- handlowiec dostaje powiadomienie tam, gdzie pracuje, a nie tylko w CRM,
- po przekroczeniu progu przychodzi przypomnienie, a po kolejnym lead przechodzi do zastępcy albo szefa zespołu,
- klient dostaje potwierdzenie, że zapytanie dotarło i kto się odezwie.

Progi ustala zespół. Automat ich pilnuje i zapisuje w dzienniku każde przypomnienie i przekazanie, więc po kilku tygodniach widać, czy próg jest realny.

## Od czego zacząć

Zanim cokolwiek zmienimy, mierzymy punkt wyjścia z ostatnich tygodni na danych, które już są w CRM i w skrzynce:

- ile leadów wpłynęło z każdego źródła i ile z nich ma odnotowany pierwszy kontakt,
- jaka jest mediana i czas dla prawie wszystkich leadów,
- ile leadów czekało dłużej niż ustalony próg i gdzie utknęły: przed przypisaniem czy po nim,
- które źródła trafiają do CRM z opóźnieniem albo ręcznie.

Po wdrożeniu mierzymy to samo, tak samo. Dopiero wtedy wiadomo, czy zmiana coś dała.

## Co zostaje ludziom

Automat zapisuje czasy, przypomina i przekazuje leady dalej. Próg czasu reakcji, reguły przydziału i definicję pierwszego kontaktu ustala zespół. Rozmowa z klientem, ocena, czy to szansa sprzedaży, i oferta zostają u handlowca.

Co automatyzujemy w marketingu i RevOps, pokazujemy na stronie [marketing i RevOps](/marketing-revops.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy da się zmierzyć czas reakcji na Waszych danych i od którego źródła leadów zacząć.
