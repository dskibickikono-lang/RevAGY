---
# Migracja poradnika /porownanie-rozwiazan.html (karta T-20261204-012, plan 002 sekcja 10): treść 1:1,
# datePublished = pierwszy commit strony, dateModified bez zmian. Stare adresy /porownanie-rozwiazan.html i /porownanie.html: 301.
# Odpowiedź o automatach ekranowych: deklaracja właściciela z 01.12.2026 (D-062, decyzja 11), wcześniej w src/data/poradniki.mjs.
# Porównujemy kategorie rozwiązań, nie marki (D-033). Każda liczba ma wiersz w tools/rejestr-twierdzen.json.
# 23.12.2026: nowy wstęp z odpowiedzią w pierwszych zdaniach (T-20261223-060).
tytul: "Jak skończyć z przepisywaniem danych? Cztery drogi i ich granice"
tytulSeo: "Integracja, automat czy nowy system? Porównanie"
opis: "Cztery sposoby na przepisywanie danych między systemami: kiedy każdy ma sens, gdzie się kończy, co robi po aktualizacji. Umów bezpłatną konsultację."
lead: "Zacznij od połączenia systemów, jeśli mają interfejs API, eksport plików albo zgodę dostawcy na odczyt danych. Gdy żadnego z tych wejść nie ma, zostaje automat klikający po ekranie. Nowy system wybierz, gdy obecny blokuje firmę także w innych sprawach, a rzadkie przypadki zostaw ludziom."
klaster: integracje-i-agenci-ai
usluga: /integracja-systemow.html
powiazane: [jak-wybrac-pierwszy-proces, koszt-recznego-przepisywania-danych, ile-kosztuje-audyt-automatyzacji]
datePublished: "2026-11-22"
dateModified: "2026-12-24"
fraza: "integracja systemów czy nowy system"
intencja: porownawcza
teza:
  liczba: "25 minut"
  opis: "by sprawdzić, którą drogą połączyć proces"
pytania:
  - pytanie: "Skąd mam wiedzieć, czy mój system ma interfejs API?"
    odpowiedz: "Z dokumentacji dostawcy albo od administratora. Jeśli nie wiesz, sprawdzimy to razem na konsultacji."
  - pytanie: "Czy połączenie przetrwa, gdy kiedyś wymienimy system?"
    odpowiedz: "Nie w tej samej postaci, bo jest zbudowane dla konkretnego systemu."
  - pytanie: "Czy budujecie automaty klikające po ekranie?"
    odpowiedz: "Nie. REVAGY nie dostarcza rozwiązań typu RPA ani automatów klikających po ekranie. Łączymy systemy wyłącznie przez interfejs API, wymianę plików albo dostęp do bazy danych za zgodą dostawcy — te trzy drogi przetrwają aktualizacje wyglądu programu."
  - pytanie: "Pracujemy w produkcji i logistyce. Czy to ta sama metoda?"
    odpowiedz: "Tak. Wejściem jest płatny pilot jednej linii albo jednej zmiany. Opisujemy go na stronie „Produkcja i logistyka”."
    odnosnik: { href: "/produkcja-i-logistyka.html", tekst: "Produkcja i logistyka" }
  - pytanie: "Ile kosztuje sprawdzenie, która droga pasuje?"
    odpowiedz: "Konsultacja jednego procesu trwa 25 minut i jest bezpłatna. Audyt procesu trwa 3–5 dni roboczych, kosztuje 1 990 zł netto i jest w całości wliczany we wdrożenie, z pełnym zwrotem przy rezygnacji do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty. Pakiety opisuje strona „Dla firm”, a przykłady połączeń strona „Wdrożenia”."
    odnosnik: { href: "/dla-firm.html", tekst: "Dla firm" }
---

## Którą drogę wybrać?

Jeśli Twoje systemy mają interfejs API, eksport plików albo dostawca zgadza się na odczyt z bazy danych, zacznij od sprawdzenia połączenia systemów: nie zależy od wyglądu ekranów. Automat klikający po ekranie ma sens, gdy żadnego z tych wejść do danych nie ma. Nowy system ma sens, gdy obecny przestaje wystarczać także z innych powodów niż przepisywanie. Ludziom zostaw procesy rzadkie i takie, w których każdy przypadek wymaga oceny.

Zanim wybierzesz, policz stan wyjściowy: ile razy w tygodniu, ile minut, ile poprawek. Jak to zmierzyć: [Jak wybrać pierwszy proces do automatyzacji](/wiedza/jak-wybrac-pierwszy-proces.html).

Jeśli proces zaczyna się od wiadomości, którą trzeba najpierw zrozumieć, na przykład polecenia handlowca, sprawdź też, kiedy ma sens agent AI: [Agent AI czy integracja](/agenci-ai.html).

REVAGY to firma, która łączy systemy, na których firmy B2B już pracują, i automatyzuje powtarzalne procesy bez wymiany tych systemów.

## Droga 1. Połączenie istniejących systemów

Systemy wymieniają dane same: przez interfejs API, wymianę plików albo odczyt z bazy danych za zgodą dostawcy. Zespół zostaje przy swoich narzędziach.

- **Kiedy ma sens:** oba systemy zostają na dłużej, a przepisywane pola da się wskazać po nazwie, na przykład dane umowy albo kwotę faktury.
- **Warunek:** jedno z trzech wejść do danych: interfejs API, stały format plików albo pisemna zgoda dostawcy na dostęp do bazy przy licencji, która na to pozwala. Do tego osoba po Twojej stronie, która nada dostępy i zatwierdza wyjątki.
- **Gdzie się kończy:** na programie bez eksportu, którego dostawca nie zgadza się na dostęp do danych. Z bazy tylko czytamy, zapis idzie drogą wspieraną przez dostawcę. Pliki przenoszą dane przy kolejnym przebiegu, nie natychmiast.
- **Po zmianie w systemie dostawcy:** nowa wersja interfejsu API może wymagać dostosowania. Monitoring wykrywa zatrzymany przepływ, a czas naprawy wynika z umowy. Zmiana wyglądu ekranów nie ma wpływu.

Szczegóły trzech dróg: [Systemy bez przepisywania danych](/integracja-systemow.html). Dostępy i dziennik zapisów: [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html).

## Droga 2. Automat klikający po ekranie

Program powtarza ruchy człowieka: otwiera okno, kopiuje pole i wkleja je w drugim systemie.

- **Kiedy ma sens:** system nie ma interfejsu API ani eksportu, dostawca nie zgadza się na odczyt z bazy, a proces musi przestać zależeć od ręcznej pracy przed wymianą systemu. Zapisz datę przeglądu tego rozwiązania.
- **Warunek:** ekrany, które rzadko się zmieniają, osobne konto dla automatu, licencja, która na to pozwala, i ktoś, kto regularnie sprawdza wyniki.
- **Gdzie się kończy:** na sytuacjach, których automat nie zna: nowym oknie z komunikatem, nowym polu, wolniej ładującym się ekranie. Sensu danych nie sprawdza, chyba że ktoś dopisze mu kontrole.
- **Po zmianie w systemie dostawcy:** zmiana wyglądu może zatrzymać automat albo przesunąć dane do niewłaściwego pola. Drugi przypadek trudniej zauważyć, dlatego po aktualizacji warto sprawdzić wyniki automatu.

## Droga 3. Wymiana systemu na nowy

Jeden nowy system przejmuje zadania kilku starych, więc część danych przestaje wędrować między programami.

- **Kiedy ma sens:** obecny system blokuje firmę także poza przepisywaniem: nie obsługuje nowych wymagań, dostawca kończy jego rozwój albo zmianę i tak planujesz.
- **Warunek:** budżet i czas zespołu na wybór, przeniesienie danych, testy i szkolenie. Decyzja zarządu, bo zmienia się praca wielu osób.
- **Gdzie się kończy:** na systemach, które zostają obok, na przykład księgowości. Z nimi nowy system też trzeba połączyć, inaczej przepisywanie przenosi się na jego styk z resztą.
- **Po zmianie w systemie dostawcy:** aktualizacje są po stronie dostawcy nowego systemu. Połączenia zbudowane wokół starego trzeba zbudować od nowa.

Wymianę systemu doradzamy tylko wtedy, gdy obecny blokuje połączenie.

## Droga 4. Przepisywanie zostaje u ludzi

- **Kiedy ma sens:** proces zdarza się rzadko, każdy przypadek wymaga oceny, a reguł nie da się zapisać. Także wtedy, gdy system i tak ma zniknąć.
- **Warunek:** instrukcja, co skąd przepisać. Druga osoba sprawdza pola, które wpływają na pieniądze albo umowy: numer rachunku, stawkę, daty.
- **Gdzie się kończy:** na wzroście liczby spraw. Koszt rośnie razem z nimi, a błąd w jednym polu wychodzi później, przy wypłacie albo fakturze.
- **Po zmianie w systemie dostawcy:** człowiek sam zauważy nowe pole albo przesunięty przycisk, więc aktualizacja zwykle nie zatrzymuje pracy.

## Cztery drogi obok siebie

<table>
<thead>
<tr><td></td><th scope="col">Połączenie systemów</th><th scope="col">Automat klikający po ekranie</th><th scope="col">Nowy system</th><th scope="col">Przepisywanie przez ludzi</th></tr>
</thead>
<tbody>
<tr><th scope="row">Kiedy ma sens</th><td>Systemy zostają na dłużej</td><td>Brak innego wejścia do danych</td><td>Obecny system blokuje firmę także poza przepisywaniem</td><td>Rzadki proces, każdy przypadek wymaga oceny</td></tr>
<tr><th scope="row">Warunek</th><td>API, stały format plików albo zgoda dostawcy na odczyt bazy</td><td>Stabilne ekrany, licencja, która pozwala na automat</td><td>Budżet, przeniesienie danych, decyzja zarządu</td><td>Instrukcja i druga osoba do sprawdzenia</td></tr>
<tr><th scope="row">Kontrola danych</th><td>Kontrola pól przed zapisem i dziennik zapisów</td><td>Tylko kontrole, które ktoś dopisze</td><td>Kontrole w nowym systemie; styk z resztą bez zmian</td><td>Uwaga osoby, która wpisuje</td></tr>
<tr><th scope="row">Po aktualizacji u dostawcy</th><td>Monitoring wykrywa zatrzymany przepływ</td><td>Automat może stanąć albo wpisać dane w złe pole</td><td>Stare połączenia do zbudowania od nowa</td><td>Praca idzie dalej</td></tr>
<tr><th scope="row">Praca zespołu</th><td>Bez zmian narzędzi</td><td>Bez zmian narzędzi</td><td>Nowe narzędzie i szkolenie</td><td>Bez zmian</td></tr>
</tbody>
</table>

## Kiedy REVAGY nie jest właściwym wyborem

W tych przypadkach odradzamy współpracę.

- **Planujesz wymianę systemu, którego dotyczy przepisywanie.** Połączenie zniknie razem z nim. Wróć do nas, gdy nowy system trzeba będzie połączyć z resztą.
- **Proces zdarza się rzadko albo każdy przypadek wymaga decyzji człowieka.** Jeśli suma minut w tygodniu jest mała, połączenie się nie zwróci.
- **Program nie ma interfejsu API ani eksportu, a dostawca nie zgadza się na dostęp do danych.** Wtedy żadna z naszych trzech dróg łączenia nie działa.
- **Reguł procesu nikt nie potrafi opisać albo zmieniają się z tygodnia na tydzień.** Automat utrwali bałagan. Najpierw ustalcie reguły w zespole.

## Jak wybrać drogę dla swojego procesu

1. Policz stan wyjściowy: ile razy w tygodniu, ile minut, ile poprawek.
2. Sprawdź w dokumentacji i licencji, czy systemy mają interfejs API albo eksport i czy dostawca pozwala korzystać z danych.
3. Sprawdź, czy któryś z tych systemów ma zaplanowaną wymianę.
4. Wybierz drogę z tabeli albo zostaw proces ludziom i zapisz, kiedy wrócisz do tej decyzji.

Gdy wiesz już, którą drogą iść, sprawdź, [komu zlecić automatyzację procesów](/wiedza/komu-zlecic-automatyzacje-procesow.html).
