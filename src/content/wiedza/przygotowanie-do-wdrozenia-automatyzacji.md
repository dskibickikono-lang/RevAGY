---
tytul: "Co przygotować przed wdrożeniem automatyzacji"
tytulSeo: "Co przygotować przed wdrożeniem automatyzacji"
opis: "Dostępy do systemów, osoba po Twojej stronie, przykładowe dane i miara sukcesu: co przygotować, żeby wdrożenie automatyzacji ruszyło od razu po audycie."
lead: "Wdrożenie automatyzacji rusza od razu, gdy po stronie firmy są gotowe cztery rzeczy: dostępy techniczne do systemów, osoba, która zna proces i podejmuje decyzje, przykładowe dane z wyjątkami oraz miara, po której ocenisz wynik. Termin pierwszej automatyzacji liczymy od dnia, w którym mamy dostęp do systemów, więc to on najczęściej decyduje o tempie."
klaster: automatyzacja-procesow
usluga: /dla-firm.html
powiazane: [jak-wybrac-pierwszy-proces, ile-kosztuje-audyt-automatyzacji, raport-zarzadczy-bez-recznego-skladania]
datePublished: "2026-12-11"
dateModified: "2026-12-11"
fraza: "przygotowanie do wdrożenia automatyzacji"
intencja: transakcyjna
teza:
  liczba: "14 dni"
  opis: "roboczych od dostępu do systemów"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dla właściciela procesu, kierownika IT i zarządu w firmie, która zdecydowała o automatyzacji i chce, żeby wdrożenie nie stało w miejscu."
  - etykieta: Najważniejsze
    tresc: "Dostępy techniczne do systemów. Termin pierwszej automatyzacji liczymy od dnia, w którym je mamy."
  - etykieta: Ile trwa
    tresc: "Pierwsza integracja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cena wdrożenia jest stała i znasz ją po audycie."
pytania:
  - pytanie: "Dlaczego termin liczycie od dostępu do systemów, a nie od podpisania umowy?"
    odpowiedz: "Bo bez dostępu nie da się zbudować ani przetestować połączenia. Zamówienie konta technicznego u dostawcy systemu albo zgoda działu IT potrafi trwać dłużej niż samo wdrożenie. Liczymy termin od dnia, w którym dostęp działa, żeby był uczciwy dla obu stron."
  - pytanie: "Czy musimy oddelegować kogoś na pełen etat?"
    odpowiedz: "Nie. Potrzebna jest jedna osoba, która zna proces i może podejmować decyzje o wyjątkach. Najwięcej jej czasu zajmuje audyt i odbiór, w trakcie budowy wystarczają krótkie odpowiedzi na pytania."
  - pytanie: "Czy możemy testować na prawdziwych danych?"
    odpowiedz: "Tak, jeśli tak ustalimy w umowie powierzenia. Często wystarcza próbka danych z ostatnich tygodni, z typowymi przypadkami i wyjątkami. Zasady dla danych testowych i ich usunięcia zapisujemy przed startem."
    odnosnik: { href: "/dane-i-bezpieczenstwo.html", tekst: "Zobacz, gdzie są dane po wdrożeniu" }
szkic: false
---

## Dlaczego wdrożenia stoją

Wdrożenie automatyzacji rzadko stoi przez technologię. Najczęściej czeka na coś po stronie firmy: konto techniczne u dostawcy systemu, zgodę działu IT, odpowiedź osoby, która zna wyjątki, albo próbkę danych. Każdy taki dzień przesuwa start.

Dlatego termin pierwszej automatyzacji, 14 dni roboczych, liczymy od dnia, w którym mamy dostęp do Twoich systemów. Im szybciej przygotujesz rzeczy z tej listy, tym szybciej zobaczysz działający przepływ.

## Cztery rzeczy do przygotowania

| Co | Po co | Kto zwykle to załatwia |
| --- | --- | --- |
| Dostępy techniczne | Bez nich nie zbudujemy ani nie przetestujemy połączenia | Kierownik IT albo administrator systemu, czasem dostawca systemu |
| Osoba po Twojej stronie | Zna proces, rozstrzyga wyjątki, odbiera wynik | Właściciel procesu, na przykład kierownik kadr albo główna księgowa |
| Przykładowe dane | Typowe przypadki i wyjątki z ostatnich tygodni do testów | Osoba po Twojej stronie z działem IT |
| Miara sukcesu | Wartość bazowa, z którą porównasz wynik po wdrożeniu | Właściciel procesu z zarządem |

## Dostępy techniczne

Każde połączenie potrzebuje dostępu do systemów, które łączy. Najlepiej konta technicznego, a nie konta pracownika: z minimalnym zakresem uprawnień, opisanym celem i możliwością wyłączenia w każdej chwili.

- Sprawdź, czy systemy mają interfejs API, eksport i import plików, czy trzeba prosić dostawcę o dostęp do bazy danych. Drogi połączenia opisujemy na stronie [integracja systemów](/integracja-systemow.html).
- Zamów u dostawcy dostęp do API, jeśli jest płatnym dodatkiem albo wymaga zgłoszenia.
- Ustal z działem IT, skąd połączenie będzie działać i jak będzie zabezpieczone.

To zwykle najdłuższy punkt listy, więc warto zacząć go jeszcze w trakcie audytu.

## Osoba po Twojej stronie

Automatyzacja przenosi reguły, które dziś są w głowach ludzi. Potrzebujemy jednej osoby, która je zna i może rozstrzygnąć, co zrobić z wyjątkiem: brakującym polem, nietypowym klientem, korektą. To nie musi być osoba techniczna, ważniejsze jest to, że zna proces i ma prawo decydować.

Ta sama osoba odbiera wdrożenie: sprawdza na prawdziwych przypadkach, czy przepływ działa tak, jak ustaliliśmy.

## Przykładowe dane

Do testów potrzebna jest próbka z ostatnich tygodni: typowe przypadki i wszystkie wyjątki, jakie uda się zebrać. Lepiej dziesięć nietypowych przypadków niż sto podobnych. Zasady dla danych testowych, w tym to, kiedy je usuwamy, zapisujemy w umowie powierzenia przed startem.

## Miara sukcesu

Zanim cokolwiek zmienimy, mierzymy stan wyjściowy: ile czasu zajmuje proces, ile jest korekt, ile spraw czeka. Jak to policzyć, opisujemy w tekście [Jak wybrać pierwszy proces do automatyzacji](/wiedza/jak-wybrac-pierwszy-proces.html). Po wdrożeniu mierzymy to samo, tak samo, i porównujemy.

## Lista kontrolna przed startem

- Wiesz, które systemy łączymy i jaką drogą.
- Zamówione są dostępy techniczne, a dział IT wie, czego dotyczą.
- Jest wskazana osoba po Twojej stronie, która rozstrzyga wyjątki i odbiera wdrożenie.
- Masz próbkę danych z typowymi przypadkami i wyjątkami.
- Umowa powierzenia jest podpisana.
- Zapisana jest wartość bazowa procesu.

Jak wyglądają kolejne kroki, od konsultacji po opiekę, opisujemy na stronie [pakiety dla firm](/dla-firm.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) ustalimy, co z tej listy jest potrzebne w Twoim przypadku.
