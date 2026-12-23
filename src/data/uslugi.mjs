// Opisy usług do danych strukturalnych (Service) z jednego miejsca (T-047).
// Poradniki (od T-20261204-012 wpisy /wiedza/<slug>.html) mają węzeł BlogPosting, nie Service (L11).
// Czytają je podstrony (właściwość `usluga` układu PodstronaLayout → węzeł Service z @id <adres>#usluga)
// oraz strona główna (Organization.hasOfferCatalog → OfferCatalog z tymi samymi węzłami Service),
// dzięki czemu nazwa i opis usługi są identyczne w obu miejscach grafu encji.
// Kluczem jest nazwa pliku podstrony. Każda liczba w opisie wymaga wpisu w tools/rejestr-twierdzen.json.
// Nazw własnych systemów tu nie ma (D-033): tylko kategorie.
// Pole `oferty` (tylko /dla-firm.html): Service.offers z cenami z src/data/oferta.mjs (D-090, #362).

import { MARKA } from '../config/marka.mjs';
import { ofertyDlaFirm } from './oferta.mjs';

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
    nazwa: 'Automatyzacja procesów i wdrożenia AI dla firm od 50 do 250 osób',
    opis: 'Łączenie systemów, na których firma już pracuje, i automatyzacja powtarzalnej pracy w sprzedaży, finansach, obsłudze klienta, marketingu, logistyce i HR. Pakiety Start i Scale, a na początek bezpłatna konsultacja jednego procesu.',
    rodzaj: 'Automatyzacja procesów',
    oferty: ofertyDlaFirm(new URL('dla-firm.html', MARKA.url).href),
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
  // T-052: REVAGY Agent AI (D-060, D-063), moduły Agent CRM i Agent Ofert. Bez nazw komunikatorów, CRM
  // i dostawców modeli AI (D-033, D-059). Ta sama nazwa i opis w Service na /agenci-ai.html i w OfferCatalog strony głównej.
  'agenci-ai.html': {
    nazwa: 'REVAGY Agent AI: wdrożenie agentów AI dla firm',
    opis: 'Agenci AI, którzy na podstawie wiadomości pracowników w komunikatorze zespołu wykonują ustalone kroki w CRM i kalkulatorze ofertowym: moduły Agent CRM i Agent Ofert. Uprawnień, zapisów i cen pilnuje kod, każda operacja trafia do dziennika, a decyzje zostają u ludzi.',
    rodzaj: 'Agenci AI',
  },
  // Lead Engine (D-053, D-063, #366): potok stałych reguł bez modeli AI. Bez nazw systemów, tylko kategorie (D-033).
  'lead-engine.html': {
    nazwa: 'Lead Engine: leady B2B z ogłoszeń i rejestrów publicznych',
    opis: 'Nocny potok stałych reguł, bez modeli AI: wyłapuje świeże sygnały zakupowe w ogłoszeniach, ustala NIP firmy, uzupełnia dane z rejestrów publicznych, odrzuca powtórzenia i konkurencję, przypisuje handlowca według regionu i przekazuje zweryfikowanego leada do CRM i komunikatora zespołu.',
    rodzaj: 'Pozyskiwanie leadów B2B',
  },
  // #367 (T-20261219-367): dział obsługi klienta. Bez liczb (brak wdrożeń w src/data/dowody.mjs) i bez nazw systemów (D-033).
  'obsluga-klienta.html': {
    nazwa: 'Automatyzacja obsługi klienta',
    opis: 'Automatyzacja odpowiedzi o status zamówień i dostaw, przyjmowania reklamacji z kompletem danych i przekazywania spraw do człowieka z pełnym kontekstem. Dane pochodzą z systemów, na których firma już pracuje, a decyzje w sprawach klientów zostają w zespole obsługi.',
    rodzaj: 'Automatyzacja procesów',
  },
  // #312 (T-20261219-312, D-097): dział marketingu i RevOps. Bez liczb i bez nazw systemów (D-033).
  'marketing-revops.html': {
    nazwa: 'Automatyzacja marketingu i RevOps',
    opis: 'Jeden wlot leadów z formularzy, reklam i poczty do CRM, pomiar kampanii do leada sprzedażowego, kontrola czasu reakcji na leady i treści z akceptacją człowieka. Warstwę wizualną (grafiki, rolki, filmy) robi SPOTKAJ STUDIO, zespół REVAGY. Systemy zostają, decyzje o budżecie i publikacji zostają w zespole.',
    rodzaj: 'Automatyzacja procesów',
  },
  // T-20261223-050 (D-104): strona dla zarządu. Poza KATALOG_OFERT, bo strona główna zostaje bez zmian.
  'wycieki-pieniedzy.html': {
    nazwa: 'Szukanie wycieków pieniędzy w danych firmy',
    opis: 'Połączenie danych z systemów, na których firma już pracuje, w jeden ekran zarządu. AI wskazuje miejsca, w których dane się nie zgadzają, kwoty liczą sprawdzalne reguły, a decyzje zostają w zarządzie.',
    rodzaj: 'Automatyzacja procesów',
  },
};

// Podstrony ofertowe w katalogu ofert strony głównej (OfferCatalog), w kolejności od usługi wejściowej.
// Poradniki, opisy wdrożeń i strona o bezpieczeństwie nie są osobnymi usługami, więc ich tu nie ma.
export const KATALOG_OFERT = [
  'integracja-systemow.html',
  'dla-firm.html',
  'agenci-ai.html',
  'lead-engine.html',
  'sprzedaz.html',
  'finanse.html',
  'kadry-i-place.html',
  'marketing-revops.html',
  'obsluga-klienta.html',
  'produkcja-i-logistyka.html',
];

export function usluga(plik) {
  const u = USLUGI[plik];
  if (!u) throw new Error(`Usługi: brak opisu usługi dla „${plik}” w src/data/uslugi.mjs.`);
  return u;
}
