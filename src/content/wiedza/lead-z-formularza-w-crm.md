---
tytul: "Lead z formularza w CRM bez przepisywania"
opis: "Jak zapytanie z formularza na stronie trafia do CRM z uzupełnionymi danymi firmy i przypisanym handlowcem, bez przepisywania i bez zgubionych zapytań."
lead: "Lead z formularza trafia do CRM bez przepisywania, gdy automat odbiera zapytanie, sprawdza firmę po numerze NIP, wykrywa ponowne zapytanie w otwartej sprawie i przypisuje handlowca według Twoich reguł. Handlowiec dostaje powiadomienie z gotowym wpisem. Rozmowa z klientem i decyzja, co dalej, zostają u niego."
klaster: sprzedaz
usluga: /sprzedaz.html
powiazane: [zamowienia-z-maila-do-erp, onboarding-pracownika, oferta-z-danych-crm]
datePublished: "2026-12-05"
dateModified: "2026-12-05"
fraza: "automatyzacja obsługi leadów"
intencja: informacyjna
teza:
  liczba: "25 minut"
  opis: "bezpłatnej konsultacji jednego procesu"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dyrektor sprzedaży i szef zespołu handlowego, u których zapytania z formularza ktoś przepisuje do CRM i ręcznie rozdziela między handlowców."
  - etykieta: Co zmienia
    tresc: "Zapytanie trafia do CRM z danymi firmy i handlowcem przypisanym według reguł. Zapytania, których reguły nie przypiszą, trafiają do wskazanej osoby."
  - etykieta: Ile trwa
    tresc: "Pierwsza automatyzacja: {{oferta.terminPierwszejAutomatyzacji}}."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cenę wdrożenia podajemy po audycie."
pytania:
  - pytanie: "Czy musimy zmienić CRM albo formularz na stronie?"
    odpowiedz: "Nie. Łączymy formularz i CRM, na których pracujesz: przez interfejs API, wymianę plików albo, za zgodą dostawcy, przez dostęp do bazy danych. Jeśli CRM nie ma żadnej z tych dróg, mówimy to na konsultacji, przed audytem."
  - pytanie: "Czy przypisanie handlowca korzysta z modeli AI?"
    odpowiedz: "Nie musi. Przypisanie według regionu, tematu zapytania albo dotychczasowego opiekuna klienta działa na stałych regułach, więc każdą decyzję da się odtworzyć z zapisanej reguły."
  - pytanie: "Co, jeśli ta sama firma wyśle zapytanie drugi raz?"
    odpowiedz: "Kontrola przed zapisem rozpoznaje firmę, która już jest w CRM, i ponowne zapytanie w otwartej sprawie. Takie zapytanie jest dopisywane do istniejącej sprawy, a zapytanie od obecnego klienta trafia do jego opiekuna."
szkic: false
---

## Dlaczego zapytania z formularza giną

Formularz na stronie zwykle wysyła wiadomość na wspólną skrzynkę. Ktoś ją odczytuje, przepisuje dane do CRM, szuka handlowca, który się nią zajmie, i pilnuje, żeby żadne zapytanie nie zginęło. Gdy ta osoba jest na urlopie albo w szczycie, zapytanie czeka.

Najczęstsze powody, dla których lead nie dociera do handlowca na czas:

- nikt nie odpowiada za wspólną skrzynkę w danym dniu,
- podział regionów istnieje w kilku kopiach, które się różnią,
- ta sama firma jest w CRM dwa razy, więc dwóch handlowców dzwoni do tego samego klienta,
- zapytanie bez wybranego tematu albo z niepełnymi danymi odkłada się „na później”.

Klient, który wysłał zapytanie, porównuje Cię z firmami, do których napisał w tym samym czasie. Liczy się to, kto odezwie się pierwszy z sensowną odpowiedzią.

## Jak wygląda przepływ od formularza do handlowca

| Etap | Co robi automat | Co zostaje człowiekowi |
| --- | --- | --- |
| Odbiór | Zbiera zapytania z formularzy na stronie, a jeśli chcesz, także z poczty, do jednej kolejki | Nic |
| Odczyt i kontrola | Sprawdza pola zapytania, na przykład czy jest numer NIP albo adres e-mail firmy | Zapytanie bez danych do kontaktu |
| Uzupełnienie danych | Pobiera dane firmy z rejestrów publicznych po numerze NIP | Nic |
| Kontrola duplikatów | Rozpoznaje firmę, która już jest w CRM, i ponowne zapytanie w otwartej sprawie | Przypadek, w którym reguła nie rozstrzyga |
| Przypisanie | Wybiera handlowca według Twoich reguł, na przykład regionu albo tematu | Zapytanie, którego reguły nie przypisały |
| Zapis i powiadomienie | Zakłada wpis w CRM z zadaniem dla handlowca i wysyła mu powiadomienie | Rozmowa z klientem i decyzja, co dalej |

Każdy zapis do CRM ma wpis w dzienniku. Widać, które zapytanie przyszło, kiedy, do kogo trafiło i według jakiej reguły.

## Reguły przypisania, które warto spisać przed wdrożeniem

Automat przypisze handlowca tylko według reguł, które istnieją. Zanim zaczniemy, spisujemy je z Tobą w jednym miejscu:

- **Region.** Który handlowiec obsługuje które województwo albo powiat. Podział trzymamy w jednym arkuszu albo w CRM, nie w kilku kopiach.
- **Temat zapytania.** Czy zapytania o różne usługi trafiają do różnych osób.
- **Obecny klient.** Zapytanie od firmy, która już kupuje, trafia do jej dotychczasowego opiekuna.
- **Otwarta sprawa.** Ponowne zapytanie od firmy, z którą trwa rozmowa, jest dopisywane do tej sprawy, a nie zakładane od nowa.
- **Brak reguły.** Kto dostaje zapytanie, którego reguły nie przypiszą, i w jakiej formie.

Zmiana podziału regionów to potem zmiana w jednym miejscu. Codzienna kontrola wykrywa zapytania, których reguły nie przypisały do handlowca.

## Przykład z wdrożenia

W zespole handlowym firmy usługowej B2B zapytania z formularzy na stronie trafiały do CRM bez przypisanego handlowca, a podział regionów istniał w kilku kopiach, które się różniły. Połączyliśmy formularze na stronie, arkusz z podziałem regionów, CRM oraz powiadomienia SMS i e-mail.

Teraz zapytanie firmy z formularza trafia do CRM z handlowcem przypisanym według regionu na podstawie stałych reguł. Zapytanie bez wybranego tematu trafia e-mailem do wskazanej osoby. Ponowne zapytanie od firmy z otwartą sprawą jest dopisywane do tej sprawy, a zapytanie od obecnego klienta dostaje w CRM jego dotychczasowego opiekuna. Ten i kolejne opisy z wdrożeń w sprzedaży są na stronie [automatyzacja sprzedaży](/sprzedaz.html).

## Co zostaje handlowcowi

Automatyzacja przejmuje odbiór, przepisywanie, sprawdzanie i rozdzielanie zapytań. Nie przejmuje rozmowy. Handlowiec decyduje, czy i kiedy zadzwoni, co zaproponuje i jaką cenę poda. Wiadomości do klienta, które ustalisz, na przykład potwierdzenie otrzymania zapytania, mogą wychodzić same, z treścią zapisaną w audycie. Pozostałe powstają jako szkic dla handlowca.

## Jak zmierzyć, czy to działa

Zanim cokolwiek połączymy, zmierz punkt wyjścia. Bez niego nie da się uczciwie powiedzieć, co się zmieniło:

- ile zapytań z formularza przychodzi w typowym tygodniu,
- ile czasu mija od wysłania formularza do wpisu w CRM i do pierwszego kontaktu handlowca,
- ile zapytań trafia do CRM jako duplikat albo bez przypisanego handlowca,
- ile czasu tygodniowo ktoś poświęca na przepisywanie i rozdzielanie zapytań.

Po wdrożeniu mierzymy to samo, tak samo. Ile czasu zajmuje Ci dziś ręczna praca z danymi, możesz też oszacować w [kalkulatorze na stronie głównej](/#kalkulator).

## Od czego zacząć

Zacznij od jednego formularza i jednej reguły przypisania, najczęściej regionu. Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, czy Twój formularz i CRM da się połączyć i od czego zacząć. Po niej dostajesz jednostronicową kartę procesu, która zostaje u Ciebie.
