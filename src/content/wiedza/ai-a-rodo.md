---
tytul: "AI w firmie a RODO: jakie dane wolno przekazać modelowi"
tytulSeo: "AI a RODO: jakie dane wolno przekazać modelowi"
opis: "Jakie dane osobowe możesz przekazać modelowi AI, kiedy potrzebna jest umowa powierzenia i ocena skutków. Pytania i lista kontrolna przed wdrożeniem."
lead: "Modelowi AI przekazujesz tylko te dane osobowe, których wymaga konkretne zadanie, na podstawie prawnej, którą już masz, i dostawcy związanemu umową powierzenia. Zanim cokolwiek wyślesz, ustal cel, zakres pól i miejsce przetwarzania. Pozostałe dane zostają w Twoim systemie."
klaster: dane-i-bezpieczenstwo
usluga: /dane-i-bezpieczenstwo.html
powiazane: [jak-ai-laczy-sie-z-systemami, porownanie-rozwiazan, umowa-powierzenia-z-wykonawca-automatyzacji]
datePublished: "2026-12-05"
dateModified: "2026-12-05"
fraza: "AI a RODO w firmie"
intencja: informacyjna
teza:
  liczba: "art. 28"
  opis: "umowa powierzenia z dostawcą modelu AI"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dla firm, które chcą użyć modelu AI na danych klientów, pracowników albo kontrahentów i muszą to obronić przed inspektorem ochrony danych."
  - etykieta: Zasada
    tresc: "Do modelu trafia tylko to, czego wymaga zadanie. Pola, których zadanie nie potrzebuje, zostają w Twoim systemie."
  - etykieta: Dokumenty
    tresc: "Umowa powierzenia z dostawcą, wpis w rejestrze czynności przetwarzania, a przy wysokim ryzyku ocena skutków dla ochrony danych."
  - etykieta: Zastrzeżenie
    tresc: "To nie jest porada prawna. Podstawę przetwarzania i ocenę ryzyka ustala Twoja firma z inspektorem ochrony danych albo prawnikiem."
pytania:
  - pytanie: "Czy pracownik może wkleić dane klienta do publicznego czatu AI?"
    odpowiedz: "Zalecamy tego nie robić, dopóki firma nie ma z dostawcą umowy powierzenia i nie zna jego warunków dotyczących przechowywania danych i trenowania modeli. Przy prywatnym koncie pracownika firma takiej umowy nie ma. Najprościej opisać to w wewnętrznej zasadzie korzystania z AI i dać zespołowi narzędzie objęte umową."
  - pytanie: "Czy dane spseudonimizowane są poza RODO?"
    odpowiedz: "Nie. Według motywów RODO dane spseudonimizowane, które przy użyciu dodatkowych informacji, na przykład tabeli z identyfikatorami, można przypisać osobie, należy uznać za dane osobowe. Pseudonimizacja zmniejsza ryzyko, ale nie zwalnia z obowiązków. RODO nie dotyczy dopiero informacji anonimowych."
  - pytanie: "Czy każde użycie AI wymaga oceny skutków dla ochrony danych?"
    odpowiedz: "Nie każde. RODO wymaga jej przed rozpoczęciem przetwarzania, gdy z dużym prawdopodobieństwem może ono powodować wysokie ryzyko naruszenia praw lub wolności osób, a przepis wymienia wprost użycie nowych technologii jako okoliczność, na którą trzeba zwrócić uwagę. Decyzję podejmuje administrator, z inspektorem ochrony danych, jeśli go wyznaczył. Warto zapisać jej uzasadnienie."
  - pytanie: "Czy REVAGY podpisuje umowę powierzenia?"
    odpowiedz: "Tak. Podpisujemy ją przed startem prac i wskazujemy w niej miejsce przetwarzania danych. Szczegóły są na stronie Dane i bezpieczeństwo."
temaPrawny: true
zrodla:
  - nazwa: "RODO, tekst rozporządzenia w języku polskim (EUR-Lex)"
    adres: "https://eur-lex.europa.eu/legal-content/PL/TXT/?uri=CELEX:32016R0679"
    stan: "2026-12-05"
  - nazwa: "UODO: Zanim wdrożysz narzędzie AI, sprawdź czy jest ono zgodne z zasadami RODO"
    adres: "https://uodo.gov.pl/pl/138/4533"
    stan: "2026-12-05"
  - nazwa: "Europejska Rada Ochrony Danych: opinia o ochronie danych w kontekście modeli AI"
    adres: "https://www.edpb.europa.eu/our-work-tools/our-documents/opinion-board-art-64/opinion-282024-certain-data-protection-aspects_en"
    stan: "2026-12-05"
  - nazwa: "EUR-Lex: przebieg procedury wniosku Komisji o zmianę RODO (pakiet cyfrowy)"
    adres: "https://eur-lex.europa.eu/procedure/EN/2025_360"
    stan: "2026-12-05"
szkic: false
---

## Najpierw sprawdź, czy to w ogóle dane osobowe

RODO dotyczy informacji o osobie, którą da się zidentyfikować. W firmie to częściej, niż się wydaje: imię i nazwisko handlowca klienta, jego służbowy adres e-mail i telefon, nagranie rozmowy, numer zamówienia przypisany do konkretnej osoby, godziny pracy pracownika.

Danymi osobowymi zwykle nie są dane samej firmy: kwota faktury między spółkami, indeks towaru, termin dostawy. Inaczej bywa przy jednoosobowej działalności, bo nazwa firmy zawiera imię i nazwisko przedsiębiorcy, więc dane firmy mogą być jednocześnie danymi osoby.

Jeszcze jedna pułapka: dane spseudonimizowane, czyli takie, w których nazwisko zastąpiono identyfikatorem, nadal są danymi osobowymi, jeśli przy użyciu dodatkowych informacji da się je przypisać osobie. RODO nie dotyczy dopiero informacji anonimowych.

## Pięć pytań, zanim wyślesz dane do modelu

1. **Po co?** Cel ma być konkretny: „przypisz zapytanie do właściwego działu”, a nie „niech AI pomoże w obsłudze klienta”. Od celu zależy cała reszta.
2. **Na jakiej podstawie?** Zwykle ta sama, na której już przetwarzasz te dane: umowa z klientem, obowiązek z prawa pracy albo prawnie uzasadniony interes. Sprawdź, czy nowy sposób przetwarzania mieści się w celu, o którym poinformowałeś osoby. Przy prawnie uzasadnionym interesie Europejska Rada Ochrony Danych przypomina o teście w trzech krokach: jaki to interes, czy przetwarzanie jest do niego niezbędne i czy nie przeważają prawa osób, których dane dotyczą.
3. **Które pola?** Zasada minimalizacji danych oznacza, że model dostaje tylko pola potrzebne do zadania. Do przypisania zapytania do działu wystarczy treść wiadomości; numer telefonu i adres nadawcy nie są potrzebne.
4. **Kto przetwarza i gdzie?** Dostawca, u którego działa model, zwykle przetwarza dane w Twoim imieniu jako podmiot przetwarzający. Wtedy przetwarzanie odbywa się na podstawie umowy powierzenia (art. 28 RODO), która określa między innymi cel, rodzaj danych i to, że dostawca działa wyłącznie na Twoje udokumentowane polecenie. Sprawdź miejsce przetwarzania, okres przechowywania i to, czy dostawca może używać danych do trenowania modeli. Jeśli dane trafiają do państwa spoza Europejskiego Obszaru Gospodarczego, obowiązują dodatkowe zasady przekazywania danych z rozdziału V RODO.
5. **Jakie jest ryzyko?** Gdy przetwarzanie, w szczególności z użyciem nowych technologii, z dużym prawdopodobieństwem może powodować wysokie ryzyko dla praw lub wolności osób, przed jego rozpoczęciem potrzebna jest ocena skutków dla ochrony danych (art. 35 RODO). Przepis wymienia między innymi zautomatyzowaną ocenę ludzi, na której opierają się decyzje o nich, oraz przetwarzanie danych szczególnych kategorii na dużą skalę.

## Co zwykle można, a co wymaga osobnej analizy

| Rodzaj danych | Przykład | Jak podejść (nasza rekomendacja) |
| --- | --- | --- |
| Dane firmy bez danych osób | kwota faktury, indeks towaru, termin dostawy | Zwykle poza RODO. Sprawdź tajemnicę przedsiębiorstwa i umowę z kontrahentem. |
| Służbowe dane kontaktowe | imię, nazwisko i e-mail osoby po stronie klienta | Dane osobowe. Ustal cel i podstawę; z dostawcą modelu umowa powierzenia. |
| Dane pracowników | czas pracy, premie, umowy | Wąski zakres pól i podstawa z prawa pracy. Jeśli model ocenia ludzi, przeprowadź ocenę skutków. |
| Dane szczególnych kategorii | zwolnienie lekarskie, orzeczenie o niepełnosprawności | Domyślnie nie przekazujemy ich modelowi. Wymagają osobnej analizy z inspektorem ochrony danych albo prawnikiem. |

## Czego nie wysyłać bez osobnej analizy

- **Danych szczególnych kategorii** (art. 9 RODO): między innymi danych dotyczących zdrowia, przynależności do związków zawodowych i danych biometrycznych służących identyfikacji osoby. Ich przetwarzanie jest co do zasady zakazane, z wyjątkami wymienionymi w przepisie. W kadrach to na przykład zwolnienia lekarskie.
- **Danych do decyzji, które podejmie wyłącznie automat** (art. 22 RODO). Osoba ma prawo nie podlegać decyzji opartej wyłącznie na zautomatyzowanym przetwarzaniu, jeśli ta decyzja wywołuje wobec niej skutki prawne albo w podobny sposób istotnie na nią wpływa. Przepis przewiduje tylko kilka wyjątków, na przykład wyraźną zgodę tej osoby. Przy odrzuceniu kandydata, ocenie pracownika albo odmowie wobec klienta będącego osobą fizyczną zalecamy, żeby decyzję podejmował człowiek.
- **Całych eksportów „na wszelki wypadek”.** Pełna skrzynka pocztowa albo cała baza klientów to zaprzeczenie minimalizacji.
- **Haseł i kluczy dostępu.** To nie jest temat RODO, tylko bezpieczeństwa, ale trafia do modeli częściej, niż powinien.

## Jak podchodzimy do tego we wdrożeniach

Integracje oparte na regułach przenoszą dane między systemami bez użycia modeli językowych. W agentach konwersacyjnych model przetwarza polecenia oraz dane potrzebne do wykonania uzgodnionego zadania. Zakres danych, dostawców, region przetwarzania, retencję i warunki dotyczące trenowania określamy dla danego wdrożenia.

Umowę powierzenia podpisujemy przed startem prac i wskazujemy w niej miejsce przetwarzania danych. Każda integracja dostaje tylko uprawnienia potrzebne do swojego zadania, każdy zapis ma wpis w dzienniku, a przypadek powyżej ustalonego progu czeka na decyzję osoby po Twojej stronie. Całość opisujemy na stronie [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html).

## Co mówią urzędy i co się zmienia

W sierpniu Urząd Ochrony Danych Osobowych opublikował listy pytań inicjalnych, które warto zadać przed stworzeniem albo wykorzystaniem systemu AI. Jeden z zestawów jest przeznaczony dla małych i średnich firm, które korzystają z gotowych systemów AI. Urząd zaznacza, że pytania nie zastąpią analizy ryzyka ani oceny skutków dla ochrony danych, nie są wiążącą wykładnią przepisów i nie przesądzają o zgodności z RODO.

Europejska Rada Ochrony Danych wydała opinię o przetwarzaniu danych osobowych w kontekście modeli AI. Opisuje w niej między innymi, kiedy model trenowany na danych osobowych można uznać za anonimowy (ocenia się to w każdym przypadku osobno) i jak wykazać, że prawnie uzasadniony interes jest właściwą podstawą przetwarzania.

Komisja Europejska zaproponowała zmiany w RODO w ramach pakietu upraszczającego przepisy cyfrowe, między innymi przy przetwarzaniu danych w systemach AI. Wniosek jest w trakcie procedury ustawodawczej i według stanu na dzień podany przy źródłach nie został uchwalony. Do czasu uchwalenia i publikacji zmian obowiązuje obecne brzmienie RODO.

## Lista kontrolna przed pierwszym wdrożeniem

- Zapisz cel jednym zdaniem i listę pól, których zadanie naprawdę potrzebuje.
- Wskaż podstawę przetwarzania i sprawdź, czy osoby zostały poinformowane o takim celu.
- Podpisz umowę powierzenia z dostawcą modelu i sprawdź miejsce przetwarzania, retencję i trenowanie.
- Dopisz czynność do rejestru czynności przetwarzania.
- Zdecyduj z inspektorem ochrony danych albo prawnikiem, czy potrzebna jest ocena skutków, i zapisz uzasadnienie.
- Ustal, kto po Twojej stronie zatwierdza wyjątki i decyzje dotyczące ludzi.
- Spisz zasadę korzystania z AI dla zespołu: jakie narzędzia, jakie dane, czego nie wklejać.

Ten tekst porządkuje pytania, ale nie jest poradą prawną i nie przesądza o zgodności konkretnego wdrożenia z RODO. Jeśli chcesz przejść te pytania na jednym procesie z Twojej firmy, [umów bezpłatną konsultację](/kontakt.html).
