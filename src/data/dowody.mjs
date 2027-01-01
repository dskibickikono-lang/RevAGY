// Dane do opisów wdrożeń, które wprowadza wyłącznie właściciel (D-020, D-034).
// Repozytorium jest publiczne: nic tu nie trafia bez pisemnej zgody spółki.
// Zasada: pole bez wartości to null (albo false). Strona pokazuje wtedy wariant anonimowy,
// bez tego elementu. Komponent src/components/OpisWdrozenia.astro wyświetla element
// tylko wtedy, gdy pole ma wartość.
// Pola strona, sekcja, tytul, wynik i takzeNa (D-083) mówią, gdzie stoi pełny opis i co podaje: tytuł i punkty wyniku
// są przepisane dosłownie ze strony (integrations/agentic-web.mjs sprawdza to przy buildzie) i trafiają do
// api-static/case-studies.json. Strony ich nie czytają; po zmianie tekstu opisu na stronie popraw też te pola.

export const DOWODY = {
  wdrozenia: {
    // Agencja pracy: umowy bez przepisywania. Jedno wdrożenie, trzy strony:
    // /integracja-systemow.html (scena dowodu w sekcji „Jak to działa w praktyce”), /wdrozenia.html (sekcja #umowy)
    // i /kadry-i-place.html (sekcja #wdrozenie).
    // Dane właściciela z 25.11.2026, pisemne zgody spółki i osoby cytowanej (D-034, T-036).
    'agencja-pracy-umowy': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'umowy-bez-przepisywania',
      // Duże liczby w scenie strony wdrożenia: te same frazy co w scenie strony źródłowej (rejestr twierdzeń).
      liczby: [{ wartosc: 'ok. 12 h', opis: 'mniej pracy kadr tygodniowo' }],
      dzial: 'kadry',
      sytuacja: 'Kadry wpisywały każdą podpisaną umowę ręcznie, najpierw do systemu HR, potem do kadr i płac, a na końcu poprawiały literówki.',
      polaczylismy: 'dokument umowy podpisywany na tablecie, system HR, program kadrowo-płacowy. Dane z podpisanego dokumentu trafiają do obu systemów same.',
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      // Pełny opis: strona wdrożenia (#314); na /wdrozenia.html zostaje karta z dawną kotwicą (takzeNa).
      strona: 'wdrozenia/umowy-bez-przepisywania.html',
      sekcja: 'wynik',
      tytul: 'Umowy bez przepisywania',
      wynik: [
        'Dziś w HR KADRA dane z podpisanej umowy trafiają do obu systemów w tle, po ok. 10 minutach zamiast po ok. 3 dniach. Skrócenie czasu to w dużej mierze zasługa podpisu na tablecie.',
        'Firma oszczędza 36\u00a0000\u00a0zł rocznie, a kadry mają ok. 12 godzin tygodniowo więcej i sprawdzają tylko wyjątki, zamiast drugi raz wpisywać te same dane.',
        'ok. 90% mniej korekt',
      ],
      aktualizacja: '2026-12-28',
      // Kwota i brzmienie zatwierdzone przez właściciela 28.12.2026 (D-111, T-20261228-030).
      // Składniki porównuje tools/tests/wartosc-czasu.test.cjs: 12 × 47 × 65 = 36 660 zł, w dół do pełnego tysiąca.
      wartoscCzasu: {
        osob: 1,
        godzinTygodniowo: 12,
        tygodni: 47,
        stawka: 65,
        kwota: '36\u00a0000\u00a0zł',
        opis: 'oszczędności rocznie w dziale kadr',
        korzysc: 'Firma oszczędza 36\u00a0000\u00a0zł rocznie, a kadry mają ok. 12 godzin tygodniowo więcej i sprawdzają tylko wyjątki, zamiast drugi raz wpisywać te same dane.',
        wyliczenie: 'Ok. 12 godzin tygodniowo przez 47 tygodni pracy w roku, po 65 zł za godzinę.',
        zakres: null,
      },
      takzeNa: [
        { strona: 'wdrozenia.html', sekcja: 'umowy' },
        { strona: 'integracja-systemow.html', sekcja: 'wdrozenie' },
        { strona: 'kadry-i-place.html', sekcja: 'wdrozenie' },
      ],
      nazwaSpolki: 'HR KADRA Sp. z o.o.',
      // Podmiot niezależny, poza grupą KONO: bez etykiety powiązania (D-054, wyjątek od D-020).
      etykietaPowiazania: null,
      // Każda liczba ma wiersz w tools/rejestr-twierdzen.json.
      skala: 'ok. 2 200 pracowników, ok. 340 umów tygodniowo',
      jakMierzone: 'Porównanie 4 pełnych tygodni przed wdrożeniem (4–31 maja 2026) i 4 po (8 czerwca–5 lipca 2026), z wyłączeniem tygodnia przejściowego (1–7 czerwca 2026). Próba: 1 280 umów przed i 1 360 po. Koordynator kadr rejestrował czas pracy, a analityk operacyjny weryfikował korekty i znaczniki czasu.',
      // Tylko prawdziwa wypowiedź z pisemną zgodą osoby. Nigdy nie wpisuj cytatu wymyślonego.
      cytat: {
        tresc: 'Po podpisie umowy nie czekamy już na kolejną paczkę do przepisania. W kadrach sprawdzamy wyjątki zamiast ręcznie wprowadzać te same dane drugi raz.',
        osoba: 'Weronika Głód',
        rola: 'Kierownik Działu Kadr',
      },
      // Kategorie systemów bez nazw własnych (D-033).
      szczegolyTechniczne: [
        { kategoria: 'Aplikacja do podpisu umów na tablecie', droga: 'Interfejs API', kierunek: 'Wysyła dane z podpisanej umowy' },
        { kategoria: 'System HR', droga: 'Interfejs API', kierunek: 'Przyjmuje dane z podpisanej umowy' },
        { kategoria: 'Program kadrowo-płacowy', droga: 'Wymiana plików', kierunek: 'Przyjmuje dane z podpisanej umowy' },
      ],
    },
    // Grupa spółek: jeden raport zarządu z kilku źródeł (raport dzienny 1 370 z 8.07.2026, arkusz operacyjny 1 300 z 10.07.2026: odczyty z różnych dni). Jedno wdrożenie, trzy strony:
    // /integracja-systemow.html (kafel „Raport sklejany z trzech eksportów”, tylko etykieta w nawiasie),
    // /wdrozenia.html (sekcja #raport) i /finanse.html (sekcja #wdrozenie).
    // Dane właściciela z 25.11.2026, pisemne zgody (D-034, T-036).
    'stan-zalogi': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'raport-zarzadu-z-kilku-zrodel',
      // Duże liczby w scenie strony wdrożenia: te same frazy co w scenie strony źródłowej (rejestr twierdzeń).
      liczby: [{ wartosc: '0 h', opis: 'ręcznego przygotowania raportu zarządu; wcześniej ok. 6 h tygodniowo' }],
      dzial: 'finanse',
      sytuacja: 'Raport dla zarządu powstawał ręcznie z kilku eksportów, a źródła pokazywały liczby z różnych dni: raport dzienny z 8 lipca 2026 — 1 370 pracowników, arkusz operacyjny z 10 lipca 2026 — 1 300 osób. Teraz raport podaje datę i zakres każdego odczytu.',
      polaczylismy: 'systemy z danymi kadrowymi i operacyjnymi spółek oraz pulpit zarządczy.',
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      // Pełny opis: strona wdrożenia (#314); na /wdrozenia.html zostaje karta z dawną kotwicą (takzeNa).
      strona: 'wdrozenia/raport-zarzadu-z-kilku-zrodel.html',
      sekcja: 'wynik',
      tytul: 'Jeden raport zarządu z kilku źródeł',
      wynik: [
        'przygotowanie raportu zarządu: z ok. 6 godzin tygodniowo do zera',
        // Korzyść osiągnięta od września 2026, potwierdzona przez właściciela 27.12.2026 (D-107); to samo zdanie co wartoscCzasu.korzysc.
        'Od września 2026 menedżerowie i pracownicy sześciu działów nie przygotowują raportów dla prezesa. Prezes czyta dashboard, a firma oszczędza czas wart 110\u00a0000\u00a0zł rocznie.',
      ],
      // Data zmiany opisu, gdy jest nowsza niż wspólna data szablonu stron wdrożeń.
      aktualizacja: '2026-12-27',
      // Oszczędność czasu w złotych (D-107): korzyść osiągnięta, a kwota policzona z godzin i stawek. Fakt i czas działów
      // podał właściciel 27.12.2026; „Jak mierzone” dotyczy składania jednego raportu zarządu. Kwotę ze składnikami
      // porównuje tools/tests/wartosc-czasu.test.cjs.
      wartoscCzasu: {
        dzialy: 6,
        dniRoboczych: 250,
        menedzer: { minutDziennie: 30, stawka: 110 },
        wspolpracownicy: { osob: 2, minutDziennie: 10, stawka: 65 },
        kwota: '110\u00a0000\u00a0zł',
        opis: 'oszczędności rocznie: sześć działów nie przygotowuje już raportów dla prezesa',
        korzysc: 'Od września 2026 menedżerowie i pracownicy sześciu działów nie przygotowują raportów dla prezesa. Prezes czyta dashboard, a firma oszczędza czas wart 110\u00a0000\u00a0zł rocznie.',
        wyliczenie: 'Wcześniej każdy z sześciu działów codziennie przygotowywał raport dla prezesa: menedżer przez pół godziny, a średnio dwóch współpracowników po 10 minut. Przy 250 dniach roboczych to ok. 1\u00a0250 godzin rocznie. Przyjęliśmy koszt 110 zł za godzinę pracy menedżera i 65 zł za godzinę pracy współpracownika. Wychodzi ok. 115\u00a0000 zł, a podajemy 110\u00a0000 zł, zaokrąglone w dół.',
        zakres: 'Czas z „Jak mierzone” to osobna liczba: dotyczy składania jednego raportu zarządu.',
      },
      takzeNa: [
        { strona: 'wdrozenia.html', sekcja: 'raport' },
        { strona: 'finanse.html', sekcja: 'wdrozenie' },
        { strona: 'integracja-systemow.html', sekcja: 'problemy' },
      ],
      nazwaSpolki: 'HR KONO',
      // Pokazywana w podpisie opisu i w nawiasie po zdaniu z liczbami.
      etykietaPowiazania: 'Grupa KONO',
      skala: '3 spółki, łącznie 1 370 pracowników według raportu dziennego',
      jakMierzone: 'Na starcie projektu zestawiono raport dzienny z 8 lipca 2026 (1 370 pracowników) z arkuszem operacyjnym według stanu na 10 lipca 2026 (1 300 osób). Aktywny czas przygotowania raportu mierzono w 10 cyklach przed automatyzacją (13–24 lipca 2026) i 10 po (3–14 sierpnia 2026); analityk operacyjny rejestrował czas od rozpoczęcia pobierania danych do zapisania gotowego raportu, bez przerw i oczekiwania.',
      cytat: {
        tresc: 'Kiedy dwa źródła pokazują różne liczby, od razu widzimy datę i zakres każdego odczytu. Nie musimy już zgadywać, czy porównujemy ten sam stan załogi.',
        osoba: 'Pavlo Tsyhanyk',
        rola: 'Analityk operacyjny',
      },
      // Bez tabeli szczegółów technicznych.
      szczegolyTechniczne: null,
    },
    // KL Development: miesięczny raport kosztów obiektów (D-113, T-20261228-110). Godziny i brzmienie zatwierdził właściciel 28.12.2026.
    'koszty-nieruchomosci': {
      slug: 'raport-kosztow-nieruchomosci',
      liczby: [{ wartosc: '15 minut', opis: 'na miesięczny raport kosztów; wcześniej 2\u00a0dni' }],
      dzial: 'finanse',
      sytuacja: 'Co miesiąc ktoś przez 2 dni zbierał faktury z systemu księgowego i ręcznie rozpisywał koszty na ok. 15 obiektów.',
      polaczylismy: null,
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'wdrozenia/raport-kosztow-nieruchomosci.html',
      sekcja: 'wynik',
      tytul: 'Raport kosztów nieruchomości w 15 minut',
      wynik: [
        'Dziś raport kosztów każdego obiektu powstaje z danych księgowych w 15 minut.',
        'Firma oszczędza 12\u00a0000\u00a0zł rocznie, a osoba, która składała raport, sprawdza gotowe liczby, zamiast przez 2 dni je przepisywać.',
      ],
      aktualizacja: '2026-12-28',
      // 2 dni robocze (16 godzin) minus 15 minut. Kwotę ze składnikami porównuje tools/tests/wartosc-czasu.test.cjs.
      wartoscCzasu: {
        raportowRocznie: 12,
        godzinNaRaport: 15.75,
        stawka: 65,
        kwota: '12\u00a0000\u00a0zł',
        opis: 'oszczędności rocznie na raportach kosztów',
        korzysc: 'Firma oszczędza 12\u00a0000\u00a0zł rocznie, a osoba, która składała raport, sprawdza gotowe liczby, zamiast przez 2 dni je przepisywać.',
        wyliczenie: 'Ok. 15 godzin i 45 minut mniej przy każdym miesięcznym raporcie, 12 raportów w roku, po 65 zł za godzinę.',
        zakres: null,
      },
      takzeNa: [
        { strona: 'finanse.html', sekcja: 'wdrozenie' },
      ],
      rodzajFirmy: null,
      nazwaSpolki: 'KL Development',
      etykietaPowiazania: 'Grupa KONO',
      skala: 'ok. 15 obiektów',
      jakMierzone: 'Porównanie czasu przygotowania jednego miesięcznego raportu: 2 dni robocze przed wdrożeniem i 15 minut po nim.',
      cytat: null,
      szczegolyTechniczne: null,
    },
    // Jedyny pilotaż w produkcji (zakład produkcyjny). Jedno wdrożenie, dwie strony:
    // /integracja-systemow.html (odpowiedź FAQ o ERP i systemie magazynowym: nazwa spółki i etykieta)
    // i /produkcja-i-logistyka.html (sekcja #dowod, opis przez OpisWdrozenia).
    // Dane właściciela z 25.11.2026, pisemne zgody (D-034, T-036).
    'pilotaz-produkcja': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'raport-zmianowy-w-zakladzie',
      // Duże liczby w scenie strony wdrożenia: te same frazy co w scenie strony źródłowej (rejestr twierdzeń).
      liczby: [{ wartosc: 'ok. 20 min', opis: 'przygotowanie raportu zmianowego, od udostępnienia danych za zmianę do zapisania raportu; wcześniej ok.\u00a06\u00a0h' }],
      // Nagłówek strony wdrożenia (tytul zostaje dosłownie ze strony Produkcja i logistyka).
      naglowek: 'Raport zmianowy w zakładzie produkcyjnym',
      dzial: 'produkcja',
      sytuacja: 'przygotowanie raportu zmianowego.',
      polaczylismy: null,
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      // Wynik trafia do danych maszynowych tylko razem ze zgodą na wynik (zgodaNaWynik, jak scena na stronie).
      strona: 'produkcja-i-logistyka.html',
      sekcja: 'dowod',
      tytul: 'Zakład produkcyjny',
      wynik: [
        'ok. 20 min',
        'przygotowanie raportu zmianowego, od udostępnienia danych za zmianę do zapisania raportu; wcześniej ok. 6 h',
      ],
      takzeNa: [
        { strona: 'integracja-systemow.html', sekcja: 'pytania' },
      ],
      etykietaPowiazania: 'Grupa KONO',
      nazwaSpolki: 'HR KONO',
      skala: 'ok. 180 pracowników w zakładzie pilotażowym',
      // Dotyczy wyniku „z ok. 6 godzin do ok. 20 minut”.
      jakMierzone: 'Porównano 10 zmian dziennych przed pilotażem (7–18 września 2026) i 10 zmian dziennych w trakcie pilotażu (21 września–2 października 2026), po jednej zmianie na dzień roboczy, na tej samej linii i dla tego samego zakresu raportu. Mierzono czas od udostępnienia danych za zmianę do zapisania gotowego raportu produkcyjno-magazynowego. Pomiar prowadził koordynator produkcji, znaczniki czasu weryfikował analityk wdrożenia.',
      // Pisemna zgoda na publikację liczby z pilotażu (D-034); wiersz 'pl-pilotaz-wynik' ma status "potwierdzone".
      zgodaNaWynik: true,
      cytat: {
        tresc: 'Po zmianie otwieramy gotowe zestawienie zamiast składać raport z kilku arkuszy. Ręcznie sprawdzamy tylko rozbieżności.',
        osoba: 'Andrii Voitenko',
        rola: 'Koordynator produkcji',
      },
      // Bez tabeli szczegółów technicznych (kategorie systemów pilotażu: OFERTA.kategorieSystemowPilotazu).
      szczegolyTechniczne: null,
    },
    // Podstrona /wdrozenia.html, sekcja #zezwolenia („Alert o kończącym się zezwoleniu 30 dni wcześniej”).
    'alert-zezwolenia': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'alert-o-koncu-zezwolenia',
      // Duże liczby w scenie strony wdrożenia: te same frazy co w scenie strony źródłowej (rejestr twierdzeń).
      liczby: [{ wartosc: '30 dni', opis: 'przed końcem ważności zezwolenia przychodzi alert' }],
      dzial: 'kadry',
      // Opis i kwotę zatwierdził właściciel 01.01.2027 (D-115, T-20270101-700).
      sytuacja: 'Kadry musiały regularnie i ręcznie sprawdzać daty ważności zezwoleń pracowników.',
      polaczylismy: 'kartotekę pracowników z datami ważności zezwoleń i powiadomienia do osoby odpowiedzialnej.',
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      // Pełny opis: strona wdrożenia (#314); na /wdrozenia.html zostaje karta z dawną kotwicą (takzeNa).
      strona: 'wdrozenia/alert-o-koncu-zezwolenia.html',
      sekcja: 'wynik',
      tytul: 'Alert o kończącym się zezwoleniu 30 dni wcześniej',
      wynik: [
        'Dziś w HR KADRA alert przychodzi sam, 30 dni przed końcem zezwolenia.',
        'Firma oszczędza 15\u00a0000\u00a0zł rocznie, a kadry mają ok. 5 godzin tygodniowo więcej i zajmują się przedłużeniem na czas, zamiast pilnować dat.',
      ],
      aktualizacja: '2027-01-01',
      // Kwotę ze składnikami porównuje tools/tests/wartosc-czasu.test.cjs.
      wartoscCzasu: {
        osob: 1,
        godzinTygodniowo: 5,
        tygodni: 47,
        stawka: 65,
        kwota: '15\u00a0000\u00a0zł',
        opis: 'oszczędności rocznie w dziale kadr',
        korzysc: 'Firma oszczędza 15\u00a0000\u00a0zł rocznie, a kadry mają ok. 5 godzin tygodniowo więcej i zajmują się przedłużeniem na czas, zamiast pilnować dat.',
        wyliczenie: 'Ok. 5 godzin tygodniowo przez 47 tygodni pracy w roku, po 65 zł za godzinę.',
        zakres: null,
      },
      takzeNa: [
        { strona: 'wdrozenia.html', sekcja: 'zezwolenia' },
      ],
      // Rodzaj firmy, np. 'Agencja pracy'. Do potwierdzenia przez właściciela; bez wartości linia się nie pokazuje.
      rodzajFirmy: null,
      // Nazwa spółki. Tylko po pisemnej zgodzie spółki na nazwę i liczby.
      nazwaSpolki: 'HR KADRA Sp. z o.o.',
      // Etykieta powiązania z grupą. Tekst wpisuje właściciel.
      etykietaPowiazania: null,
      // Skala firmy. Każda liczba wymaga wiersza w tools/rejestr-twierdzen.json.
      skala: null,
      // Jak mierzone: okres i próba.
      jakMierzone: 'Czas tej czynności u specjalistki ds. kadr i płac zmierzono w 2 próbach w kolejnych tygodniach, przed wdrożeniem i po nim. Pomiar prowadzili kierownik kadr i zespół REVAGY z pomocą agentów AI; źródło danych: komputer specjalistki.',
      // Cytat: { tresc, osoba, rola } albo null. Tylko prawdziwa wypowiedź z pisemną zgodą.
      cytat: null,
      // Bez tabeli szczegółów technicznych (drogi łączenia do uzupełnienia przez właściciela).
      szczegolyTechniczne: null,
    },
    // Podstrona /wdrozenia.html, sekcja #kandydaci („Kontakt z kandydatem w ok. 5 minut”).
    'kandydaci-zgloszenia': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'kontakt-z-kandydatem',
      // Duże liczby w scenie strony wdrożenia: te same frazy co w scenie strony źródłowej (rejestr twierdzeń).
      liczby: [{ wartosc: 'ok. 5 min', opis: 'do kontaktu rekrutera z kandydatem; wcześniej ok. 48 h' }],
      dzial: 'kadry',
      sytuacja: 'Zgłoszenia z reklam czekały na ręczne przeniesienie do systemu, więc rekruter kontaktował się z kandydatem po ok. 48 godzinach.',
      polaczylismy: 'formularze zgłoszeniowe i system rekrutacyjny.',
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      // Pełny opis: strona wdrożenia (#314); na /wdrozenia.html zostaje karta z dawną kotwicą (takzeNa).
      strona: 'wdrozenia/kontakt-z-kandydatem.html',
      sekcja: 'wynik',
      tytul: 'Kontakt z kandydatem w ok. 5 minut',
      wynik: [
        'Dziś zgłoszenie trafia do rekrutera samo, a kontakt jest po ok. 5 minutach.',
        'Firma oszczędza 15\u00a0000\u00a0zł rocznie, a zespół ma ok. 5 godzin tygodniowo więcej na rozmowy z kandydatami zamiast na przepisywanie.',
        'ok. 30% więcej kontaktów z kandydatami tego samego dnia',
      ],
      aktualizacja: '2026-12-28',
      // Godziny, kwota i brzmienie zatwierdzone przez właściciela 28.12.2026 (D-112, T-20261228-060).
      // Składniki porównuje tools/tests/wartosc-czasu.test.cjs: 5 × 47 × 65 = 15 275 zł, w dół do pełnego tysiąca.
      wartoscCzasu: {
        osob: 1,
        godzinTygodniowo: 5,
        tygodni: 47,
        stawka: 65,
        kwota: '15\u00a0000\u00a0zł',
        opis: 'oszczędności rocznie w zespole rekrutacji',
        korzysc: 'Firma oszczędza 15\u00a0000\u00a0zł rocznie, a zespół ma ok. 5 godzin tygodniowo więcej na rozmowy z kandydatami zamiast na przepisywanie.',
        wyliczenie: 'Ok. 5 godzin tygodniowo przez 47 tygodni pracy w roku, po 65 zł za godzinę.',
        zakres: null,
      },
      takzeNa: [
        { strona: 'wdrozenia.html', sekcja: 'kandydaci' },
      ],
      // Rodzaj firmy, np. 'Agencja pracy'. Do potwierdzenia przez właściciela; bez wartości linia się nie pokazuje.
      rodzajFirmy: null,
      nazwaSpolki: null,
      etykietaPowiazania: null,
      skala: null,
      jakMierzone: 'Dział marketingu, który odpowiada za leady, niezależnie sprawdzał, po jakim czasie rekruterzy kontaktują się z kandydatem: średnio po 48 godzinach przed wdrożeniem i po 5 minutach po nim. Po wdrożeniu z kandydatami zaczęli się kontaktować także rekruterzy, którzy wcześniej tego nie robili; łącznie dało to ok. 30% więcej kontaktów tego samego dnia (ten sam pomiar działu marketingu). Marketing co tydzień dostaje raport czasu reakcji na lead dla każdego rekrutera. Dodatkowo przeprowadziliśmy wywiad z zespołami rekrutacji i marketingu.',
      cytat: null,
      szczegolyTechniczne: null,
    },
    // HR Brand Sell: czas przygotowania oferty (D-108, T-20261227-030). Liczby i kwotę potwierdził właściciel 27.12.2026
    // i dotyczą samych ofert. Lead Engine i premie są poza tym rachunkiem: nie dopisywać ich tutaj.
    'handlowcy-oferty': {
      // Strona /wdrozenia/<slug>.html (#314, D-099) jest miejscem pełnego opisu; skrót stoi na /sprzedaz.html i /agenci-ai.html.
      slug: 'oferta-w-kwadrans',
      // Duże liczby w scenie strony wdrożenia (rejestr twierdzeń).
      liczby: [{ wartosc: '15 minut', opis: 'na przygotowanie oferty; wcześniej 2\u00a0godziny' }],
      dzial: 'sprzedaz',
      sytuacja: 'Przygotowanie jednej oferty zajmowało handlowcowi 2 godziny.',
      polaczylismy: null,
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'wdrozenia/oferta-w-kwadrans.html',
      sekcja: 'wynik',
      tytul: 'Oferta w 15 minut zamiast 2 godzin',
      wynik: [
        'Oferta powstaje w 15 minut zamiast 2 godzin.',
        'Siedmiu handlowców odzyskało po ok. 8 godzin tygodniowo. Firma oszczędza czas wart 170\u00a0000\u00a0zł rocznie.',
      ],
      aktualizacja: '2026-12-27',
      // Kwotę ze składnikami porównuje tools/tests/wartosc-czasu.test.cjs.
      wartoscCzasu: {
        osob: 7,
        godzinTygodniowo: 8,
        tygodni: 47,
        stawka: 65,
        kwota: '170\u00a0000\u00a0zł',
        opis: 'oszczędności rocznie w zespole siedmiu handlowców',
        korzysc: 'Siedmiu handlowców odzyskało po ok. 8 godzin tygodniowo. Firma oszczędza czas wart 170\u00a0000\u00a0zł rocznie.',
        wyliczenie: 'Siedmiu handlowców po ok. 8 godzin tygodniowo przez 47 tygodni pracy to ok. 2\u00a0632 godziny rocznie. Przyjęliśmy koszt 65 zł za godzinę pracy handlowca. Wychodzi ok. 171\u00a0080 zł, a podajemy 170\u00a0000 zł, zaokrąglone w dół.',
        zakres: 'Kwota obejmuje tylko czas przygotowania ofert.',
      },
      takzeNa: [
        { strona: 'sprzedaz.html', sekcja: 'wdrozenie-oferta-w-kwadrans' },
        { strona: 'agenci-ai.html', sekcja: 'wdrozenie-oferty' },
      ],
      rodzajFirmy: null,
      nazwaSpolki: 'HR Brand Sell',
      etykietaPowiazania: 'Grupa KONO',
      skala: '7 handlowców',
      jakMierzone: 'Liczymy same oferty: handlowiec przygotowuje 4–5 ofert tygodniowo, a na każdej oszczędza 1 godzinę i 45 minut.',
      cytat: null,
      szczegolyTechniczne: null,
    },
    // Umowa z klientem w trzech spółkach (D-109, T-20261227-030). Akapit zatwierdził właściciel 27.12.2026 w całości:
    // mówi i do firmy, i do osoby, która przygotowywała umowy. Czas przed (pół godziny) i po (2 minuty) podał właściciel.
    'umowa-z-klientem': {
      slug: 'umowa-z-klientem-w-tle',
      liczby: [{ wartosc: '2 minuty', opis: 'na przygotowanie umowy z klientem; wcześniej co najmniej pół godziny' }],
      dzial: 'sprzedaz',
      sytuacja: 'Przygotowanie umowy z klientem zajmowało co najmniej pół godziny: znaleźć wzór, usunąć stare dane, sprawdzić ostatni numer, przepisać NIP, KRS i sąd rejestrowy, uzupełnić daty i usługi, a na końcu przeczytać całość jeszcze raz.',
      polaczylismy: null,
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'wdrozenia/umowa-z-klientem-w-tle.html',
      sekcja: 'wynik',
      tytul: 'Umowa z klientem w 2 minuty',
      wynik: [
        'Dziś w KONO, Servus i Compadres umowa powstaje w tle w 2 minuty.',
        'Firma nie płaci za przepisywanie, a osoba, która to robiła, ma czas na klientów i ważniejsze sprawy.',
      ],
      aktualizacja: '2026-12-27',
      takzeNa: [
        { strona: 'sprzedaz.html', sekcja: 'wdrozenie-umowa-z-klientem' },
      ],
      rodzajFirmy: null,
      nazwaSpolki: 'KONO, Servus i Compadres',
      etykietaPowiazania: 'Grupa KONO',
      skala: null,
      jakMierzone: 'Porównujemy czas przygotowania jednej umowy: co najmniej pół godziny ręcznie i 2 minuty po automatyzacji.',
      cytat: null,
      szczegolyTechniczne: null,
    },
    // Podstrona /sprzedaz.html, sekcja #wdrozenie-zapytania („Zapytanie ze strony u handlowca z regionu”).
    'sprzedaz-zapytania': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'zapytanie-u-handlowca-z-regionu',
      dzial: 'sprzedaz',
      sytuacja: 'Zapytania z formularzy na stronie trafiały do CRM bez przypisanego handlowca, a podział regionów istniał w kilku kopiach, które się różniły.',
      polaczylismy: 'formularze na stronie, arkusz z podziałem regionów, CRM oraz powiadomienia SMS i e-mail.',
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'sprzedaz.html',
      sekcja: 'wdrozenie-zapytania',
      tytul: 'Zapytanie ze strony u handlowca z regionu',
      wynik: [
        'zapytanie firmy z formularza trafia do CRM z handlowcem przypisanym według regionu na podstawie stałych reguł; zapytanie, w którym nie wybrano tematu, trafia e-mailem do wskazanej osoby',
        'ponowne zapytanie od firmy z otwartą sprawą jest dopisywane do tej sprawy, a zapytanie od obecnego klienta dostaje w CRM jego dotychczasowego opiekuna',
        'podział regionów zmienia się w jednym arkuszu, a codzienna kontrola wykrywa zapytania, których reguły nie przypisały do handlowca',
      ],
      takzeNa: [],
      // Rodzaj firmy, np. 'Firma usługowa'. Do potwierdzenia przez właściciela; bez wartości linia się nie pokazuje.
      rodzajFirmy: null,
      // Pozostałe pola wpisuje właściciel, tylko po pisemnej zgodzie spółki (D-034). Każda liczba wymaga
      // wiersza w tools/rejestr-twierdzen.json; cytat tylko prawdziwy, z pisemną zgodą osoby.
      nazwaSpolki: null,
      etykietaPowiazania: null,
      skala: null,
      jakMierzone: null,
      cytat: null,
      szczegolyTechniczne: null,
    },
    // Podstrona /sprzedaz.html, sekcja #wdrozenie-oferty („Oferta z kalkulatora i z komunikatora zespołu”).
    // REVAGY Agent AI, moduł Agent Ofert (D-063). Discovery produkcyjne z 01.12.2026
    // (kono-state/notes/2026-12-01-discovery-agenci-ai-crm-oferty-zakupy.md): baza sesji, rejestr ofert i plików PDF,
    // logi wykonania. Czasy są techniczne (z logów); bez porównawczego pomiaru pracy ręcznej, skuteczności spraw
    // ani odsetka korekt handlowca — nie dopisywać ich. Liczba wiadomości obejmuje doprecyzowania.
    'sprzedaz-oferty': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'oferta-z-kalkulatora-i-komunikatora',
      dzial: 'sprzedaz',
      sytuacja: 'Handlowcy wyceniali oferty ręcznie w arkuszach, wyniki różniły się między osobami, a w plikach roboczych koszty wewnętrzne mieszały się z tym, co miał zobaczyć klient.',
      polaczylismy: 'kalkulator ofertowy w przeglądarce, CRM, komunikator zespołu i generator PDF.',
      dopiski: ['To moduł Agent Ofert produktu REVAGY Agent AI.'],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'sprzedaz.html',
      sekcja: 'wdrozenie-oferty',
      tytul: 'Oferta z kalkulatora i z komunikatora zespołu',
      wynik: [
        'kalkulator osobno przygotowuje ofertę dla klienta i kalkulację wewnętrzną',
        'mapa w kalkulatorze pokazuje podział terenu między handlowców i bieżące zapotrzebowanie klientów ładowane z arkusza',
        'handlowiec wpisuje w komunikatorze numer NIP, a agent, czyli program w komunikatorze zespołu, pobiera dane firmy z CRM, pyta o brakujące dane i zapisuje w CRM notatkę z parametrami oferty; stawki i warunki podaje handlowiec',
        'agent nie wysyła niczego klientowi: gotowy PDF wraca do wątku zespołu w komunikatorze, a ofertę klientowi wysyła handlowiec',
        'cenę wylicza kod kalkulatora, nie model AI: stawki, marże i rabaty pochodzą wyłącznie z zatwierdzonych danych albo od handlowca',
        'plik PDF powstaje lokalnie, a rejestr ofert wiąże handlowca, wersję danych wejściowych i plik PDF z jego sumą kontrolną',
      ],
      takzeNa: [],
      // Rodzaj firmy: bez wartości linia się nie pokazuje (podpis ma nazwę spółki).
      rodzajFirmy: null,
      nazwaSpolki: 'KONO Sp. z o.o.',
      etykietaPowiazania: 'Grupa KONO',
      // Każda liczba ma wiersz w tools/rejestr-twierdzen.json (sp-oferty-skala).
      skala: '52 wiadomości w sesjach, 9 rekordów ofert z wygenerowanym PDF-em (10 udanych renderów PDF); mediana czasu technicznego tury 17,3 s, mediana generowania pliku PDF od zapisania danych wejściowych 9,4 s',
      jakMierzone: 'Odczyt bazy sesji, rejestru ofert i plików PDF oraz logów wykonania (1 grudnia 2026) za okres od pierwszej zachowanej wiadomości 23 września 2026 (pierwszy PDF 1 października 2026) do 2 listopada 2026. Mediana tury policzona na 24 dopasowaniach, mediana generowania PDF na 10 udanych renderach. To czasy techniczne wykonania.',
      // Nie zebrano pisemnego cytatu.
      cytat: null,
      // Kategorie systemów bez nazw własnych (D-033, D-059).
      szczegolyTechniczne: [
        { kategoria: 'Komunikator zespołu', droga: 'Interfejs API / moduł kanału', kierunek: 'Przyjmuje polecenia tekstowe i parametry, odsyła gotowy plik PDF do wątku zespołu' },
        { kategoria: 'System CRM', droga: 'Interfejs API', kierunek: 'Odczyt danych firmy po NIP, zapis notatki z parametrami oferty' },
        { kategoria: 'Kalkulator ofertowy i generator PDF', droga: 'Wywołanie lokalne', kierunek: 'Wylicza ofertę w kodzie, generuje PDF i zapisuje sumę kontrolną pliku w rejestrze' },
      ],
    },
    // Podstrona /sprzedaz.html, sekcja #wdrozenie-crm („Nowy lead i obsługa CRM z komunikatora zespołu”).
    // REVAGY Agent AI, moduł Agent CRM (D-063). Discovery produkcyjne z 01.12.2026: baza sesji, dziennik operacji CRM,
    // logi wykonania. Nie mieszać z porządkowaniem CRM (LE-00): to osobne wdrożenie, bez wpisu w tym pliku.
    // Liczba wiadomości obejmuje doprecyzowania (nie jest liczbą poleceń); liczba nadawców nie jest liczbą handlowców.
    'sprzedaz-crm': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'lead-i-crm-z-komunikatora',
      dzial: 'sprzedaz',
      sytuacja: null,
      polaczylismy: 'CRM, komunikator zespołu, zapasowy SMS i pulpit czasu reakcji, a do wiadomości głosowych lokalny moduł transkrypcji.',
      dopiski: ['To moduł Agent CRM produktu REVAGY Agent AI.'],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'sprzedaz.html',
      sekcja: 'wdrozenie-crm',
      tytul: 'Nowy lead i obsługa CRM z komunikatora zespołu',
      wynik: [
        'o nowym leadzie z formularza przypisany handlowiec dostaje wiadomość w komunikatorze, a gdy wysyłka się nie uda, SMS',
        'pulpit pokazuje czas reakcji handlowców na nowe leady w podziale na źródła leadów i regiony, a co miesiąc powstaje z niego raport',
        'handlowiec pisze albo nagrywa wiadomość głosową w komunikatorze, a agent zakłada w CRM firmę, osobę, leada albo zadanie z terminem i odpowiada numerem wpisu w CRM',
        'agent uzupełnia tylko puste pola, a przed założeniem firmy sprawdza ją po numerze NIP',
        'wiadomość głosową zamienia na tekst lokalny moduł transkrypcji, zanim agent odczyta polecenie',
        'każdy zapis do CRM ma klucz idempotencji, więc powtórzone polecenie nie tworzy duplikatu, a dziennik zapisuje rodzaj operacji, identyfikator wpisu, status, czas i rodzaj błędu',
        'uprawnienia handlowca sprawdza kod: zmiana opiekuna wpisu wymaga uprawnień administratora, a operacja na wielu wpisach naraz wymaga podglądu i wyraźnego potwierdzenia',
        'komunikator wybrał zespół; obsługa kanału jest oddzielona od operacji w CRM, więc ten sam agent może działać w innym komunikatorze, w czacie na stronie albo w poczcie',
      ],
      takzeNa: [],
      rodzajFirmy: null,
      nazwaSpolki: 'KONO Sp. z o.o.',
      etykietaPowiazania: 'Grupa KONO',
      // Każda liczba ma wiersz w tools/rejestr-twierdzen.json (sp-crm-skala).
      skala: '373 wiadomości w sesjach (także doprecyzowania); w dzienniku operacji 61 utworzonych organizacji, 167 kontaktów, 21 leadów, 7 szans sprzedaży i 567 aktywności; mediana czasu technicznego tury 9,5 s',
      jakMierzone: 'Odczyt bazy sesji, dziennika operacji CRM i logów wykonania (1 grudnia 2026) za okres od pierwszej zachowanej operacji 26 września 2026 do 1 grudnia 2026. Mediana czasu technicznego tury (9,5 s) to przybliżony czas od zapisanej wiadomości do końca tury w logu, policzony na 361 dopasowaniach. To czas techniczny wykonania: nie mierzyliśmy porównawczo czasu pracy ręcznej.',
      cytat: null,
      szczegolyTechniczne: [
        { kategoria: 'Komunikator zespołu', droga: 'Interfejs API / moduł kanału', kierunek: 'Przyjmuje polecenia tekstowe i głosowe, odsyła potwierdzenie z numerem wpisu' },
        { kategoria: 'Lokalny moduł transkrypcji', droga: 'Wywołanie lokalne', kierunek: 'Zamienia wiadomość głosową na tekst przed analizą polecenia' },
        { kategoria: 'System CRM', droga: 'Interfejs API (z kluczem idempotencji i dziennikiem)', kierunek: 'Odczyt po NIP, dopisywanie wyłącznie pustych pól, zapis firm, kontaktów, leadów, notatek i aktywności' },
      ],
    },
    // Podstrona /sprzedaz.html, sekcja #wdrozenie-lead-engine. Lead Engine (D-053, D-060, D-063): deterministyczny
    // potok reguł bez modeli AI, wdrożony w HR KONO. Discovery produkcyjne z 01.12.2026
    // (kono-state/notes/2026-12-01-discovery-lead-engine-i-sprzedaz.md), zgoda właściciela na nazwę i liczby.
    'lead-engine': {
      // Strona /wdrozenia/<slug>.html (#314, D-099): stały adres, dział listy na /wdrozenia.html i teksty opisu przepisane
      // dosłownie ze strony z pełnym opisem (D-034). Pole null: szablon pomija sekcję.
      slug: 'lead-engine-nocny-potok-leadow',
      dzial: 'sprzedaz',
      sytuacja: 'Handlowcy sami przeglądali portale z ogłoszeniami i sprawdzali firmy w rejestrach. Przy ok. 220 ogłoszeniach dziennie codzienne przejrzenie całego rynku nie było wykonalne ręcznie.',
      polaczylismy: 'publiczny portal ofert pracy, portal ogłoszeń, moduły weryfikacji tożsamości firmy, rejestry publiczne firm (REGON, KRS), CRM i komunikator zespołu.',
      dopiski: ['Jak działa: to potok stałych reguł, bez modeli AI. Każdą decyzję, od dopasowania nazwy firmy po przypisanie handlowca, da się odtworzyć z zapisanej reguły.'],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'sprzedaz.html',
      sekcja: 'wdrozenie-lead-engine',
      tytul: 'Lead Engine: nocny potok leadów z ogłoszeń i rejestrów publicznych',
      wynik: [
        'każdej nocy system pobiera nowe ogłoszenia, ustala NIP firmy i uzupełnia dane z rejestrów publicznych, a handlowiec przed 7:00 ma gotowe leady w CRM i poranne podsumowanie w komunikatorze',
        '154 z 159 nocnych uruchomień od 29 czerwca 2026 zakończyło się sukcesem, a w listopadzie 30 na 30 dni',
        'nazwę firmy z ogłoszenia dopasowuje z uwzględnieniem polskiej odmiany i form prawnych, z progiem pewności 0,85; firma bez potwierdzonego NIP-u nie trafia do CRM, tylko do sekcji ręcznej weryfikacji w podsumowaniu',
        'tej samej firmy nie wysyła ponownie przez 30 dni, odrzuca konkurencję według kodów PKD, a istniejącej firmy w CRM nie dubluje: uzupełnia tylko puste pola i nie nadpisuje ręcznych poprawek handlowca',
        'region wyznacza z kodu TERC i według niego przypisuje handlowca; przy błędnej mapie regionów system się nie uruchamia, zamiast zgadywać',
      ],
      takzeNa: [],
      rodzajFirmy: null,
      nazwaSpolki: 'HR KONO',
      etykietaPowiazania: 'Grupa KONO',
      // Każda liczba ma wiersz w tools/rejestr-twierdzen.json (le-skala).
      skala: 'ok. 6 700 ogłoszeń miesięcznie, ok. 1 840 leadów miesięcznie na komunikator zespołu i ok. 830 zweryfikowanych NIP-em leadów miesięcznie do CRM; 8 710 unikalnych firm od 29 czerwca 2026 (3 274 w CRM)',
      jakMierzone: 'Odczyt produkcyjnej bazy systemu w trybie tylko do odczytu (1 grudnia 2026): ogłoszenia i dostawy za okres 1 września–30 listopada 2026; stabilność (154 z 159 uruchomień zakończonych sukcesem, w listopadzie 30 na 30 dni) i liczba unikalnych firm za okres 29 czerwca–1 grudnia 2026; czas dostawy (poniżej 24 h, gotowe przed 7:00) z harmonogramu i dziennika uruchomień.',
      cytat: null,
      szczegolyTechniczne: [
        { kategoria: 'Publiczny portal ofert pracy', droga: 'Interfejs API', kierunek: 'Wysyła nowe ogłoszenia do silnika leadów' },
        { kategoria: 'Portal ogłoszeń', droga: 'Moduł poboru we wspólnym kontrakcie JSON', kierunek: 'Wysyła nowe ogłoszenia do silnika leadów' },
        { kategoria: 'Moduły weryfikacji tożsamości firmy', droga: 'Interfejs API i moduły wymienne z limitem kosztu', kierunek: 'Odbierają nazwę firmy, zwracają zweryfikowany NIP' },
        { kategoria: 'Rejestry publiczne firm (REGON, KRS)', droga: 'Interfejs API', kierunek: 'Zwracają dane rejestrowe, PKD, adres i kapitał' },
        { kategoria: 'System CRM', droga: 'Interfejs API', kierunek: 'Odczyt do kontroli duplikatów, zapis zweryfikowanego leada' },
        { kategoria: 'Komunikator zespołu', droga: 'Interfejs API', kierunek: 'Przyjmuje poranne podsumowanie leadów per handlowiec' },
      ],
    },
    // Projekt AI RevOps dla marketingu i sprzedaży HR KONO (#313): jeden wlot leadów z formularzy reklamowych.
    // Liczby zatwierdził właściciel 21.12.2026 08:39 UTC (zestaw A), podpis 08:50 UTC (Grupa KONO, bez cytatu), pełna nazwa „HR KONO S.A.” od 21.12.2026;
    // karta T-20261221-010. Bez wydatków, kosztu leada, nazw klientów końcowych i osób. Każda liczba ma wiersz
    // w tools/rejestr-twierdzen.json. Czas reakcji handlowców, panel kampanii i treści: brak pomiaru przed/po, nie dopisywać.
    'ads-leady-jeden-wlot': {
      // Strona /wdrozenia/<slug>.html (#314, D-099) jest jedynym miejscem pełnego opisu; /marketing-revops.html bez liczb (D-097).
      slug: 'jeden-wlot-leadow-z-reklam',
      // Duże liczby w scenie strony wdrożenia (rejestr twierdzeń).
      liczby: [
        { wartosc: '227 z 227', opis: 'leadów z reklam zapisanych w ciągu 7 dni' },
        { wartosc: '3,1 min', opis: 'mediana czasu od leada do zapisu w systemie rekrutacyjnym' },
      ],
      dzial: 'marketing',
      sytuacja: 'Każdy formularz reklamowy miał osobne połączenie. Nowy formularz albo jego kopia oznaczały, że leady przestawały docierać bez żadnego alarmu: 54 zgłoszenia z jednej kopii formularza przez 9 dni nie trafiły do zespołu. Leady przenoszono do systemu rekrutacyjnego ręcznie.',
      polaczylismy: 'formularze reklamowe, arkusz kontrolny, system rekrutacyjny i CRM.',
      dopiski: [],
      // Gdzie jest pełny opis i co mówi (D-083): dosłownie ze strony, integracja sprawdza przy buildzie.
      strona: 'wdrozenia/jeden-wlot-leadow-z-reklam.html',
      sekcja: 'wynik',
      tytul: 'Jeden wlot leadów z reklam: 227 z 227 zapisanych',
      wynik: [
        'wszystkie formularze reklamowe mają jeden wlot, więc nowy formularz albo jego kopia nie wymagają nowego połączenia',
        '100 z 100 leadów z reklam w arkuszu w pierwszych 72 godzinach po przełączeniu, bez błędów',
        '227 z 227 leadów z reklam zapisanych w ciągu 7 dni do 3 grudnia 2026',
        'lead kandydata jest w systemie rekrutacyjnym w medianie po 3,1 minuty, bez ręcznego przenoszenia',
      ],
      takzeNa: [],
      rodzajFirmy: null,
      // Pełna nazwa w podpisie: decyzja właściciela 21.12.2026 (porównanie PR 430 i 431); ujawnienie Grupy KONO zostaje.
      nazwaSpolki: 'HR KONO S.A.',
      etykietaPowiazania: 'Grupa KONO',
      skala: null,
      jakMierzone: 'Liczbę leadów odczytano z interfejsu API systemu reklamowego i porównano z wierszami zapisanymi przez automat: w pierwszych 72 godzinach po przełączeniu (16–19 października 2026) i w 7 dniach do 3 grudnia 2026. Czas do systemu rekrutacyjnego zmierzono dla 390 leadów kandydatów z okresu 18 września–17 października 2026, od utworzenia leada do zapisu w systemie rekrutacyjnym.',
      cytat: null,
      szczegolyTechniczne: null,
    },
  },

  // Zdanie ujawnienia pod opisami wdrożeń (raz na stronę, komponent Ujawnienie). Tekst wpisuje właściciel.
  // Fakt właściciela z 26.11.2026: Grupa KONO jest klientem REVAGY (D-055, T-038).
  zdanieUjawnienia: 'Opisy oznaczone „Grupa KONO” pochodzą ze spółek Grupy KONO, która jest klientem REVAGY.',

  // Nagłówek sekcji dowodów na stronie /wdrozenia.html: zdanie o tym, gdzie te wdrożenia były sprawdzone.
  // Mówi o powiązaniu firm, więc tekst wpisuje właściciel, razem ze zdaniem ujawnienia (zdanieUjawnienia).
  // Każda liczba w nagłówku wymaga wiersza w tools/rejestr-twierdzen.json.
  // Bez wartości strona pokazuje nagłówek „Jak czytać te opisy”.
  naglowekDowodow: null,

  // Czy do nagłówka sekcji dowodów wolno dopisać „Wdrażamy także poza nią.”. Ustawia właściciel.
  // Działa tylko razem z naglowekDowodow.
  takzePozaGrupa: false,
};

// Pomocnik: dane jednego wdrożenia albo błąd builda przy literówce w identyfikatorze.
export function wdrozenie(id) {
  const w = DOWODY.wdrozenia[id];
  if (!w) throw new Error(`Opis wdrożenia: brak wpisu „${id}” w src/data/dowody.mjs.`);
  return w;
}

// Pomocnik: czy pod opisami na stronie pokazać zdanie ujawnienia (D-055, T-038). Tylko gdy strona pokazuje
// co najmniej jedną etykietę „Grupa KONO”, czyli gdy któreś z podanych wdrożeń ma taką etykietę powiązania.
// Etykieta nie zależy od zgodaNaWynik: wyłączenie liczby pilotażu nie ukrywa podpisu, więc zdanie zostaje.
// Drugi argument tylko dla testów (tools/tests/ujawnienie.test.cjs).
export function pokazUjawnienie(ids, dane = DOWODY) {
  if (!maWartosc(dane.zdanieUjawnienia)) return false;
  return ids.some((id) => {
    const w = dane.wdrozenia[id];
    if (!w) throw new Error(`Ujawnienie: brak wpisu „${id}” w src/data/dowody.mjs.`);
    return maWartosc(w.etykietaPowiazania) && String(w.etykietaPowiazania).includes('Grupa KONO');
  });
}

// Pomocnik: czy pole ma wartość, którą wolno pokazać.
/**
 * Czy pole właściciela ma wartość (nie null, undefined, false ani pusty tekst).
 * @template T
 * @param {T} v
 * @returns {v is Exclude<T, null | undefined | false>}
 */
export const maWartosc = (v) => v !== null && v !== undefined && v !== false && !(typeof v === 'string' && !v.trim());

// ——— Strony wdrożeń /wdrozenia/<slug>.html i lista na /wdrozenia.html (#314, D-099) ———

// Działy listy na /wdrozenia.html w kolejności wyświetlania: klucz pola `dzial`, nazwa, kotwica filtra i strona działu.
export const DZIALY_WDROZEN = [
  { klucz: 'sprzedaz', nazwa: 'Sprzedaż', kotwica: 'dzial-sprzedaz', strona: '/sprzedaz.html' },
  { klucz: 'marketing', nazwa: 'Marketing i RevOps', kotwica: 'dzial-marketing', strona: '/marketing-revops.html' },
  { klucz: 'kadry', nazwa: 'Kadry i płace', kotwica: 'dzial-kadry', strona: '/kadry-i-place.html' },
  { klucz: 'finanse', nazwa: 'Finanse i zarząd', kotwica: 'dzial-finanse', strona: '/finanse.html' },
  { klucz: 'produkcja', nazwa: 'Produkcja i logistyka', kotwica: 'dzial-produkcja', strona: '/produkcja-i-logistyka.html' },
];

/** Adres strony wdrożenia od / (np. '/wdrozenia/umowy-bez-przepisywania.html'). */
export const adresWdrozenia = (w) => `/wdrozenia/${w.slug}.html`;

/** Czy wynik wolno pokazać: opis z polem zgodaNaWynik pokazuje go tylko przy wartości true (D-034). */
export const pokazWynik = (w) => !('zgodaNaWynik' in w) || w.zgodaNaWynik === true;

/**
 * Czy strona wdrożenia ma komplet treści do indeksowania (plan #314): sytuacja przed, wynik i „Jak mierzone”.
 * Bez kompletu strona ma noindex (nie trafia do mapy witryny ani llms.txt), dopóki właściciel nie dopisze pola.
 */
export const kompletnyOpis = (w) => maWartosc(w.sytuacja) && pokazWynik(w) && Array.isArray(w.wynik) && w.wynik.length > 0
  && maWartosc(w.jakMierzone);

/**
 * Oszczędność czasu w złotych (D-107): osiągnięta korzyść i kwota ze wzorem oraz stawkami.
 * Składniki: raporty działów (dzialy, dniRoboczych, menedzer, wspolpracownicy) jeden zespół (osob, godzinTygodniowo, tygodni, stawka)
 * albo powtarzany raport (raportowRocznie, godzinNaRaport, stawka).
 * @typedef {{ dzialy: number, dniRoboczych: number, menedzer: { minutDziennie: number, stawka: number },
 *   wspolpracownicy: { osob: number, minutDziennie: number, stawka: number } }} CzasDzialow
 * @typedef {{ osob: number, godzinTygodniowo: number, tygodni: number, stawka: number }} CzasZespolu
 *   (godzinTygodniowo na osobę; przy osob: 1 to godziny całego działu)
 * @typedef {{ raportowRocznie: number, godzinNaRaport: number, stawka: number }} CzasRaportu
 * @typedef {{ kwota: string, opis: string, korzysc: string, wyliczenie: string, zakres: string | null } & (CzasDzialow | CzasZespolu | CzasRaportu)} WartoscCzasu
 */

/**
 * Opis wdrożenia z kluczem (pola jak w DOWODY.wdrozenia; pola opcjonalne mają tylko niektóre opisy).
 * @typedef {(typeof DOWODY.wdrozenia)[keyof typeof DOWODY.wdrozenia] & {
 *   id: string, aktualizacja?: string, wartoscCzasu?: WartoscCzasu, naglowek?: string, rodzajFirmy?: string | null, liczby?: { wartosc: string, opis: string }[], zgodaNaWynik?: boolean
 * }} Wdrozenie
 */

/**
 * Wszystkie wdrożenia z kluczem, w kolejności działów (DZIALY_WDROZEN), a w dziale w kolejności pliku.
 * Błąd builda przy powtórzonym slugu albo nieznanym dziale.
 * @param {typeof DOWODY} [dane]
 * @returns {Wdrozenie[]}
 */
export function listaWdrozen(dane = DOWODY) {
  const lista = Object.entries(dane.wdrozenia).map(([id, w]) => ({ id, ...w }));
  const slugi = new Set();
  for (const w of lista) {
    if (typeof w.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(w.slug)) throw new Error(`Opis wdrożenia „${w.id}”: niepoprawny slug „${w.slug}”.`);
    if (slugi.has(w.slug)) throw new Error(`Opis wdrożenia „${w.id}”: powtórzony slug „${w.slug}”.`);
    slugi.add(w.slug);
    if (!DZIALY_WDROZEN.some((d) => d.klucz === w.dzial)) throw new Error(`Opis wdrożenia „${w.id}”: nieznany dział „${w.dzial}”.`);
  }
  const kolejnosc = (w) => DZIALY_WDROZEN.findIndex((d) => d.klucz === w.dzial);
  return lista.map((w, i) => ({ w, i })).sort((a, b) => kolejnosc(a.w) - kolejnosc(b.w) || a.i - b.i).map((x) => x.w);
}
