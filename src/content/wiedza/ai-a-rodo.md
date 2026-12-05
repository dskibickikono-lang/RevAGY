---
tytul: "AI w firmie a RODO: jakie dane wolno przekazać modelowi"
tytulSeo: "AI a RODO: jakie dane wolno przekazać modelowi"
opis: "Jakie dane osobowe możesz przekazać modelowi AI, kiedy potrzebna jest umowa powierzenia i ocena skutków. Pytania i lista kontrolna przed wdrożeniem."
lead: "Modelowi AI przekazujesz tylko te dane osobowe, których wymaga konkretne zadanie, na podstawie prawnej, którą już masz, i dostawcy związanemu umową powierzenia. Zanim cokolwiek wyślesz, ustal cel, zakres pól i miejsce przetwarzania. Pozostałe dane zostają w Twoim systemie."
klaster: dane-i-bezpieczenstwo
usluga: /dane-i-bezpieczenstwo.html
powiazane: [jak-ai-laczy-sie-z-systemami, porownanie-rozwiazan, jak-wybrac-pierwszy-proces]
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
    odpowiedz: "Nie, dopóki firma nie ma z dostawcą umowy powierzenia i nie zna jego warunków dotyczących przechowywania danych i trenowania modeli. Prywatne konto pracownika tych warunków nie spełnia. Najprościej opisać to w wewnętrznej zasadzie korzystania z AI i dać zespołowi narzędzie, które te warunki spełnia."
  - pytanie: "Czy dane spseudonimizowane są poza RODO?"
    odpowiedz: "Nie. Jeśli da się je przypisać konkretnej osobie przy użyciu dodatkowych informacji, na przykład tabeli z identyfikatorami, nadal są danymi osobowymi. Pseudonimizacja zmniejsza ryzyko, ale nie zwalnia z obowiązków. Poza RODO są dopiero dane naprawdę anonimowe."
  - pytanie: "Czy każde użycie AI wymaga oceny skutków dla ochrony danych?"
    odpowiedz: "Nie każde. Ocena skutków jest obowiązkowa, gdy przetwarzanie może powodować wysokie ryzyko dla osób, a użycie nowych technologii jest jedną z przesłanek, które to ryzyko podnoszą. Jeśli uznasz, że oceny nie trzeba, zapisz uzasadnienie."
  - pytanie: "Czy REVAGY podpisuje umowę powierzenia?"
    odpowiedz: "Tak. Podpisujemy ją przed startem prac i wskazujemy w niej miejsce przetwarzania danych. Szczegóły są na stronie Dane i bezpieczeństwo."
temaPrawny: true
zrodla:
  - nazwa: "RODO, tekst rozporządzenia w języku polskim (EUR-Lex)"
    adres: "https://eur-lex.europa.eu/legal-content/PL/TXT/?uri=CELEX:32016R0679"
    stan: "2026-12-05"
  - nazwa: "UODO: Zanim wdrożysz narzędzie AI, sprawdź, czy jest ono zgodne z zasadami RODO"
    adres: "https://uodo.gov.pl/pl/138/4533"
    stan: "2026-12-05"
  - nazwa: "Europejska Rada Ochrony Danych: opinia o ochronie danych w kontekście modeli AI"
    adres: "https://www.edpb.europa.eu/our-work-tools/our-documents/opinion-board-art-64/opinion-282024-certain-data-protection-aspects_en"
    stan: "2026-12-05"
  - nazwa: "Rada UE: stanowisko w sprawie uproszczenia przepisów o ochronie danych"
    adres: "https://www.consilium.europa.eu/en/press/press-releases/2026/10/21/digital-rulebook-council-agrees-position-to-simplify-data-protection-privacy-and-cyber-reporting-rules/"
    stan: "2026-12-05"
szkic: false
---

## Najpierw sprawdź, czy to w ogóle dane osobowe

RODO dotyczy informacji o osobie, którą da się zidentyfikować. W firmie to częściej, niż się wydaje: imię i nazwisko handlowca klienta, jego służbowy adres e-mail i telefon, nagranie rozmowy, numer zamówienia przypisany do konkretnej osoby, godziny pracy pracownika.

Danymi osobowymi zwykle nie są dane samej firmy: kwota faktury między spółkami, indeks towaru, termin dostawy. Wyjątek to jednoosobowa działalność, bo nazwa firmy zawiera tam imię i nazwisko przedsiębiorcy.

Jeszcze jedna pułapka: dane spseudonimizowane, czyli takie, w których nazwisko zastąpiono identyfikatorem, nadal są danymi osobowymi, jeśli ktoś ma klucz do tego identyfikatora. Poza RODO są dopiero dane naprawdę anonimowe.

## Pięć pytań, zanim wyślesz dane do modelu

1. **Po co?** Cel ma być konkretny: „przypisz zapytanie do właściwego działu”, a nie „niech AI pomoże w obsłudze klienta”. Od celu zależy cała reszta.
2. **Na jakiej podstawie?** Zwykle ta sama, na której już przetwarzasz te dane: umowa z klientem, obowiązek z prawa pracy albo prawnie uzasadniony interes. Sprawdź, czy nowy sposób przetwarzania mieści się w celu, o którym poinformowałeś osoby. Przy prawnie uzasadnionym interesie przeprowadź i zapisz test równowagi interesów.
3. **Które pola?** Zasada minimalizacji danych oznacza, że model dostaje tylko pola potrzebne do zadania. Do przypisania zapytania do działu wystarczy treść wiadomości; numer telefonu i adres nadawcy nie są potrzebne.
4. **Kto przetwarza i gdzie?** Dostawca, u którego działa model, przetwarza dane w Twoim imieniu, więc potrzebujesz z nim umowy powierzenia (art. 28 RODO). Sprawdź miejsce przetwarzania, okres przechowywania i to, czy dostawca może używać danych do trenowania modeli. Jeśli dane wychodzą poza Europejski Obszar Gospodarczy, obowiązują dodatkowe zasady z rozdziału V RODO.
5. **Jakie jest ryzyko?** Gdy przetwarzanie może powodować wysokie ryzyko dla osób, potrzebna jest ocena skutków dla ochrony danych (art. 35 RODO). Nowa technologia, duża skala, dane wrażliwe i ocenianie ludzi to sygnały, żeby ją przeprowadzić.

## Co zwykle można, a co wymaga osobnej analizy

| Rodzaj danych | Przykład | Jak podejść |
| --- | --- | --- |
| Dane firmy bez danych osób | kwota faktury, indeks towaru, termin dostawy | Zwykle poza RODO. Sprawdź tajemnicę przedsiębiorstwa i umowę z kontrahentem. |
| Służbowe dane kontaktowe | imię, nazwisko i e-mail osoby po stronie klienta | Dane osobowe. Potrzebny cel, podstawa i umowa powierzenia z dostawcą. |
| Dane pracowników | czas pracy, premie, umowy | Wąski zakres pól i podstawa z prawa pracy. Jeśli model ocenia ludzi, przeprowadź ocenę skutków. |
| Dane szczególnych kategorii | zwolnienie lekarskie, orzeczenie o niepełnosprawności | Domyślnie nie trafiają do modelu. Wymagają osobnej analizy z inspektorem ochrony danych. |

## Czego nie wysyłać bez osobnej analizy

- **Danych szczególnych kategorii** (art. 9 RODO): o zdrowiu, przynależności do związków zawodowych, danych biometrycznych. W kadrach to na przykład zwolnienia lekarskie.
- **Danych do decyzji, które podejmie wyłącznie automat** (art. 22 RODO). Odrzucenie kandydata, ocena pracownika albo odmowa wobec klienta będącego osobą fizyczną muszą mieć człowieka, który decyduje.
- **Całych eksportów „na wszelki wypadek”.** Pełna skrzynka pocztowa albo cała baza klientów to zaprzeczenie minimalizacji.
- **Haseł i kluczy dostępu.** To nie jest temat RODO, tylko bezpieczeństwa, ale trafia do modeli częściej, niż powinien.

## Jak podchodzimy do tego we wdrożeniach

Integracje oparte na regułach przenoszą dane między systemami bez użycia modeli językowych. W agentach konwersacyjnych model przetwarza polecenia oraz dane potrzebne do wykonania uzgodnionego zadania. Zakres danych, dostawców, region przetwarzania, retencję i warunki dotyczące trenowania określamy dla danego wdrożenia.

Umowę powierzenia podpisujemy przed startem prac i wskazujemy w niej miejsce przetwarzania danych. Każda integracja dostaje tylko uprawnienia potrzebne do swojego zadania, każdy zapis ma wpis w dzienniku, a przypadek powyżej ustalonego progu czeka na decyzję osoby po Twojej stronie. Całość opisujemy na stronie [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html).

## Co mówią urzędy i co się zmienia

Urząd Ochrony Danych Osobowych udostępnił listy pytań, które pomagają sprawdzić narzędzie AI pod kątem RODO przed wdrożeniem, w tym wersję dla małych i średnich firm. Pytania nie zastępują analizy ryzyka ani oceny skutków, ale są dobrym punktem wyjścia.

Europejska Rada Ochrony Danych wydała opinię o przetwarzaniu danych osobowych w kontekście modeli AI. Opisuje w niej między innymi, kiedy model można uznać za anonimowy i jak stosować prawnie uzasadniony interes.

Rada UE przyjęła stanowisko w sprawie zmian RODO w ramach pakietu upraszczającego przepisy cyfrowe, między innymi przy przetwarzaniu danych w systemach AI. Przed nią negocjacje z Parlamentem Europejskim. Dopóki zmiany nie zostaną uchwalone i opublikowane, obowiązuje obecne brzmienie RODO. Stan prawny tego tekstu podajemy przy źródłach.

## Lista kontrolna przed pierwszym wdrożeniem

- Zapisz cel jednym zdaniem i listę pól, których zadanie naprawdę potrzebuje.
- Wskaż podstawę przetwarzania i sprawdź, czy osoby zostały poinformowane o takim celu.
- Podpisz umowę powierzenia z dostawcą modelu i sprawdź miejsce przetwarzania, retencję i trenowanie.
- Dopisz czynność do rejestru czynności przetwarzania.
- Zdecyduj, czy potrzebna jest ocena skutków, i zapisz uzasadnienie tej decyzji.
- Ustal, kto po Twojej stronie zatwierdza wyjątki i decyzje dotyczące ludzi.
- Spisz zasadę korzystania z AI dla zespołu: jakie narzędzia, jakie dane, czego nie wklejać.

Jeśli chcesz przejść te pytania na jednym procesie z Twojej firmy, [umów bezpłatną konsultację](/kontakt.html).
