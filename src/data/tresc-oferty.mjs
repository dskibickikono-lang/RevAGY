// Zdania oferty, które stoją na stronach i w plikach dla agentów (#108): jedno źródło prawdy.
// Strony renderują z tych stałych listy pakietów, kroki współpracy, zasady, drogi łączenia, tabelę pilota, etykiety
// kalkulatora i zdania segmentu; integrations/agentic-web.mjs składa z nich facts.json i offerings.json.
// Pola „strona” i „kotwica” wskazują miejsce na stronie (pole „zrodlo” w plikach dla agentów).
// Tekstów, których strona nie może zaimportować (wpisy bloga w Markdown), pilnuje kontrola cytatów przy buildzie
// (sprawdzCytaty w integrations/agentic-web.mjs): każde zdanie musi stać w <main> wskazanej strony.
// Zmiana zdania tutaj zmienia stronę i pliki dla agentów naraz. Liczby w zdaniach wymagają wierszy w
// tools/rejestr-twierdzen.json (pole „rejestr”). Plik .mjs bez zależności spoza repozytorium.

import { OFERTA } from './oferta.mjs';

// Kwota audytu i liczba dni z src/data/oferta.mjs (#107): po zmianie wartości kontrola cytatów przy buildzie
// wskaże każdą stronę, na której zdanie nadal ma starą wartość.

// Warunki oferty. „rejestr”: wiersze tools/rejestr-twierdzen.json, które pokrywają liczby w zdaniu.
export const WARUNKI_OFERTY = [
  {
    id: 'konsultacja',
    nazwa: 'Bezpłatna konsultacja jednego procesu',
    tekst: 'Konsultacja jednego procesu trwa 25 minut i jest bezpłatna. Dostajecie po niej jednostronicową kartę procesu.',
    strona: 'index.html', kotwica: 'faq',
    rejestr: ['konsultacja-czas'], decyzje: ['D-019', 'D-023'],
  },
  {
    id: 'audyt',
    nazwa: 'Płatny audyt procesu',
    tekst: `Audyt procesu trwa 3–5 dni roboczych, kosztuje ${OFERTA.kwotaAudytu}, jest w całości wliczany we wdrożenie i daje pełny zwrot przy rezygnacji do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty.`,
    strona: 'wiedza/jak-wybrac-pierwszy-proces.html', kotwica: 'co-dzieje-się-po-karcie',
    rejestr: ['audyt-czas', 'audyt-cena', 'audyt-zwrot-do-wizyty'], decyzje: ['D-019', 'D-028', 'D-077'],
  },
  {
    id: 'pierwsza-automatyzacja',
    nazwa: 'Pierwsza automatyzacja',
    tekst: `Pierwsza integracja albo automatyzacja działa w ${OFERTA.dniPierwszejAutomatyzacji} od dnia, w którym mamy dostęp do systemów.`,
    strona: 'wiedza/jak-wybrac-pierwszy-proces.html', kotwica: 'co-dzieje-się-po-karcie',
    rejestr: ['wdrozenie-czas'], decyzje: ['D-025'],
  },
  {
    id: 'cena-wdrozenia',
    nazwa: 'Cena wdrożenia po audycie',
    tekst: 'Cena wdrożenia jest stała: podajemy ją po audycie, przed podpisaniem umowy, i nie rośnie w trakcie prac.',
    strona: 'kadry-i-place.html', kotwica: 'pytania',
    rejestr: [], decyzje: ['D-041'],
  },
];

// Do kogo kierujemy ofertę — brzmienie ze stron (D-016, D-044, D-071: firmy 50–250 osób).
export const SEGMENT = {
  firmy: {
    zakres: '50–250 osób',
    tekst: 'Automatyzacja dla firmy od 50 do 250 osób. Zaczynasz od jednego procesu.',
    strona: 'dla-firm.html', kotwica: 'wstep',
    rejestr: ['segment-firmy', 'df-segment-od-50-do-250'], decyzje: ['D-016', 'D-071'],
  },
  kadryIPlace: {
    zakres: '50–250 osób',
    tekst: 'Dla kierownika kadr i płac, dyrektora personalnego i właściciela firmy, która zatrudnia 50–250 osób.',
    strona: 'kadry-i-place.html', kotwica: 'wstep',
    rejestr: ['kp-segment-firmy'], decyzje: ['D-044', 'D-045'],
  },
  produkcjaILogistyka: {
    tekst: 'Dla zakładów produkcyjnych i firm logistycznych mamy osobny tor. Zaczyna się od płatnego pilota z kryterium sukcesu ustalonym przed startem, a cenę pakietu podajemy po pilocie.',
    strona: 'dla-firm.html', kotwica: 'enterprise',
    rejestr: [], decyzje: ['D-016', 'D-030'],
  },
};

export const ZASADY = [
  {
    id: 'czlowiek-zatwierdza-wyjatki',
    nazwa: 'Człowiek zatwierdza wyjątki',
    tekst: 'Ustalacie progi, powyżej których agent prosi o decyzję: kwota, rabat, nowy kontrahent, nietypowa treść.',
    strona: 'index.html', kotwica: 'bezpieczenstwo',
  },
  {
    id: 'dziennik-dzialan',
    nazwa: 'Pełny dziennik działań',
    tekst: 'Każde działanie automatu ma wpis: co zrobił, na jakich danych i kiedy. Przydaje się przy audycie i reklamacji.',
    strona: 'index.html', kotwica: 'bezpieczenstwo',
  },
];

export const DROGI_LACZENIA = {
  tekst: 'Są trzy drogi: interfejs API, wymiana plików albo dostęp do bazy danych za zgodą dostawcy.',
  strona: 'integracja-systemow.html', kotwica: 'drogi',
  drogi: [
    { nazwa: 'Interfejs API', kiedy: 'System udostępnia interfejs dla innych programów', warunek: 'Dostęp nadany przez administratora albo dostawcę', ograniczenie: 'Limity zapytań i zmiany wersji po stronie dostawcy' },
    { nazwa: 'Wymiana plików', kiedy: 'System eksportuje i importuje pliki', warunek: 'Stały format i harmonogram', ograniczenie: 'Dane docierają przy kolejnym przebiegu, nie natychmiast' },
    { nazwa: 'Dostęp do bazy danych', kiedy: 'Nie ma interfejsu ani eksportu', warunek: 'Pisemna zgoda dostawcy i licencja, która na to pozwala', ograniczenie: 'Tylko odczyt. Zapis wyłącznie drogą wspieraną przez dostawcę' },
  ],
};

// Kalkulator ze strony głównej: etykiety, suwaki i wartości domyślne (stawka domyślna: D-024). Strona renderuje z nich
// pola formularza; wzór i stałe są w tools/mcp-revagy/definicje.mjs i public/assets/js/app.js.
export const KALKULATOR_STRONY = {
  strona: 'index.html', kotwica: 'kalkulator',
  nota: 'Wynik to szacunek, dokładne liczby ustalamy w audycie.',
  wzorNaStronie: 'Wzór: osoby × godziny × 4,33 tygodnia × udział automatyzacji. Etat liczony jako 160 h miesięcznie.',
  parametry: {
    osoby: { etykieta: 'Osoby wykonujące powtarzalne zadania', jednostka: 'osoby', min: 1, max: 60, krok: 1, domyslnie: 8 },
    godziny: { etykieta: 'Godziny tygodniowo na osobę', jednostka: 'h tygodniowo na osobę', min: 1, max: 30, krok: 1, domyslnie: 6 },
    stawka: { etykieta: 'Koszt godziny pracy', jednostka: 'zł za godzinę', min: 40, max: 250, krok: 5, domyslnie: 65 },
    udzial: { etykieta: 'Jaką część tej pracy automatyzujemy', jednostka: 'ułamek', dozwolone: [0.4, 0.6, 0.8], domyslnie: 0.6 },
  },
};

// Pakiety ze strony głównej (sekcja #pakiety). Ceny „od” wdrożenia i opieki Start i Scale z src/data/oferta.mjs,
// tak jak w kaflach strony głównej i /dla-firm.html (D-072, D-076). Oznaczenia popularności pakietu nie przenosimy.
export const PAKIETY = {
  strona: 'index.html', kotwica: 'pakiety',
  tekst: 'Ceny „od”, wszystkie netto. Stałą cenę wdrożenia podajemy po audycie, bo zależy od liczby procesów i systemów.',
  szczegoly: { strona: 'dla-firm.html', kotwica: 'pakiety' },
  modele: ['Wdrożenie', 'Stała opieka'],
  lista: [
    {
      nazwa: 'Start',
      dlaKogo: 'Dla firm, które chcą sprawdzić automatyzację na jednym procesie.',
      cenaZOferty: 'cenaStartOd',
      cenaOpiekiZOferty: 'cenaOpiekiStartOd',
      wdrozenie: ['Audyt jednego obszaru', '1 proces zautomatyzowany od początku do końca', 'Do 3 integracji', 'Szkolenie zespołu'],
      // Tylko /dla-firm.html: punkty dopisane na końcu listy „Wdrożenie” (bez nich lista jak na stronie głównej).
      dodatkiDlaFirm: ['Dokumentacja i testy'],
      stalaOpieka: ['Monitoring przepływów w dni robocze', 'Poprawki i drobne zmiany', 'Raport kwartalny', 'Czas reakcji zapisany w umowie'],
    },
    {
      nazwa: 'Scale',
      dlaKogo: 'Dla zespołów, które chcą zautomatyzować cały dział.',
      cenaZOferty: 'cenaScaleOd',
      cenaOpiekiZOferty: 'cenaOpiekiScaleOd',
      // Tylko /dla-firm.html: fraza na końcu punktu listy „Wdrożenie” staje się odnośnikiem.
      odnosnikiDlaFirm: [{ fraza: 'agent AI', adres: '/agenci-ai.html' }],
      wdrozenie: ['Audyt działu z mapą procesów', 'Do 5 procesów i agent AI', 'Integracje CRM, ERP i poczty', 'Pulpit zarządczy', 'Sprinty co 2 tygodnie'],
      stalaOpieka: ['Monitoring przepływów z alertami', 'Rozwój: nowe przepływy co miesiąc', 'Raport miesięczny z liczbami', 'Krótszy czas reakcji, zapisany w umowie', 'Stały opiekun'],
    },
    {
      nazwa: 'Enterprise',
      dlaKogo: 'Dla organizacji z wieloma spółkami, działami i systemami.',
      cena: 'Wycena indywidualna',
      odnosnik: { tekst: 'Pilot dla produkcji i logistyki', strona: 'produkcja-i-logistyka.html' },
      wdrozenie: ['Audyt całej organizacji', 'Program wdrożeń z kamieniami milowymi', 'Agenci AI na własnych danych', 'Wdrożenie w Waszej chmurze', 'Przegląd bezpieczeństwa'],
      stalaOpieka: ['Monitoring w zakresie ustalonym w umowie', 'Dedykowany zespół', 'Gwarantowane czasy reakcji w umowie', 'Kwartalny przegląd z zarządem', 'Testy po każdej zmianie systemów'],
    },
  ],
};

// Kolejność współpracy (D-019) ze strony „Dla firm”, sekcja „Cztery kroki od rozmowy do działającej automatyzacji”.
export const SCIEZKA_WSPOLPRACY = {
  strona: 'dla-firm.html', kotwica: 'jak-zaczac',
  naglowek: 'Cztery kroki od rozmowy do działającej automatyzacji',
  kroki: [
    { nazwa: 'Konsultacja', tekst: 'Bezpłatna konsultacja jednego procesu trwa 25 minut, a po niej dostajesz jednostronicową kartę procesu, która zostaje u Ciebie.' },
    { nazwa: 'Audyt', tekst: `Audyt procesu: 3–5 dni roboczych, ${OFERTA.kwotaAudytu} w całości wliczone w cenę wdrożenia, pełny zwrot przy rezygnacji do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty. Rezultat: raport z zakresem i ceną wdrożenia.` },
    { nazwa: 'Wdrożenie', tekst: `Pierwsza integracja albo automatyzacja działa w ${OFERTA.dniPierwszejAutomatyzacji} od dnia, w którym mamy dostęp do Twoich systemów. Rezultat: działający przepływ między systemami.` },
    { nazwa: 'Opieka', tekst: 'Monitorujemy przepływy po wdrożeniu, a zakres monitoringu i czas reakcji zapisujemy w umowie. Rezultat: stały monitoring i raport z jego działania.' },
  ],
};

// Tor produkcja i logistyka: płatny pilot z kryterium sukcesu (D-016, D-030), strona /produkcja-i-logistyka.html.
// Wiersz „Cena” powstaje z src/data/oferta.mjs tak samo jak na stronie.
export const PILOT = {
  strona: 'produkcja-i-logistyka.html', kotwica: 'pilot',
  tekst: 'W zakładzie produkcyjnym albo magazynie zaczynamy od płatnego pilota na jednej linii albo jednej zmianie. Kryterium sukcesu zapisujemy przed startem, a cena pilota jest stała.',
  pilot: [
    { parametr: 'Czas', ustalenie: '14 dni' },
    { parametr: 'Zakres', ustalenie: 'Jedna linia albo jedna zmiana. Jeden proces, na przykład raport zmianowy albo przepływ danych z hali do systemu ERP.' },
    { parametr: 'Kryterium sukcesu', ustalenie: 'Ustalone z Wami i zapisane w umowie przed startem.' },
    { parametr: 'Cena', zOferty: true },
    { parametr: 'Dane', ustalenie: 'Umowę powierzenia podpisujemy przed startem prac. Integracja dostaje minimalny zakres dostępu.' },
    { parametr: 'Po pilocie', ustalenie: 'Oceniamy wynik według kryterium. Jeśli chcecie iść dalej, podajemy cenę pakietu.' },
  ],
  nieObejmuje: 'więcej niż jednej linii albo zmiany, wymiany systemów, pracy bez dostępu do systemów, których dotyczy proces.',
  poPilocie: 'Cenę pakietu podajemy po pilocie, gdy znamy wynik i zakres dalszej pracy.',
};

/** Warunek oferty po identyfikatorze (strony wstawiają jego zdanie do swoich tekstów). */
export function warunek(id, warunki = WARUNKI_OFERTY) {
  const w = warunki.find((x) => x.id === id);
  if (!w) throw new Error(`tresc-oferty: nie ma warunku „${id}”`);
  return w;
}

/** Punkty listy „Wdrożenie” pakietu na /dla-firm.html: lista ze strony głównej i dodatki tej strony. */
export const wdrozenieDlaFirm = (pakiet) => [...pakiet.wdrozenie, ...(pakiet.dodatkiDlaFirm || [])];

/** Pakiet po nazwie (Start, Scale, Enterprise). */
export function pakiet(nazwa, pakiety = PAKIETY) {
  const p = pakiety.lista.find((x) => x.nazwa === nazwa);
  if (!p) throw new Error(`tresc-oferty: nie ma pakietu „${nazwa}”`);
  return p;
}
