// Opisy usług do danych strukturalnych (Service) z jednego miejsca (T-047).
// Czytają je podstrony (właściwość `usluga` układu PodstronaLayout → węzeł Service z @id <adres>#usluga)
// oraz strona główna (Organization.hasOfferCatalog → OfferCatalog z tymi samymi węzłami Service),
// dzięki czemu nazwa i opis usługi są identyczne w obu miejscach grafu encji.
// Kluczem jest nazwa pliku podstrony. Każda liczba w opisie wymaga wpisu w tools/rejestr-twierdzen.json.
// Nazw własnych systemów tu nie ma (D-033): tylko kategorie.

export const USLUGI = {
  'integracja-systemow.html': {
    nazwa: 'Integracja systemów bez przepisywania danych',
    opis: 'Łączenie systemów, na których firma już pracuje, przez interfejs API, wymianę plików albo dostęp do bazy danych za zgodą dostawcy. Dane przechodzą kontrolę przed zapisem, a każdy zapis trafia do dziennika.',
    rodzaj: 'Integracja systemów',
  },
  'wdrozenia.html': {
    nazwa: 'Automatyzacja procesów i integracja systemów firmy',
    opis: 'Automatyzacja procesów i łączenie systemów, na których firma już pracuje: dane z umów, raportów, terminów i zgłoszeń trafiają tam, gdzie mają trafić, bez ręcznego przepisywania.',
  },
  'dla-firm.html': {
    nazwa: 'Automatyzacja procesów i wdrożenia AI dla firm od 5 do 250 osób',
    opis: 'Łączenie systemów, na których firma już pracuje, i automatyzacja powtarzalnej pracy w sprzedaży, finansach, obsłudze klienta, marketingu, logistyce i HR. Pakiety Start i Scale, a na początek bezpłatna konsultacja jednego procesu.',
    rodzaj: 'Automatyzacja procesów',
  },
  'dane-i-bezpieczenstwo.html': {
    nazwa: 'Bezpieczeństwo danych we wdrożeniach automatyzacji i integracji systemów',
    opis: 'Każda integracja dostaje minimalny zakres dostępu, każdy zapis ma wpis w dzienniku, a wyjątki zatwierdza osoba po stronie klienta. Umowę powierzenia podpisujemy przed startem prac i wskazujemy w niej miejsce przetwarzania danych.',
  },
  'produkcja-i-logistyka.html': {
    nazwa: 'Pilot automatyzacji raportowania i przepływu danych w produkcji i logistyce',
    opis: 'Płatny pilot na jednej linii albo jednej zmianie: 14 dni, jeden proces, kryterium sukcesu zapisane w umowie przed startem i stała cena. Cenę pakietu podajemy po pilocie.',
    rodzaj: 'Pilot automatyzacji',
  },
  'finanse.html': {
    nazwa: 'Automatyzacja procesów w dziale finansów',
    opis: 'Automatyzacja obiegu faktur kosztowych, przypomnień o należnościach i uzgodnień z bankiem. Dane trafiają do programu księgowego bez przepisywania, a akceptacja i wyjątki zostają po stronie klienta.',
    rodzaj: 'Automatyzacja procesów',
  },
  'kadry-i-place.html': {
    nazwa: 'Automatyzacja przepływu danych do kadr i płac',
    opis: 'Godziny, premie i dane z umów trafiają z arkuszy albo z systemu HR do programu kadrowo-płacowego bez ręcznego wpisywania. Dane przechodzą kontrolę przed zapisem, a wyjątki zatwierdza osoba po stronie klienta.',
    rodzaj: 'Automatyzacja procesów',
  },
  'sprzedaz.html': {
    nazwa: 'Automatyzacja procesów w dziale sprzedaży',
    opis: 'Automatyzacja kwalifikacji zapytań, przygotowania ofert i follow-upów. Dane trafiają do CRM bez przepisywania, a rozmowa z klientem, cena i akceptacja oferty zostają w zespole sprzedaży.',
    rodzaj: 'Automatyzacja procesów',
  },
  'porownanie-rozwiazan.html': {
    nazwa: 'Integracja systemów i automatyzacja procesów',
    opis: 'Łączenie systemów, na których firma już pracuje, przez interfejs API, wymianę plików albo dostęp do bazy danych za zgodą dostawcy, zamiast ręcznego przepisywania danych i wymiany systemów.',
  },
  'jak-wybrac-pierwszy-proces.html': {
    nazwa: 'Konsultacja jednego procesu',
    opis: 'Bezpłatna konsultacja jednego procesu, 25 minut. Po niej jednostronicowa karta procesu z metryką bazową, możliwą drogą łączenia i zakresem pierwszego kroku, która zostaje u klienta.',
  },
};

// Podstrony ofertowe w katalogu ofert strony głównej (OfferCatalog), w kolejności od usługi wejściowej.
// Poradniki, opisy wdrożeń i strona o bezpieczeństwie nie są osobnymi usługami, więc ich tu nie ma.
export const KATALOG_OFERT = [
  'integracja-systemow.html',
  'dla-firm.html',
  'sprzedaz.html',
  'finanse.html',
  'kadry-i-place.html',
  'produkcja-i-logistyka.html',
];

export function usluga(plik) {
  const u = USLUGI[plik];
  if (!u) throw new Error(`Usługi: brak opisu usługi dla „${plik}” w src/data/uslugi.mjs.`);
  return u;
}
