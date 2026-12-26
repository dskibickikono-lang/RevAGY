---
tytul: "Oferta z danych CRM bez kopiowania: cennik, rabaty i akceptacja"
tytulSeo: "Oferta z danych CRM bez kopiowania"
opis: "Jak oferta handlowa powstaje z danych klienta w CRM i firmowego cennika bez kopiowania do szablonu: wyliczenie ceny, progi rabatów, akceptacja i wersje."
lead: "Oferta powstaje bez kopiowania, gdy dane klienta pochodzą z CRM, ceny z zatwierdzonego cennika, a dokument z firmowego szablonu. Automat liczy cenę, pilnuje progów rabatowych i zapisuje wersję oferty w CRM. Rabat ponad próg zatwierdza kierownik, a ofertę klientowi wysyła handlowiec."
klaster: sprzedaz
usluga: /sprzedaz.html
powiazane: [lead-z-formularza-w-crm, crm-i-program-ksiegowy, raport-sprzedazy-z-crm]
wdrozenie: oferta-z-kalkulatora-i-komunikatora
datePublished: "2026-12-11"
dateModified: "2026-12-11"
fraza: "automatyzacja przygotowania ofert"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatna konsultacja jednego procesu"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dyrektor sprzedaży i handlowcy w firmie, w której ofertę składa się ręcznie z CRM, arkusza z cennikiem i starego pliku oferty."
  - etykieta: Co zmienia
    tresc: "Dane klienta, ceny i rabaty trafiają do oferty bez kopiowania. Każda wersja jest zapisana w CRM, a rabat ponad próg czeka na akceptację."
  - etykieta: Ile trwa
    tresc: "Pierwsza integracja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cena wdrożenia jest stała i znasz ją po audycie."
pytania:
  - pytanie: "Czy automat sam wysyła ofertę klientowi?"
    odpowiedz: "Nie, jeśli tak ustalimy, a od tego zaczynamy. Gotowy dokument wraca do handlowca, który go sprawdza i wysyła. Wysyłkę bez udziału człowieka można dodać później, dla ofert w ustalonych granicach, jeśli Twój zespół tego chce."
  - pytanie: "Skąd automat bierze ceny i rabaty?"
    odpowiedz: "Z cennika i progów, które zatwierdza Twoja firma. Automat nie wymyśla ceny: liczy ją według tych samych zasad, według których dziś liczy handlowiec w arkuszu. Zmiana cennika to zmiana danych, nie poprawianie kolejnych plików ofert."
  - pytanie: "Czy do przygotowania oferty potrzebny jest agent AI?"
    odpowiedz: "Nie zawsze. Gdy handlowiec wybiera klienta i pozycje w CRM, wystarczy integracja oparta na regułach. Agent AI ma sens, gdy handlowiec zleca ofertę krótką wiadomością, a agent dopytuje o brakujące parametry. Wyliczenie ceny i tak robi kod kalkulatora, nie model."
    odnosnik: { href: "/agenci-ai.html", tekst: "Zobacz, jak działa agent przygotowujący oferty" }
szkic: false
---

## Jak dziś powstaje oferta

W wielu firmach oferta to składanka z trzech miejsc. Dane klienta są w systemie CRM, ceny w arkuszu, a wzór dokumentu w ostatniej ofercie, którą handlowiec otwiera i nadpisuje. Każda oferta jest więc trochę ręcznym rzemiosłem.

Skutki widać w sprzedaży i w finansach:

- w ofercie zostaje nazwa albo adres poprzedniego klienta, bo plik był kopiowany,
- handlowiec liczy cenę ze starej wersji cennika, którą ma u siebie na dysku,
- rabat przekracza ustalony próg, a kierownik dowiaduje się o tym po podpisaniu umowy,
- w CRM nie ma informacji, jaka wersja oferty poszła do klienta i kiedy,
- przygotowanie prostej oferty zajmuje tyle czasu, że klient czeka do następnego dnia.

## Oferta z danych zamiast z kopii pliku

W uporządkowanym procesie każdy element oferty ma jedno źródło. Dane klienta pochodzą z CRM, ceny z zatwierdzonego cennika, a układ dokumentu z firmowego szablonu. Handlowiec wybiera klienta i pozycje, resztę składa automat.

| Krok | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Dane klienta | Pobiera z CRM nazwę, adres, NIP i osobę kontaktową, a puste pola wskazuje do uzupełnienia | Uzupełnienie braków w CRM |
| Pozycje i ceny | Liczy cenę według zatwierdzonego cennika i warunków klienta | Wybór pozycji i parametrów |
| Rabat | Sprawdza, czy rabat mieści się w progu handlowca | Akceptacja rabatu ponad próg przez kierownika |
| Dokument | Tworzy plik oferty z firmowego szablonu | Sprawdzenie oferty przed wysyłką |
| Zapis w CRM | Zapisuje wersję oferty, kwotę i plik w karcie klienta oraz zakłada zadanie na kontakt po ofercie | Wysłanie oferty i rozmowa z klientem |

Każda wersja oferty ma wpis: kto ją przygotował, na podstawie jakich danych i jakiego cennika. Gdy klient wraca po tygodniu z pytaniem o cenę, handlowiec widzi w CRM dokładnie to, co dostał klient.

## Progi rabatów i akceptacja

Akceptacja rabatu to miejsce, w którym automatyzacja oszczędza najwięcej nerwów. Zamiast maila „czy mogę dać więcej” i czekania na odpowiedź, zasady są zapisane wprost:

- handlowiec daje rabat do swojego progu bez pytania,
- rabat ponad próg trafia do kierownika z wyliczeniem marży i historią klienta,
- po akceptacji oferta wraca do handlowca gotowa do wysłania, bez ponownego liczenia,
- wszystkie wyjątki są zapisane, więc po kwartale widać, gdzie progi są za ciasne, a gdzie za luźne.

Progi i marże ustala Twoja firma. Automat ich pilnuje, ale ich nie wymyśla.

## Kiedy integracja, a kiedy agent AI

Większość firm zaczyna od integracji opartej na regułach: handlowiec wybiera klienta i pozycje w CRM albo w prostym formularzu, a dokument składa się sam. To wystarcza, gdy oferty są podobne i parametrów jest kilka.

Agent AI ma sens, gdy handlowiec chce zlecić ofertę krótką wiadomością w komunikatorze zespołu, na przykład podając numer NIP firmy, a agent pobiera dane z CRM i dopytuje o brakujące parametry. Tak działa jedno z naszych wdrożeń, opisane na stronie [agenci AI w sprzedaży](/agenci-ai.html). Nawet wtedy cenę liczy kod kalkulatora na firmowym cenniku, a ofertę klientowi wysyła handlowiec.

## Co przygotować przed konsultacją

- Zbierz kilka ostatnich ofert: proste, typowe i jedną nietypową.
- Sprawdź, gdzie jest aktualny cennik i kto go zmienia.
- Zapisz obecne progi rabatowe i to, kto zatwierdza wyjątki.
- Policz, ile ofert tygodniowo przygotowuje zespół i ile czasu zajmuje jedna typowa oferta.

To będzie wartość bazowa. Po wdrożeniu mierzymy to samo, tak samo.

## Gdzie zostaje człowiek

Automat składa ofertę z danych, liczy cenę według zatwierdzonych zasad i pilnuje progów. Wybór oferty dla klienta, rabat ponad próg, negocjacje i wysłanie oferty zostają u ludzi. Oferta z brakującymi danymi nie powstaje na domysłach, tylko wraca do handlowca z listą braków.

Zakres pracy w sprzedaży opisujemy na stronie [automatyzacja sprzedaży](/sprzedaz.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy w Twoim zespole warto zacząć od ofert, czy od obsługi zapytań.
