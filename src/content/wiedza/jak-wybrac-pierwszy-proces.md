---
# Migracja poradnika /jak-wybrac-pierwszy-proces.html (karta T-20261204-012, plan 002 sekcja 10): treść 1:1,
# datePublished = pierwszy commit strony, dateModified bez zmian. Stary adres: 301 w deploy/nginx/revagy.pl.conf.
# Każda liczba ma wiersz w tools/rejestr-twierdzen.json.
# 23.12.2026: nowy wstęp z odpowiedzią w pierwszych zdaniach (T-20261223-060).
tytul: "Jak wybrać pierwszy proces do automatyzacji"
tytulSeo: "Jak wybrać pierwszy proces do automatyzacji"
opis: "Kryteria wyboru pierwszego procesu, pomiar stanu wyjściowego przed startem i co przygotować. Umów bezpłatną konsultację jednego procesu."
lead: "Na początek wybierz proces, który powtarza się co tydzień, przebiega według stałych reguł i korzysta z danych, do których możesz dać dostęp. Jego dzisiejszy koszt musi dać się policzyć. Nie zaczynaj od procesu rzadkiego albo pełnego wyjątków, nawet jeśli najbardziej przeszkadza."
klaster: automatyzacja-procesow
usluga: /dla-firm.html
powiazane: [koszt-recznego-przepisywania-danych, przygotowanie-do-wdrozenia-automatyzacji, ile-kosztuje-audyt-automatyzacji]
datePublished: "2026-11-22"
dateModified: "2026-12-24"
fraza: "jak wybrać proces do automatyzacji"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatna konsultacja jednego procesu"
pytania:
  - pytanie: "Mam kilku kandydatów. Którego wybrać?"
    odpowiedz: "Odrzuć te, które nie spełniają kryterium dostępu do danych. Z pozostałych weź ten, który kosztuje najwięcej godzin tygodniowo i ma najmniej wyjątków. Resztę zapisz na listę na później."
  - pytanie: "Czy pomiar jest warunkiem konsultacji?"
    odpowiedz: "Nie."
  - pytanie: "Czy jeden proces to nie za mało?"
    odpowiedz: "Pierwszy krok ma pokazać wynik w liczbach na jednym procesie. Kolejne dokładamy tą samą metodą."
  - pytanie: "Pracujemy w produkcji albo w magazynie. Co wtedy?"
    odpowiedz: "Kryteria są te same. Wejściem jest płatny pilot jednej linii albo jednej zmiany z kryterium sukcesu ustalonym przed startem. Opisujemy go na stronie „Produkcja i logistyka”."
    odnosnik: { href: "/produkcja-i-logistyka.html", tekst: "Produkcja i logistyka" }
  - pytanie: "Ile kosztuje wdrożenie?"
    odpowiedz: "Konsultacja jest bezpłatna, a audyt kosztuje 1 990 zł netto i jest wliczany we wdrożenie. Pakiety są na stronie „Dla firm”."
    odnosnik: { href: "/dla-firm.html", tekst: "Dla firm" }
---

## Który proces wziąć na początek?

Weź proces, który za każdym razem przebiega tak samo, zdarza się co tydzień, ma reguły, które da się zapisać, korzysta z danych w systemach, do których możesz dać dostęp, i którego dzisiejszy koszt potrafisz policzyć. Takim procesem bywa przepisywanie tych samych danych z jednego systemu do drugiego.

Nie zaczynaj od procesu, który boli najbardziej, jeśli jest rzadki albo pełen wyjątków. Pierwszy krok ma dać wynik, który da się zmierzyć i pokazać zespołowi.

Jeśli nie wiesz jeszcze, czy proces połączyć, oddać automatowi czy zostawić ludziom, zacznij od [porównania czterech dróg](/wiedza/porownanie-rozwiazan.html).

REVAGY to firma, która łączy systemy, na których firmy B2B już pracują, i automatyzuje powtarzalne procesy bez wymiany tych systemów.

## Kryteria wyboru pierwszego procesu

| Kryterium | Pytanie kontrolne | Proces się nadaje, gdy… | Uwaga, gdy… |
| --- | --- | --- | --- |
| Powtarzalność | Czy każdy przypadek przechodzi te same kroki? | Kroki i pola są za każdym razem te same | Duża część przypadków kończy się telefonem albo wyjątkiem |
| Częstość | Ile razy w tygodniu się zdarza? | Zdarza się co tydzień, najlepiej codziennie | Zdarza się raz w miesiącu albo rzadziej |
| Opisane reguły | Czy nowa osoba zrobi to z instrukcji? | Wiadomo, skąd brać dane, gdzie je wpisać i kiedy coś jest błędem | Decyzja zależy od doświadczenia jednej osoby |
| Dostęp do danych | Gdzie są dane i kto nada dostęp? | Dane są w systemie z interfejsem API, z eksportem albo w plikach o stałym układzie | Dane są na papierze, w prywatnych skrzynkach albo w programie bez eksportu |
| Policzalny stan wyjściowy | Czy wiesz, ile to dziś kosztuje? | Da się policzyć przypadki, minuty i poprawki | Nikt nie wie, ile tego jest, i nie da się tego sprawdzić |

Jeśli proces nie spełnia jednego kryterium, zapisz którego, i weź tę informację na konsultację. Brak dostępu do danych rozstrzyga się z administratorem albo dostawcą systemu. Brak reguł to praca dla Twojego zespołu, zanim cokolwiek zautomatyzujesz.

## Jak zmierzyć stan wyjściowy przed startem

1. Przez zwykły tydzień pracy zapisuj każdy przypadek procesu w prostej tabeli: data, kto go wykonał, ile minut zajął.
2. Licz minuty od otwarcia pierwszego systemu do zapisu w ostatnim, razem z szukaniem danych i dopytywaniem.
3. Policz poprawki: ile przypadków wróciło, bo w polu był błąd, i kto ten błąd znalazł.
4. Zapisz, gdzie błąd wychodzi na jaw: przy wypłacie, przy fakturze czy u klienta.
5. Odłóż kilka typowych przypadków z zakrytymi danymi osobowymi, żeby pokazać je na konsultacji.

## Przykład: jak zamienić pomiar na liczbę

Liczby w tym przykładzie są poglądowe. Jeśli proces zajmuje 20 minut i zdarza się 30 razy w tygodniu, kosztuje 600 minut, czyli 10 godzin tygodniowo. Jeśli 3 z tych 30 przypadków wracają do poprawki, a każda poprawka zajmuje kolejne 15 minut, dochodzi 45 minut tygodniowo. Do tego dochodzi ryzyko, że błąd wyjdzie dopiero u klienta albo przy wypłacie.

Godziny tygodniowo i liczba poprawek to metryka bazowa. Po wdrożeniu zmierz je tak samo, tą samą tabelą i w porównywalnym tygodniu. Tylko wtedy porównanie jest uczciwe.

Jak przeliczyć metrykę bazową na koszt miesięczny, roczny i część etatu, pokazujemy w tekście [Ile kosztuje ręczne przepisywanie danych](/wiedza/koszt-recznego-przepisywania-danych.html).

## Czego nie brać na początek

- **Procesu, który właśnie się zmienia.** Jeśli zespół ustala nowe zasady albo wymieniasz system, poczekaj, aż sytuacja się ustabilizuje.
- **Procesu z wieloma wyjątkami.** Jeśli większość przypadków wymaga decyzji człowieka, automat przejmie niewiele, a zespół dostanie dodatkową rzecz do pilnowania.
- **Procesu, który dotyka wszystkich działów naraz.** Pierwszy krok potrzebuje jednego właściciela po Twojej stronie, który zatwierdza wyjątki.
- **Procesu rzadkiego, nawet jeśli bolesnego.** Zamknięcie roku boli raz w roku. Przepisywanie zamówień boli codziennie.
- **Procesu, którego nie da się zmierzyć.** Bez stanu wyjściowego nie obronisz decyzji o kolejnym kroku.
- **Procesu w programie bez eksportu, którego dostawca nie zgadza się na dostęp do danych.** Takiego procesu nie połączymy.

## Przykłady dobrych kandydatów

### Umowy z systemu HR do kadr i płac

Dane pracownika są wpisywane dwa razy. Pola są znane, reguły jasne, a błąd w numerze rachunku albo stawce wychodzi przy wypłacie.

### Zamówienia z e-maili i plików PDF do systemu ERP

Każde zamówienie ma te same pola: klient, pozycje, ilości, termin. Proces jest częsty i łatwo go policzyć.

### Raport tygodniowy sklejany z kilku eksportów

Co tydzień ta sama praca i ten sam układ. Po połączeniu źródeł widać też, gdzie systemy pokazują różne liczby.

Jak takie połączenia wyglądają w praktyce, pokazujemy na stronach [Systemy bez przepisywania danych](/integracja-systemow.html) i [Wdrożenia](/wdrozenia.html).

## Co przygotować na konsultację

Konsultacja trwa 25 minut i dotyczy jednego procesu. Im więcej z tej listy przyniesiesz, tym konkretniejsza będzie karta procesu.

- Nazwę procesu i osobę, która go dziś wykonuje. Najlepiej, jeśli ta osoba jest na rozmowie.
- Wynik pomiaru: przypadki w tygodniu, minuty na przypadek, liczbę poprawek.
- Listę systemów, między którymi dane są przepisywane, z kategorią (na przykład system HR, program kadrowo-płacowy, system ERP) i informacją, kto jest ich administratorem.
- Jeśli wiesz: czy systemy mają interfejs API albo eksport plików i co o dostępie mówi licencja.
- Informację, czy któryś z systemów ma zaplanowaną wymianę.
- Jeden przykładowy przypadek: dokument, z którego dane są przepisywane, i ekran, na który trafiają.

Na konsultację wystarczy przykład z zakrytymi danymi. Jak pracujemy z dostępami i danymi: [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html).

## Co dostajesz po konsultacji

Jednostronicową kartę procesu. Zostaje u Ciebie, także gdy nie zdecydujesz się na dalszą pracę. Na karcie są:

- opis procesu;
- miejsce, w którym dane są dziś przepisywane;
- metryka bazowa: ile razy w tygodniu, ile minut, ile poprawek;
- możliwa droga łączenia: interfejs API, wymiana plików albo dostęp do bazy danych za zgodą dostawcy;
- zakres pierwszego kroku.

Jeśli żadna droga łączenia nie jest możliwa, mówimy to na konsultacji.

## Co dzieje się po karcie

1. Bezpłatna konsultacja jednego procesu trwa 25 minut i kończy się kartą procesu.
2. Audyt procesu trwa 3–5 dni roboczych, kosztuje 1 990 zł netto, jest w całości wliczany we wdrożenie i daje pełny zwrot przy rezygnacji do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty.
3. Pierwsza integracja albo automatyzacja działa w 14 dni roboczych od dnia, w którym mamy dostęp do systemów.
4. Monitoring i czas reakcji po wdrożeniu zapisujemy w umowie.

Jeśli porównujesz wykonawców, przeczytaj też, [komu zlecić automatyzację procesów](/wiedza/komu-zlecic-automatyzacje-procesow.html).
