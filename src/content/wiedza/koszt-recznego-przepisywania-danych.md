---
# Migracja poradnika /koszt-recznego-przepisywania-danych.html (karta T-20261204-012, plan 002 sekcja 10): treść 1:1,
# datePublished = pierwszy commit strony, dateModified bez zmian. Stary adres: 301 w deploy/nginx/revagy.pl.conf.
# Wzór i wartości domyślne z kalkulatora strony głównej (stawka D-024); przykład liczbowy poglądowy i tak opisany;
# przykład z wdrożenia: HR KADRA Sp. z o.o. (D-054, T-036). Każda liczba ma wiersz w tools/rejestr-twierdzen.json.
# 23.12.2026: nowy wstęp z odpowiedzią w pierwszych zdaniach (T-20261223-060).
tytul: "Ile kosztuje ręczne przepisywanie danych i jak to policzyć"
tytulSeo: "Ile kosztuje ręczne przepisywanie danych?"
opis: "Policz, ile kosztuje ręczne przepisywanie danych: osoby × godziny × 4,33 tygodnia × udział pracy do automatyzacji. Wzór, przykład i jak zmierzyć dane."
lead: "Koszt ręcznego przepisywania to godziny, które zespół spędza na nim w miesiącu, pomnożone przez koszt godziny pracy. Do tego dolicz czas poprawek. Automatyzacja odzyska tylko część tej kwoty, bo wyjątki i decyzje zostają u ludzi."
klaster: integracje-i-agenci-ai
usluga: /integracja-systemow.html
powiazane: [jak-wybrac-pierwszy-proces, porownanie-rozwiazan, ile-kosztuje-audyt-automatyzacji]
wdrozenie: umowy-bez-przepisywania
datePublished: "2026-12-01"
dateModified: "2026-12-23"
fraza: "koszt ręcznego przepisywania danych"
intencja: informacyjna
teza:
  liczba: "65 zł"
  opis: "domyślny koszt godziny pracy"
pytania:
  - pytanie: "Czy liczyć koszt pracodawcy, czy samo wynagrodzenie?"
    odpowiedz: "Koszt pracodawcy: wynagrodzenie brutto razem ze składkami, które płaci firma. Tyle naprawdę kosztuje godzina pracy. Jeśli nie znasz tej liczby, zacznij od wartości domyślnej kalkulatora na stronie głównej: 65 zł za godzinę."
  - pytanie: "Co, jeśli pracownik i tak jest na etacie?"
    odpowiedz: "Etat nie znika, znika praca, którą dziś wykonuje przy przepisywaniu. Odzyskane godziny przechodzą do zadań, których automat nie zrobi: rozmów z klientami, wyjątków i kontroli. Dlatego wynik warto pokazać także jako część etatu, a nie tylko w złotych."
  - pytanie: "Czy automatyzacja usuwa całą pracę?"
    odpowiedz: "Nie. Wyjątki, decyzje i sprawdzenie wyników zostają u ludzi. Dlatego we wzorze jest udział pracy, który naprawdę da się zautomatyzować, a kalkulator na stronie głównej daje do wyboru 40%, 60% albo 80%."
  - pytanie: "Ile trwa pomiar?"
    odpowiedz: "Zwykły tydzień pracy. Przez ten tydzień zapisujesz każdy przypadek: datę, kto go wykonał, ile minut zajął i czy wrócił do poprawki. Pomiar nie jest warunkiem konsultacji, ale z nim karta procesu jest konkretniejsza."
    odnosnik: { href: "/wiedza/jak-wybrac-pierwszy-proces.html", tekst: "Jak wybrać pierwszy proces do automatyzacji" }
---

## Wzór w jednym zdaniu

Godziny miesięcznie to liczba osób × godziny tygodniowo na osobę × 4,33 tygodnia. Część, którą odzyskasz, to te godziny × udział pracy, który naprawdę da się zautomatyzować. Wartość to odzyskane godziny × koszt godziny pracy.

Tym samym wzorem liczy [kalkulator zwrotu na stronie głównej](/#kalkulator): osoby × godziny × 4,33 tygodnia × udział automatyzacji. Etat liczy jako 160 h miesięcznie, a koszt godziny przyjmuje domyślnie 65 zł.

REVAGY to firma, która łączy systemy, na których firmy B2B już pracują, i automatyzuje powtarzalne procesy bez wymiany tych systemów.

## Krok 1: zmierz tydzień pracy

Wzór jest tak dobry, jak liczby, które do niego wpiszesz. Zamiast szacować z pamięci, przez zwykły tydzień pracy zapisuj każdy przypadek przepisywania.

1. Zapisuj każdy przypadek w prostej tabeli: data, kto go wykonał, ile minut zajął.
2. Licz minuty od otwarcia pierwszego systemu do zapisu w ostatnim, razem z szukaniem danych i dopytywaniem.
3. Zaznacz przypadki, które wróciły do poprawki, i to, kto znalazł błąd.
4. Zapisz, gdzie błąd wychodzi na jaw: przy wypłacie, przy fakturze czy u klienta.

Więcej o pomiarze stanu wyjściowego i o tym, który proces wziąć na początek: [Jak wybrać pierwszy proces do automatyzacji](/wiedza/jak-wybrac-pierwszy-proces.html).

## Krok 2: przelicz tydzień na miesiąc i na koszt

Z tabeli weź liczbę osób, które przepisują dane, i średnią liczbę godzin tygodniowo na osobę. Pomnóż je przez siebie i przez liczbę tygodni w miesiącu.

### Dlaczego 4,33 tygodnia

Rok ma 52 tygodnie, a 52 tygodnie podzielone na 12 miesięcy daje ok. 4,33 tygodnia w miesiącu. Dzięki temu dostajesz przeciętny miesiąc, bez zgadywania, czy dany miesiąc miał cztery, czy pięć tygodni.

### Jaki koszt godziny przyjąć

Weź koszt pracodawcy: wynagrodzenie brutto razem ze składkami po stronie firmy, podzielone przez liczbę godzin pracy w miesiącu. Księgowość poda Ci tę liczbę dla stanowiska. Bez niej zacznij od wartości domyślnej kalkulatora, 65 zł za godzinę.

### Dlaczego etat to 160 h

Etat to w przybliżeniu 160 h pracy w miesiącu: 40 godzin tygodniowo przez cztery tygodnie. Gdy podzielisz odzyskane godziny przez 160, zobaczysz, jaką część etatu przestaje zajmować przepisywanie.

## Krok 3: dolicz poprawki

Przepisywanie to nie tylko czas wpisywania. Policz przypadki, które wróciły do poprawki, i czas jednej poprawki, a potem dodaj go do godzin z kroku 2.

Liczby w tym przykładzie są poglądowe. Jeśli proces zdarza się 30 razy w tygodniu, a 3 z tych 30 przypadków wracają do poprawki i każda poprawka zajmuje kolejne 15 minut, dochodzi 45 minut tygodniowo. Do tego dochodzi ryzyko błędu, który wychodzi u klienta albo przy wypłacie. Jego kosztu nie policzysz wzorem, ale zapisz, ile razy się zdarzył.

## Krok 4: oceń, jaka część pracy naprawdę zniknie

Automatyzacja nie usuwa całej pracy. Wyjątki, decyzje i sprawdzenie wyników zostają u ludzi. Dlatego kalkulator pyta, jaką część pracy automatyzujesz: 40%, 60% albo 80%.

Przyjmij niższy udział, jeśli proces ma dużo wyjątków albo dane wejściowe bywają niepełne. Wyższy ma sens wtedy, gdy przypadki przechodzą te same kroki, a pola są za każdym razem te same.

## Przykład liczbowy (poglądowy)

Liczby w tym przykładzie są poglądowe. To wartości domyślne kalkulatora na stronie głównej: 8 osób, po 6 h tygodniowo, udział automatyzacji 60%, koszt godziny 65 zł.

| Co liczysz | Rachunek | Wynik |
| --- | --- | --- |
| Godziny miesięcznie dziś | 8 osób × 6 h × 4,33 tygodnia | 207,8 h, czyli ok. 208 h |
| Godziny odzyskane | 207,8 h × 60% | 124,7 h, czyli ok. 125 h |
| Wartość roczna | 124,7 h × 12 miesięcy × 65 zł | 97 266 zł, czyli ok. 97 000 zł |
| Część etatu | 124,7 h ÷ 160 h | 0,78, czyli ok. 0,8 etatu |

Wynik to szacunek. Dokładne liczby dla Twojego procesu ustalamy w audycie, z pomiarem przed i po wdrożeniu.

## Przykład z wdrożenia: korekty przed i po

W agencji pracy HR KADRA Sp. z o.o. dane z podpisanych umów były przepisywane do systemu HR i do programu kadrowo-płacowego. Po połączeniu tych systemów spadła liczba umów, które wymagały korekty.

- Umowy z korektą: 256 z 1 280 (20%) w 4 tygodniach przed wdrożeniem i 28 z 1 360 (ok. 2%) w 4 tygodniach po wdrożeniu.
- Jak mierzone: porównanie 4 pełnych tygodni przed wdrożeniem i 4 po, z wyłączeniem tygodnia przejściowego. Korekty weryfikował analityk operacyjny.

Poprawki to część kosztu, którą łatwo pominąć w rachunku. Pełny opis tego wdrożenia jest na stronie [Systemy bez przepisywania danych](/integracja-systemow.html).

## Kiedy wynik mówi „nie automatyzuj”

- **Proces zajmuje mało czasu i zdarza się rzadko.** Koszt wdrożenia i opieki może się nie zwrócić.
- **Większość przypadków to wyjątki.** Automat przejmie niewiele, a zespół dostanie dodatkową rzecz do pilnowania.
- **Proces właśnie się zmienia albo wymieniasz system.** Poczekaj, aż sytuacja się ustabilizuje, i zmierz proces jeszcze raz.
- **Reguł procesu nikt nie potrafi opisać.** Najpierw trzeba je ustalić w zespole.
- **Program nie ma interfejsu API ani eksportu, a dostawca nie zgadza się na dostęp do danych.** Takiego połączenia nie da się zrobić.

Czasem lepszą drogą jest zostawienie pracy ludziom albo zmiana systemu. Wszystkie cztery drogi opisujemy w tekście [Porównanie rozwiązań](/wiedza/porownanie-rozwiazan.html).

## Co zrobić z wynikiem

Wynik rachunku przynieś na bezpłatną konsultację jednego procesu. Trwa 25 minut i kończy się jednostronicową kartą procesu, która zostaje u Ciebie.

Jeśli liczby się bronią, kolejnym krokiem jest audyt procesu. Co w nim dostajesz i ile kosztuje, opisujemy w tekście [Ile kosztuje audyt automatyzacji](/wiedza/ile-kosztuje-audyt-automatyzacji.html). Jak wygląda samo połączenie systemów, pokazujemy na stronie [Integracja systemów](/integracja-systemow.html).
