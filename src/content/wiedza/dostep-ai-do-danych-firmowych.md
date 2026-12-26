---
tytul: "Dostęp AI do danych firmowych: jak nadać uprawnienia"
tytulSeo: "Dostęp AI do danych firmowych i uprawnienia"
opis: "Jak ustalić, które dane firmy widzi asystent albo agent AI: osobne konto, wybrane pola, odczyt przed zapisem, zgoda człowieka i dziennik. Z tabelą uprawnień."
lead: "Dostęp AI do danych firmowych ustalasz tak jak dostęp nowej osoby w zespole: osobne konto, tylko dane potrzebne do zadania, na początek sam odczyt. Zapis i wysyłkę zatwierdza człowiek, a dziennik pokazuje, co zostało odczytane i zmienione. O zakresie decydują uprawnienia w systemie, nie instrukcja wpisana do modelu."
klaster: dane-i-bezpieczenstwo
usluga: /dane-i-bezpieczenstwo.html
powiazane: [ai-a-rodo, polityka-ai-w-firmie, jak-ai-laczy-sie-z-systemami]
datePublished: "2026-12-26"
dateModified: "2026-12-26"
fraza: "dostęp AI do danych firmowych"
intencja: informacyjna
teza:
  liczba: "1 990 zł netto"
  opis: "audyt, po którym znasz stałą cenę"
wSkrocie:
  - etykieta: Dla kogo
    tresc: "Dla zarządu i kierownika IT, którzy chcą podłączyć asystenta albo agenta AI do CRM, ERP, poczty lub dysku i pytają, co on zobaczy."
  - etykieta: Zasada
    tresc: "AI dostaje osobne konto i tylko te dane, których wymaga zadanie. Zaczyna od odczytu, a zapis i wysyłkę zatwierdza człowiek."
  - etykieta: Najczęstszy błąd
    tresc: "Podłączenie AI na koncie administratora albo do całego dysku, żeby szybciej zacząć."
  - etykieta: Ile kosztuje
    tresc: "Konsultacja jest bezpłatna. Audyt procesu: {{oferta.cenaAudytu}}, wliczany we wdrożenie. Cena wdrożenia jest stała i znasz ją po audycie."
pytania:
  - pytanie: "Czy asystent AI zobaczy wynagrodzenia albo umowy zarządu?"
    odpowiedz: "Tylko wtedy, gdy konto, z którego korzysta, ma do nich dostęp. Dlatego przed startem sprawdzamy uprawnienia konta i foldery udostępnione całej firmie. Dane kadrowe i umowy zarządu zostają poza zakresem, dopóki nie ma zadania, które ich wymaga, i osoby, która za to odpowiada."
  - pytanie: "Czy wystarczy napisać w instrukcji, czego AI ma nie pokazywać?"
    odpowiedz: "Nie. Instrukcja wpływa na odpowiedź, ale nie zamyka dostępu. Jeśli konto może odczytać dane, trzeba założyć, że mogą pojawić się w odpowiedzi. Granicę ustawia się w uprawnieniach konta i w połączeniu z systemem, a instrukcja tylko ją uzupełnia."
  - pytanie: "Czy AI może samo zapisywać dane w systemie?"
    odpowiedz: "Może, jeśli na to pozwolisz. Zalecamy zacząć od odczytu, potem dopuścić zapis z zatwierdzeniem przez człowieka, a dopiero na końcu wybrane zapisy bez zatwierdzania, w ustalonych progach. Każdy zapis powinien mieć wpis w dzienniku z poprzednią wartością."
  - pytanie: "Kto w firmie powinien zatwierdzać dostęp?"
    odpowiedz: "Właściciel danych, czyli osoba, która odpowiada za dany obszar: szef sprzedaży za CRM, główna księgowa za finanse, szef kadr za dane pracowników. Dział IT nadaje uprawnienia i pilnuje kont, ale nie powinien sam decydować, które dane są potrzebne do zadania."
szkic: false
---

## Najpierw zadanie, potem dostęp

Rozmowa o AI często zaczyna się od pytania: do czego możemy je podłączyć? Bezpieczniej odwrócić kolejność. Najpierw nazwij zadanie, a potem sprawdź, jakich danych ono wymaga.

„Asystent dla handlowców” to za mało, żeby ustalić uprawnienia. „Asystent, który przed rozmową z klientem pokazuje ostatnie zamówienia i otwarte reklamacje” już wystarczy. Widać, które systemy są potrzebne, które pola i kto będzie z nich korzystał. Widać też, czego nie trzeba: marż, danych pracowników, korespondencji innych działów.

Jeśli zadania nie da się opisać jednym zdaniem, jest za wcześnie na nadawanie dostępu.

## Czyje uprawnienia ma AI

AI nie ma własnych praw w systemach firmy. Zawsze działa w granicach jakiegoś konta. Są trzy możliwości i warto wiedzieć, z której korzystasz.

| Czyje konto | Co widzi AI | Na co uważać |
| --- | --- | --- |
| Konto pracownika, który zadaje pytanie | To samo, co ten pracownik | Stare i zbyt szerokie uprawnienia pracowników wychodzą na jaw, bo AI szybciej znajduje pliki, o których nikt nie pamiętał |
| Osobne konto techniczne | Tylko to, co nadasz temu kontu | Każdy, kto korzysta z asystenta, może zobaczyć dane dostępne dla konta, więc zakres musi pasować do wszystkich użytkowników |
| Konto administratora | Wszystko | Nie używaj go do AI. Błąd albo nadużycie obejmuje wtedy całą firmę |

Asystent dla jednego działu zwykle dobrze działa na koncie technicznym z wąskim zakresem. Gdy z tego samego asystenta korzystają osoby o różnych uprawnieniach, system musi sprawdzać prawa osoby pytającej, a nie tylko konta.

## Tabela uprawnień przed startem

Zanim ktokolwiek połączy AI z systemem, wypełnij krótką tabelę. Jeden wiersz to jedno źródło danych. Przykład dla asystenta handlowców:

| Źródło | Odczyt | Zapis | Kto zatwierdził |
| --- | --- | --- | --- |
| CRM: karta klienta i historia kontaktu | Tak | Notatka po zatwierdzeniu przez handlowca | Szef sprzedaży |
| ERP: zamówienia i terminy dostaw | Tak, bez cen zakupu i marż | Nie | Szef logistyki |
| Poczta działu | Tylko wspólna skrzynka zapytań | Szkic odpowiedzi, wysyła człowiek | Szef sprzedaży |
| Dane kadrowe | Nie | Nie | Nie dotyczy |

Taka tabela mieści się na jednej stronie i jest zrozumiała dla zarządu. Przydaje się też inspektorowi ochrony danych, bo od razu widać, gdzie w grę wchodzą dane osobowe. Jak do nich podejść, opisujemy w tekście [AI w firmie a RODO](/wiedza/ai-a-rodo.html).

## Odczyt, zapis z zatwierdzeniem, zapis w progach

Uprawnienia warto rozszerzać etapami. Do kolejnego przechodzisz dopiero wtedy, gdy poprzedni działa i masz to w dzienniku.

- **Odczyt.** AI szuka, zestawia i podpowiada. Błąd kosztuje chwilę pracownika, który go zauważy.
- **Zapis z zatwierdzeniem.** AI przygotowuje zmianę albo wiadomość, a człowiek ją zatwierdza. Widzi przy tym, co się zmieni.
- **Zapis w progach.** Powtarzalne i odwracalne czynności idą same, ale tylko w ustalonych granicach. Wszystko powyżej progu czeka na człowieka.

Niektóre czynności powinny zostać przy człowieku niezależnie od etapu: przelewy, decyzje o ludziach, zmiana ceny, usuwanie danych.

## Dlaczego instrukcja dla modelu nie wystarczy

Kuszące jest rozwiązanie na skróty: podłączyć wszystko i napisać w instrukcji „nie pokazuj wynagrodzeń”. To nie jest zabezpieczenie.

Model może źle zrozumieć polecenie albo dostać sprytnie zadane pytanie. Jest też mniej oczywista droga. Treść, którą AI czyta, na przykład e-mail z zewnątrz albo załącznik, może zawierać tekst udający polecenie. Jeśli konto ma szeroki dostęp i prawo wysyłki, taki tekst może skłonić AI do czegoś, czego nikt nie chciał.

Dlatego granice ustawia się poza modelem:

- konto nie ma dostępu do danych spoza zadania,
- połączenie z systemem zwraca tylko uzgodnione pola, a nie całe rekordy,
- wysyłka na zewnątrz i zapis wymagają zatwierdzenia przez człowieka,
- AI, które czyta wiadomości z zewnątrz, nie ma jednocześnie dostępu do danych poufnych, jeśli zadanie tego nie wymaga.

## Dziennik i odbieranie dostępu

Dziennik odpowiada na pytanie, które kiedyś padnie: co AI zrobiło i na jakich danych? Powinien zawierać datę, osobę pytającą, użyte źródło, a przy zapisie także poprzednią wartość. Dostęp do dziennika ma ktoś po Twojej stronie, nie tylko wykonawca.

Równie ważne jest odbieranie dostępu. Konta techniczne lubią zostawać po próbach, które nikogo już nie interesują. Pomagają trzy nawyki:

- każde konto AI ma właściciela wpisanego z imienia i nazwiska,
- przy odejściu pracownika sprawdzasz też asystentów i połączenia, które uruchomił,
- raz na kwartał przeglądasz tabelę uprawnień i usuwasz wiersze, z których nikt nie korzysta.

## Sprawdź to, zanim wpuścisz zespół

Przed startem poproś kogoś, kto nie budował rozwiązania, żeby spróbował wyciągnąć dane spoza zakresu. Niech zapyta o wynagrodzenia, o umowę z innym klientem, o plik z folderu zarządu. Niech wklei wiadomość z ukrytym poleceniem.

Szukasz braku dostępu, a nie grzecznej odmowy. Jeśli AI odpowiada „nie mogę o tym mówić”, sprawdź w dzienniku, czy nie odczytało tych danych. Jeśli odczytało, wróć do uprawnień konta.

## Co przygotować przed konsultacją

- Zapisz jednym zdaniem zadanie, w którym AI ma pomóc.
- Wypisz systemy i foldery, z których to zadanie korzysta dziś.
- Zaznacz dane, których AI nie powinno widzieć w żadnym wypadku.
- Wskaż osobę, która zatwierdzi dostęp do każdego źródła.

Naszą zasadą we wdrożeniach jest minimalny zakres dostępu, dziennik zapisów i umowa powierzenia przed startem prac. Opisujemy to na stronie [Dane i bezpieczeństwo](/dane-i-bezpieczenstwo.html). Na [bezpłatnej konsultacji jednego procesu](/kontakt.html) sprawdzimy, od jakiego zadania zacząć i jakich danych ono naprawdę wymaga.
