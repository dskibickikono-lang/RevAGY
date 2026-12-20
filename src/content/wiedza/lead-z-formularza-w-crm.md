---
tytul: "Lead z formularza w CRM bez przepisywania"
opis: "Jak zapytanie z formularza na stronie trafia do CRM z uzupełnionymi danymi firmy i przypisanym handlowcem, bez przepisywania i bez zgubionych zapytań."
lead: "Lead z formularza trafia do CRM bez przepisywania, gdy automat odbiera zapytanie, sprawdza firmę po numerze NIP, wykrywa ponowne zapytanie w otwartej sprawie i przypisuje handlowca według Twoich reguł. Handlowiec dostaje powiadomienie z gotowym wpisem. Rozmowa z klientem i decyzja, co dalej, zostają u niego."
klaster: sprzedaz
usluga: /sprzedaz.html
powiazane: [zamowienia-z-maila-do-erp, onboarding-pracownika, oferta-z-danych-crm]
datePublished: "2026-12-05"
dateModified: "2026-12-20"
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

<figure class="schemat" aria-labelledby="schemat-lead-podpis"><svg class="schemat-szeroki" viewBox="0 0 700 132" role="img" aria-labelledby="schemat-lead-s" focusable="false"><title id="schemat-lead-s">Droga zapytania z formularza do CRM w sześciu krokach: odbiór, kontrola, dane firmy, duplikaty, przypisanie, zapis</title><rect class="schemat-krok" x="0.5" y=".5" width="99" height="131" rx="14"/><text class="schemat-nr" x="12" y="24">I</text><text class="schemat-tytul" x="12" y="50" text-anchor="start">Odbiór</text><text class="schemat-opis" x="12" y="74" text-anchor="start">formularze</text><text class="schemat-opis" x="12" y="88" text-anchor="start">i poczta</text><text class="schemat-opis" x="12" y="102" text-anchor="start">w jednej</text><text class="schemat-opis" x="12" y="116" text-anchor="start">kolejce</text><path class="schemat-strzalka" d="M102 66.0H112"/><path class="schemat-grot" d="M111 62.0L118 66.0L111 70.0Z"/><rect class="schemat-krok" x="120.5" y=".5" width="99" height="131" rx="14"/><text class="schemat-nr" x="132" y="24">II</text><text class="schemat-tytul" x="132" y="50" text-anchor="start">Kontrola</text><text class="schemat-opis" x="132" y="74" text-anchor="start">pola, NIP</text><text class="schemat-opis" x="132" y="88" text-anchor="start">i adres</text><text class="schemat-opis" x="132" y="102" text-anchor="start">e-mail</text><path class="schemat-strzalka" d="M222 66.0H232"/><path class="schemat-grot" d="M231 62.0L238 66.0L231 70.0Z"/><rect class="schemat-krok" x="240.5" y=".5" width="99" height="131" rx="14"/><text class="schemat-nr" x="252" y="24">III</text><text class="schemat-tytul" x="252" y="50" text-anchor="start">Dane firmy</text><text class="schemat-opis" x="252" y="74" text-anchor="start">z rejestrów</text><text class="schemat-opis" x="252" y="88" text-anchor="start">publicznych</text><text class="schemat-opis" x="252" y="102" text-anchor="start">po NIP</text><path class="schemat-strzalka" d="M342 66.0H352"/><path class="schemat-grot" d="M351 62.0L358 66.0L351 70.0Z"/><rect class="schemat-krok" x="360.5" y=".5" width="99" height="131" rx="14"/><text class="schemat-nr" x="372" y="24">IV</text><text class="schemat-tytul" x="372" y="50" text-anchor="start">Duplikaty</text><text class="schemat-opis" x="372" y="74" text-anchor="start">firma i sprawa</text><text class="schemat-opis" x="372" y="88" text-anchor="start">rozpoznane</text><text class="schemat-opis" x="372" y="102" text-anchor="start">w CRM</text><path class="schemat-strzalka" d="M462 66.0H472"/><path class="schemat-grot" d="M471 62.0L478 66.0L471 70.0Z"/><rect class="schemat-krok" x="480.5" y=".5" width="99" height="131" rx="14"/><text class="schemat-nr" x="492" y="24">V</text><text class="schemat-tytul" x="492" y="50" text-anchor="start">Przypisanie</text><text class="schemat-opis" x="492" y="74" text-anchor="start">handlowiec</text><text class="schemat-opis" x="492" y="88" text-anchor="start">według</text><text class="schemat-opis" x="492" y="102" text-anchor="start">Twoich reguł</text><path class="schemat-strzalka" d="M582 66.0H592"/><path class="schemat-grot" d="M591 62.0L598 66.0L591 70.0Z"/><rect class="schemat-krok" x="600.5" y=".5" width="99" height="131" rx="14"/><text class="schemat-nr" x="612" y="24">VI</text><text class="schemat-tytul" x="612" y="50" text-anchor="start">Zapis</text><text class="schemat-opis" x="612" y="74" text-anchor="start">wpis w CRM</text><text class="schemat-opis" x="612" y="88" text-anchor="start">z zadaniem</text><text class="schemat-opis" x="612" y="102" text-anchor="start">dla handlowca</text></svg><svg class="schemat-waski" viewBox="0 0 340 474" role="img" aria-labelledby="schemat-lead-w" focusable="false"><title id="schemat-lead-w">Droga zapytania z formularza do CRM w sześciu krokach: odbiór, kontrola, dane firmy, duplikaty, przypisanie, zapis</title><rect class="schemat-krok" x=".5" y="0.5" width="339" height="63" rx="14"/><text class="schemat-nr" x="14" y="26">I</text><text class="schemat-tytul" x="52" y="26" text-anchor="start">Odbiór</text><text class="schemat-opis" x="52" y="46" text-anchor="start">formularze i poczta w jednej kolejce</text><path class="schemat-strzalka" d="M170.0 66V74"/><path class="schemat-grot" d="M166.0 73L170.0 80L174.0 73Z"/><rect class="schemat-krok" x=".5" y="82.5" width="339" height="63" rx="14"/><text class="schemat-nr" x="14" y="108">II</text><text class="schemat-tytul" x="52" y="108" text-anchor="start">Kontrola</text><text class="schemat-opis" x="52" y="128" text-anchor="start">pola, NIP i adres e-mail</text><path class="schemat-strzalka" d="M170.0 148V156"/><path class="schemat-grot" d="M166.0 155L170.0 162L174.0 155Z"/><rect class="schemat-krok" x=".5" y="164.5" width="339" height="63" rx="14"/><text class="schemat-nr" x="14" y="190">III</text><text class="schemat-tytul" x="52" y="190" text-anchor="start">Dane firmy</text><text class="schemat-opis" x="52" y="210" text-anchor="start">z rejestrów publicznych po NIP</text><path class="schemat-strzalka" d="M170.0 230V238"/><path class="schemat-grot" d="M166.0 237L170.0 244L174.0 237Z"/><rect class="schemat-krok" x=".5" y="246.5" width="339" height="63" rx="14"/><text class="schemat-nr" x="14" y="272">IV</text><text class="schemat-tytul" x="52" y="272" text-anchor="start">Duplikaty</text><text class="schemat-opis" x="52" y="292" text-anchor="start">firma i sprawa rozpoznane w CRM</text><path class="schemat-strzalka" d="M170.0 312V320"/><path class="schemat-grot" d="M166.0 319L170.0 326L174.0 319Z"/><rect class="schemat-krok" x=".5" y="328.5" width="339" height="63" rx="14"/><text class="schemat-nr" x="14" y="354">V</text><text class="schemat-tytul" x="52" y="354" text-anchor="start">Przypisanie</text><text class="schemat-opis" x="52" y="374" text-anchor="start">handlowiec według Twoich reguł</text><path class="schemat-strzalka" d="M170.0 394V402"/><path class="schemat-grot" d="M166.0 401L170.0 408L174.0 401Z"/><rect class="schemat-krok" x=".5" y="410.5" width="339" height="63" rx="14"/><text class="schemat-nr" x="14" y="436">VI</text><text class="schemat-tytul" x="52" y="436" text-anchor="start">Zapis</text><text class="schemat-opis" x="52" y="456" text-anchor="start">wpis w CRM z zadaniem dla handlowca</text></svg><figcaption id="schemat-lead-podpis">Schemat: droga zapytania od formularza do handlowca. Przypadki, których reguły nie rozstrzygają, trafiają do wskazanej osoby.</figcaption></figure>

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
