// Integracja Astro: po buildzie zapisuje pliki dla agentów AI i narzędzi CLI/IDE (T-048):
//   dist/api-static/facts.json        — dane firmy, warunki oferty, zasady, kalkulator zwrotu,
//   dist/api-static/offerings.json    — usługi z podstron, pakiety, ścieżka współpracy, tor produkcja i logistyka,
//   dist/api-static/case-studies.json — wszystkie opisy wdrożeń z src/data/dowody.mjs, ze stroną, tytułem i wynikiem (D-083),
//                                       i ujawnienie (D-055),
//   dist/.well-known/agent.json       — karta agenta w stylu A2A: katalog statyczny tylko do odczytu i akcja
//                                       „przygotuj zgłoszenie” (odnośnik do wypełnionego formularza, wysyła człowiek, D-081),
//   dist/.well-known/mcp.json         — manifest lokalnego serwera MCP (tools/mcp-revagy) i zasobów statycznych,
//   dist/openapi.json                 — OpenAPI 3.1 dla wszystkich powyższych adresów GET i luster Markdown.
// Blog /wiedza/ (T-20261204-007, #108): offerings.json dostaje pole „wiedza” z listą wpisów (tytuł, opis, adres, klaster,
// daty, lustro), czytaną z danych strukturalnych zbudowanych stron wpisów, czyli z kolekcji „wiedza” — bez ręcznej
// kopii treści w tym pliku. Bez opublikowanych wpisów pliki są takie jak przed blogiem.
//
// Zasady:
// - Treść pochodzi ze źródeł prawdy strony: src/config/marka.mjs, src/data/*.mjs, gotowe strony w dist/
//   (dane strukturalne WebPage i Service podstron) oraz zdania przepisane dosłownie ze stron (stałe niżej).
//   Każde przepisane zdanie ma wskazaną stronę; przy buildzie integracja sprawdza, że nadal jest na tej stronie
//   (sprawdzCytaty), a testy tools/tests/agentic-web.test.cjs — że jest w src/pages.
// - Data modyfikacji to największy <lastmod> z dist/sitemap.xml. Bez bieżącego czasu i losowości:
//   dwa buildy z tych samych źródeł dają identyczne bajty.
// - Funkcje budujące są czyste i przyjmują dane jako argumenty (domyślnie źródła prawdy), żeby testy
//   mogły podać własne dane bez builda.
// Bez zależności zewnętrznych.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKA } from '../src/config/marka.mjs';
import { DOWODY, maWartosc } from '../src/data/dowody.mjs';
import { jestDataKalendarzowa } from '../src/config/daty.mjs';
import { OFERTA, cenaPakietu, zKropka, BEZ_CENY_PILOTA } from '../src/data/oferta.mjs';
import { dekoduj, jestWiedza, SCIEZKA_RSS } from './llms-txt.mjs';
import { STALE_ROI, WERSJA_PROTOKOLU, obliczRoi, definicjeNarzedzi } from '../tools/mcp-revagy/definicje.mjs';

export const REPOZYTORIUM = 'https://github.com/dskibickikono-lang/RevAGY';

export const PLIKI = {
  fakty: 'api-static/facts.json',
  oferta: 'api-static/offerings.json',
  wdrozenia: 'api-static/case-studies.json',
  agent: '.well-known/agent.json',
  mcp: '.well-known/mcp.json',
  openapi: 'openapi.json',
};

// Akcja „przygotuj zgłoszenie” (D-081, R1A): agent składa odnośnik do formularza kontaktowego z parametrami, formularz
// otwiera się wypełniony, a wysyła go zawsze człowiek (Turnstile i informacja o danych bez zmian). Bez punktu końcowego.
// Wartości muszą zgadzać się z src/config/kontakt.ts (TEMATY_KONTAKTU, SKALE_KONTAKTU); pilnuje tego test
// tools/tests/agentic-web.test.cjs. Odczyt parametrów w formularzu: tor T3 (public/assets/js/kontakt.js).
// Zapisy liczb jak w tools/rejestr-twierdzen.json (agent-zgloszenie-*): „wielkosc=50-250”,
// „1-49, 50-250, 251-1000, 1001-plus”, „do 500 znaków”.
export const ZGLOSZENIE = {
  strona: 'kontakt.html',
  parametry: {
    temat: ['audyt', 'wdrozenie', 'kalkulator-roi', 'inne'],
    wielkosc: ['1-49', '50-250', '251-1000', '1001-plus'],
    procesMaksZnakow: 500,
  },
  przyklad: 'kontakt.html?temat=audyt&wielkosc=50-250&proces=Faktury+kosztowe+przepisywane+do+ERP',
  opis: 'Przygotuj zgłoszenie: złóż odnośnik do formularza kontaktowego z parametrami temat (audyt, wdrozenie, kalkulator-roi albo inne), wielkosc (wielkość firmy: 1-49, 50-250, 251-1000, 1001-plus) i proces (krótki opis procesu, do 500 znaków, zakodowany jak parametr adresu). Formularz otwiera się wypełniony, a parametry trafiają do pól jako zwykły tekst. Wysyła zawsze człowiek: sprawdza dane, czyta informację o przetwarzaniu danych i sam klika „Wyślij”. Formularz nigdy nie wysyła się sam, a agent nie ma punktu końcowego do wysyłania zgłoszeń.',
};

// Lista plików dla agentów w llms.txt (sekcja „Dla agentów i narzędzi”, integrations/llms-txt.mjs).
// Ostatni wiersz to akcja „przygotuj zgłoszenie” (D-081).
export const ZASOBY_AGENTOW = [
  { tytul: 'Fakty o firmie i warunki oferty (JSON)', sciezka: PLIKI.fakty },
  { tytul: 'Usługi, pakiety i tor produkcja i logistyka (JSON)', sciezka: PLIKI.oferta },
  { tytul: 'Opisy wdrożeń z metodą pomiaru (JSON)', sciezka: PLIKI.wdrozenia },
  { tytul: 'Opis statycznych adresów (OpenAPI 3.1)', sciezka: PLIKI.openapi },
  { tytul: 'Karta agenta (katalog tylko do odczytu)', sciezka: PLIKI.agent },
  { tytul: 'Manifest serwera MCP i zasobów', sciezka: PLIKI.mcp },
  // Wiersz akcji wskazuje kartę agenta: llms.txt linkuje tylko strony z mapy witryny i pliki maszynowe (validate-dist).
  { tytul: 'Przygotuj zgłoszenie: odnośnik do formularza kontaktowego z parametrami temat, wielkosc (1-49, 50-250, 251-1000, 1001-plus) i proces (do 500 znaków), np. /kontakt.html?temat=audyt&wielkosc=50-250&proces=…; formularz otwiera się wypełniony, wysyła zawsze człowiek. Opis w karcie agenta', sciezka: PLIKI.agent },
];


// ——— Zdania ze stron (dosłownie; strona i kotwica wskazują miejsce) ———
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

// Kalkulator ze strony głównej: suwaki i wartości domyślne z src/pages/index.astro (stawka domyślna: D-024),
// wzór z public/assets/js/app.js. Zgodność pilnuje tools/tests/agentic-web.test.cjs.
export const KALKULATOR = {
  strona: 'index.html', kotwica: 'kalkulator',
  nota: 'Wynik to szacunek, dokładne liczby ustalamy w audycie.',
  wzorNaStronie: 'Wzór: osoby × godziny × 4,33 tygodnia × udział automatyzacji. Etat liczony jako 160 h miesięcznie.',
  stale: STALE_ROI,
  wzor: {
    godzinyDzis: 'osoby × godziny × 4,33',
    godzinyOdzyskane: 'godzinyDzis × udzial',
    godzinyPoWdrozeniu: 'godzinyDzis − godzinyOdzyskane',
    wartoscRoczna: 'godzinyOdzyskane × stawka × 12',
    etaty: 'godzinyOdzyskane / 160',
  },
  zaokraglenia: {
    godziny: 'do pełnej godziny',
    wartoscRoczna: 'do pełnego tysiąca złotych',
    etaty: 'do jednego miejsca po przecinku',
  },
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
      stalaOpieka: ['Monitoring przepływów w dni robocze', 'Poprawki i drobne zmiany', 'Raport kwartalny', 'Czas reakcji zapisany w umowie'],
    },
    {
      nazwa: 'Scale',
      dlaKogo: 'Dla zespołów, które chcą zautomatyzować cały dział.',
      cenaZOferty: 'cenaScaleOd',
      cenaOpiekiZOferty: 'cenaOpiekiScaleOd',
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

// ——— Sitemapa i lustra Markdown ———

/** Największy <lastmod> z sitemapy jako RRRR-MM-DD (data z czasem W3C: liczy się dzień). */
export function najnowszyLastmod(xml) {
  const daty = [...String(xml).matchAll(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/g)].map((m) => m[1]);
  if (!daty.length) throw new Error('agentic-web: sitemap.xml nie zawiera żadnego <lastmod>');
  const dni = daty.map((d) => {
    // Dzień musi istnieć w kalendarzu (2026-02-31 to błąd), jedna reguła z src/config/daty.mjs (#114).
    if (!/^\d{4}-\d{2}-\d{2}(T[0-9:.]+(Z|[+-]\d{2}:\d{2})?)?$/.test(d) || !jestDataKalendarzowa(d.slice(0, 10))) {
      throw new Error(`agentic-web: <lastmod>${d}</lastmod> w sitemap.xml nie ma postaci RRRR-MM-DD`);
    }
    return d.slice(0, 10);
  });
  return dni.reduce((a, b) => (b > a ? b : a));
}

/** Adresy <loc> z sitemapy w kolejności pliku. */
export function adresyZSitemapy(xml) {
  const adresy = [...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  if (!adresy.length) throw new Error('agentic-web: sitemap.xml nie zawiera żadnego <loc>');
  return adresy;
}

/** Strona X.html → lustro X.html.md; adres katalogu (np. /blog/) → blog/index.html.md; strona główna → index.html.md. */
export function lustraMarkdown(adresy, bazowy = MARKA.url) {
  const baza = new URL(bazowy);
  return adresy.map((adres) => {
    const u = new URL(adres);
    if (u.origin !== baza.origin) throw new Error(`agentic-web: adres ${adres} spoza ${baza.origin} (oczekiwano revagy.pl)`);
    const p = decodeURIComponent(u.pathname).replace(/^\//, '');
    const strona = p === '' ? 'index.html' : p.endsWith('/') ? `${p}index.html` : p;
    const plik = `${strona}.md`;
    return { strona, adres, lustro: new URL(plik, baza).href, plik, uri: `revagy://page/${strona}` };
  });
}

// ——— Podstrony z gotowego HTML ———

function znanePodstronyZRepo() {
  const p = fileURLToPath(new URL('../tools/podstrony.json', import.meta.url));
  return JSON.parse(fs.readFileSync(p, 'utf8')).strony.map((s) => s.plik);
}

// Lista „Przykładowe systemy, z którymi integrujemy” (<ul data-nazwy-systemow>, D-070, D-079): pozycje z gotowej strony,
// więc dane dla agentów podają dokładnie te nazwy, które stoją na stronie. Brak listy = pusta tablica.
function systemyZListy(html) {
  const lista = html.match(/<ul\b[^>]*\bdata-nazwy-systemow\b[^>]*>([\s\S]*?)<\/ul>/i);
  if (!lista) return [];
  return [...lista[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => dekoduj(m[1].replace(/<[^>]+>/g, '')).trim()).filter(Boolean);
}

/**
 * Tytuł, opis i usługa każdej podstrony z danych strukturalnych gotowej strony (WebPage i Service
 * z src/layouts/PodstronaLayout.astro). Dzięki temu oferta mówi to samo co strona, bez parsowania .astro.
 * @param {string} distDir katalog wynikowy builda
 * @param {string[]} pliki nazwy plików podstron (domyślnie tools/podstrony.json)
 */
export function zbierzPodstrony(distDir, pliki = znanePodstronyZRepo()) {
  return pliki.map((plik) => {
    const pelna = path.join(distDir, plik);
    if (!fs.existsSync(pelna)) throw new Error(`agentic-web: brak strony ${plik} w katalogu wynikowym`);
    const html = fs.readFileSync(pelna, 'utf8');
    const wezly = [];
    for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      let dane;
      try { dane = JSON.parse(m[1]); } catch (e) { throw new Error(`agentic-web: ${plik}: niepoprawny JSON-LD (${e.message})`, { cause: e }); }
      wezly.push(...(Array.isArray(dane['@graph']) ? dane['@graph'] : [dane]));
    }
    const strona = wezly.find((w) => w['@type'] === 'WebPage');
    const usluga = wezly.find((w) => w['@type'] === 'Service');
    const artykul = wezly.find((w) => w['@type'] === 'Article');
    if (!strona) throw new Error(`agentic-web: ${plik}: brak węzła WebPage w danych strukturalnych`);
    // Podstrona ofertowa ma Service, poradnik ma Article (T-048, L11); inna strona to błąd.
    if (!usluga && !artykul) throw new Error(`agentic-web: ${plik}: brak węzła Service ani Article w danych strukturalnych`);
    return {
      plik,
      adres: strona.url,
      tytul: strona.headline,
      opis: strona.description,
      okruszek: strona.name,
      aktualizacja: strona.dateModified,
      usluga: usluga ? { nazwa: usluga.name, opis: usluga.description } : null,
      poradnik: Boolean(artykul),
      systemy: systemyZListy(html),
    };
  });
}

// ——— Wpisy bloga z gotowych stron (#108) ———

function wezlyJsonLd(html, plik) {
  const wezly = [];
  for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    let dane;
    try { dane = JSON.parse(m[1]); } catch (e) { throw new Error(`agentic-web: ${plik}: niepoprawny JSON-LD (${e.message})`, { cause: e }); }
    wezly.push(...(Array.isArray(dane['@graph']) ? dane['@graph'] : [dane]));
  }
  return wezly;
}

/**
 * Wpisy bloga z mapy witryny: strona w /wiedza/ z okruszkami czteropoziomowymi (Strona główna › Wiedza › klaster › wpis).
 * Listing, huby i strona o redakcji mają mniej poziomów, więc nie są wpisami. Dane z JSON-LD gotowej strony (dane strukturalne
 * stron bloga z modułu w src/lib/wiedza/, czyli z pól wpisu w kolekcji): węzeł strony (headline, description, dateModified),
 * datePublished i okruszki. Kolejność: od najnowszej publikacji, potem adres.
 * @param {string} distDir katalog wynikowy builda
 * @param {{ strona: string, adres: string, lustro: string }[]} lustra wynik lustraMarkdown dla adresów z sitemapy
 */
export function zbierzWpisyWiedzy(distDir, lustra) {
  const wpisy = [];
  for (const l of lustra) {
    if (!jestWiedza(l.strona)) continue;
    const pelna = path.join(distDir, l.strona);
    if (!fs.existsSync(pelna)) throw new Error(`agentic-web: brak strony ${l.strona} w katalogu wynikowym`);
    const wezly = wezlyJsonLd(fs.readFileSync(pelna, 'utf8'), l.strona);
    const okruszki = wezly.find((w) => w['@type'] === 'BreadcrumbList');
    const poziomy = okruszki && Array.isArray(okruszki.itemListElement) ? okruszki.itemListElement : [];
    if (poziomy.length !== 4) continue;
    const strona = wezly.find((w) => w.url === l.adres && w.dateModified);
    if (!strona) throw new Error(`agentic-web: ${l.strona}: brak węzła strony z dateModified w danych strukturalnych`);
    const publikacje = new Set(wezly.map((w) => w.datePublished).filter(Boolean));
    if (publikacje.size !== 1) throw new Error(`agentic-web: ${l.strona}: oczekiwano jednej daty datePublished wpisu, jest ${publikacje.size}`);
    const [dataPublikacji] = publikacje;
    const klaster = poziomy[2];
    if (!klaster || !klaster.name || !klaster.item) throw new Error(`agentic-web: ${l.strona}: okruszki bez poziomu klastra`);
    for (const [pole, w] of Object.entries({ description: strona.description, 'okruszki[3].name': poziomy[3] && poziomy[3].name })) {
      if (typeof w !== 'string' || !w.trim()) throw new Error(`agentic-web: ${l.strona}: puste pole ${pole} węzła strony`);
    }
    // Tytuł wpisu (H1): headline węzła BlogPosting (karta 006), a bez niego ostatni poziom okruszków (tytuł wpisu,
    // nie <title> z tytulSeo i dopiskiem „ | REVAGY”).
    const artykul = wezly.find((w) => w['@type'] === 'BlogPosting' && typeof w.headline === 'string' && w.headline.trim());
    wpisy.push({
      adres: l.adres,
      tytul: artykul ? artykul.headline : poziomy[3].name,
      opis: strona.description,
      klaster: { nazwa: klaster.name, adres: klaster.item },
      dataPublikacji,
      aktualizacja: strona.dateModified,
      lustroMarkdown: l.lustro,
    });
  }
  return wpisy.sort((a, b) => b.dataPublikacji.localeCompare(a.dataPublikacji) || (a.adres < b.adres ? -1 : a.adres > b.adres ? 1 : 0));
}

const ADRES_LISTINGU_WIEDZY = 'wiedza.html';

// ——— Budowanie obiektów ———

const adresZrodla = (strona, kotwica, m = MARKA) => {
  const baza = strona === 'index.html' ? m.url : new URL(strona, m.url).href;
  return kotwica ? `${baza}#${kotwica}` : baza;
};

const sprawdzDate = (zmodyfikowano) => {
  if (!jestDataKalendarzowa(zmodyfikowano)) {
    throw new Error(`agentic-web: data modyfikacji musi mieć postać RRRR-MM-DD (jest: ${JSON.stringify(zmodyfikowano)})`);
  }
  return zmodyfikowano;
};

export function zbudujFakty({
  zmodyfikowano, marka = MARKA, warunki = WARUNKI_OFERTY, segment = SEGMENT, zasady = ZASADY, drogi = DROGI_LACZENIA, kalkulator = KALKULATOR,
} = {}) {
  sprawdzDate(zmodyfikowano);
  const wpis = ({ strona, kotwica, ...reszta }) => ({ ...reszta, zrodlo: adresZrodla(strona, kotwica, marka) });
  const domyslne = Object.fromEntries(Object.entries(kalkulator.parametry).map(([k, p]) => [k, p.domyslnie]));
  return {
    zmodyfikowano,
    jezyk: 'pl-PL',
    zrodlo: marka.url,
    opis: 'Fakty o REVAGY do odczytu maszynowego. Treść pochodzi ze strony revagy.pl i z tych samych danych, z których powstaje strona; pole „zrodlo” wskazuje miejsce na stronie. Plik powstaje przy budowaniu strony.',
    firma: {
      '@id': `${marka.url}#organizacja`,
      nazwa: marka.nazwa,
      url: marka.url,
      opis: marka.opis,
      kontakt: { email: marka.email, telefon: marka.telefon, telefonCzytelny: marka.telefonCzytelny },
      daneRejestrowe: { wlasciciel: marka.wlasciciel, nip: marka.nip, regon: marka.regon, adres: marka.adres },
      rokZalozenia: marka.rokZalozenia,
      profile: marka.profile,
      logo: marka.logo,
      obszarDzialania: 'Polska',
      tematy: marka.tematy,
    },
    segment: Object.fromEntries(Object.entries(segment).map(([k, s]) => [k, wpis(s)])),
    warunkiOferty: warunki.map(wpis),
    zasady: zasady.map(wpis),
    drogiLaczenia: { tekst: drogi.tekst, zrodlo: adresZrodla(drogi.strona, drogi.kotwica, marka), drogi: drogi.drogi },
    kalkulatorRoi: {
      zrodlo: adresZrodla(kalkulator.strona, kalkulator.kotwica, marka),
      nota: kalkulator.nota,
      wzorNaStronie: kalkulator.wzorNaStronie,
      wzor: kalkulator.wzor,
      stale: kalkulator.stale,
      zaokraglenia: kalkulator.zaokraglenia,
      parametry: kalkulator.parametry,
      przykladDomyslny: { wejscie: domyslne, wynik: obliczRoi(domyslne, kalkulator.stale) },
    },
  };
}

export function zbudujOferte({
  zmodyfikowano, podstrony, marka = MARKA, oferta = OFERTA, pakiety = PAKIETY, sciezka = SCIEZKA_WSPOLPRACY, pilot = PILOT,
  znanePodstrony = znanePodstronyZRepo(), wiedza = [], rss = false,
} = {}) {
  sprawdzDate(zmodyfikowano);
  if (!Array.isArray(podstrony) || !podstrony.length) {
    throw new Error('agentic-web: zbudujOferte wymaga argumentu „podstrony” (lista z zbierzPodstrony dla katalogu wynikowego)');
  }
  const znane = new Set(znanePodstrony.map((p) => new URL(p, marka.url).href));
  for (const p of podstrony) {
    if (!znane.has(p.adres)) throw new Error(`agentic-web: adres ${p.adres} nie występuje w tools/podstrony.json`);
  }
  const produkcja = podstrony.find((p) => p.adres === new URL(pilot.strona, marka.url).href);
  if (!produkcja) throw new Error(`agentic-web: na liście podstron brakuje ${pilot.strona} (tor produkcja i logistyka)`);
  const cenaPilota = maWartosc(oferta.cenaPilota) ? `Stała: ${zKropka(oferta.cenaPilota)}` : `${BEZ_CENY_PILOTA}.`;

  return {
    zmodyfikowano,
    jezyk: 'pl-PL',
    zrodlo: marka.url,
    opis: 'Oferta REVAGY do odczytu maszynowego: usługi z podstron, pakiety, ścieżka współpracy i tor produkcja i logistyka. Ceny pakietów Start i Scale „od”, netto; stałą cenę wdrożenia podajemy po audycie.',
    uslugi: podstrony.filter((p) => p.usluga).map((p) => ({
      adres: p.adres,
      tytul: p.tytul,
      opis: p.opis,
      nazwaUslugi: p.usluga.nazwa,
      opisUslugi: p.usluga.opis,
      aktualizacja: p.aktualizacja,
      lustroMarkdown: `${p.adres}.md`,
      ...(p.systemy && p.systemy.length ? { systemy: p.systemy } : {}),
    })),
    poradniki: podstrony.filter((p) => p.poradnik).map((p) => ({
      adres: p.adres,
      tytul: p.tytul,
      opis: p.opis,
      aktualizacja: p.aktualizacja,
      lustroMarkdown: `${p.adres}.md`,
    })),
    ...(wiedza.length ? {
      wiedza: {
        adres: new URL(ADRES_LISTINGU_WIEDZY, marka.url).href,
        ...(rss ? { rss: new URL(SCIEZKA_RSS, marka.url).href } : {}),
        wpisy: wiedza.map((w) => ({ ...w, klaster: { ...w.klaster } })),
      },
    } : {}),
    sciezkaWspolpracy: {
      naglowek: sciezka.naglowek,
      zrodlo: adresZrodla(sciezka.strona, sciezka.kotwica, marka),
      kroki: sciezka.kroki,
    },
    pakiety: {
      tekst: pakiety.tekst,
      zrodlo: adresZrodla(pakiety.strona, pakiety.kotwica, marka),
      szczegoly: adresZrodla(pakiety.szczegoly.strona, pakiety.szczegoly.kotwica, marka),
      modele: pakiety.modele,
      lista: pakiety.lista.map((p) => ({
        nazwa: p.nazwa,
        dlaKogo: p.dlaKogo,
        cena: p.cenaZOferty ? cenaPakietu(oferta[p.cenaZOferty]) : p.cena,
        ...(p.cenaOpiekiZOferty && maWartosc(oferta[p.cenaOpiekiZOferty]) ? { cenaOpieki: `od ${oferta[p.cenaOpiekiZOferty].trim()}/mies.` } : {}),
        ...(p.odnosnik ? { odnosnik: { tekst: p.odnosnik.tekst, adres: adresZrodla(p.odnosnik.strona, null, marka) } } : {}),
        wdrozenie: p.wdrozenie,
        stalaOpieka: p.stalaOpieka,
      })),
    },
    torProdukcjaILogistyka: {
      adres: produkcja.adres,
      nazwaUslugi: produkcja.usluga.nazwa,
      opisUslugi: produkcja.usluga.opis,
      tekst: pilot.tekst,
      zrodlo: adresZrodla(pilot.strona, pilot.kotwica, marka),
      pilot: pilot.pilot.map((w) => ({ parametr: w.parametr, ustalenie: w.zOferty ? cenaPilota : w.ustalenie })),
      nieObejmuje: pilot.nieObejmuje,
      poPilocie: pilot.poPilocie,
      lustroMarkdown: `${produkcja.adres}.md`,
    },
  };
}

const POLA_WDROZENIA = ['nazwaSpolki', 'rodzajFirmy', 'etykietaPowiazania', 'skala', 'jakMierzone', 'cytat', 'szczegolyTechniczne'];

// Opis bez zgody na wynik (pole zgodaNaWynik ustawione i różne od true) nie podaje wyniku, tak jak strona (D-034).
const wynikOpisu = (w) => ('zgodaNaWynik' in w && w.zgodaNaWynik !== true) || !Array.isArray(w.wynik) || !w.wynik.length ? null : w.wynik;

/**
 * Wszystkie opisy wdrożeń z src/data/dowody.mjs, także anonimowe (D-083): każdy z adresem strony i sekcji, tytułem
 * i wynikiem ze strony, plus liczba opisów i podział na strony. Pola, których właściciel nie wypełnił, mają null.
 */
export function zbudujWdrozenia({ zmodyfikowano, dowody = DOWODY, marka = MARKA } = {}) {
  sprawdzDate(zmodyfikowano);
  const zdanie = maWartosc(dowody.zdanieUjawnienia) ? dowody.zdanieUjawnienia : null;
  const zGrupy = (w) => maWartosc(w.etykietaPowiazania) && String(w.etykietaPowiazania).includes('Grupa KONO');
  const wdrozenia = Object.entries(dowody.wdrozenia).map(([id, w]) => {
    for (const p of ['strona', 'sekcja', 'tytul']) {
      if (!maWartosc(w[p])) throw new Error(`agentic-web: opis wdrożenia „${id}” nie ma pola „${p}” w src/data/dowody.mjs (D-083)`);
    }
    return {
      id,
      strona: adresZrodla(w.strona, w.sekcja, marka),
      sekcja: w.sekcja,
      tytul: w.tytul,
      wynik: wynikOpisu(w),
      takzeNa: (w.takzeNa || []).map((t) => adresZrodla(t.strona, t.sekcja, marka)),
      ...Object.fromEntries(POLA_WDROZENIA.map((p) => [p, maWartosc(w[p]) ? w[p] : null])),
      ujawnienie: zdanie && zGrupy(w) ? zdanie : null,
    };
  });
  const strony = new Map();
  for (const [id, w] of Object.entries(dowody.wdrozenia)) strony.set(w.strona, [...(strony.get(w.strona) || []), id]);
  return {
    zmodyfikowano,
    jezyk: 'pl-PL',
    zrodlo: new URL('wdrozenia.html', marka.url).href,
    opis: 'Wszystkie opisy wdrożeń opublikowane na stronie revagy.pl, wyłącznie z danych wprowadzonych przez właściciela za pisemną zgodą spółek. Pole „strona” wskazuje stronę i sekcję z pełnym opisem, „tytul” i „wynik” są dosłownie z tej strony, a „takzeNa” wskazuje inne strony, które o tym samym wdrożeniu wspominają. Opis anonimowy nie ma nazwy spółki (pole „nazwaSpolki” bez wartości). Pole „jakMierzone” opisuje metodę pomiaru; pole bez wartości oznacza, że opis jej nie podaje. Zdanie „cztery wdrożenia” na stronie dotyczy czterech opisów na stronie Wdrożenia.',
    liczbaOpisow: wdrozenia.length,
    podzialNaStrony: [...strony].map(([strona, opisy]) => ({ strona: adresZrodla(strona, null, marka), liczbaOpisow: opisy.length, opisy })),
    ujawnienie: wdrozenia.some((w) => w.ujawnienie) ? zdanie : null,
    wdrozenia,
  };
}

const adresPliku = (rel, m = MARKA) => new URL(rel, m.url).href;

export function zbudujKarteAgenta({ zmodyfikowano, lustra = [], marka = MARKA, wiedza = [], rss = false, zgloszenie = ZGLOSZENIE } = {}) {
  sprawdzDate(zmodyfikowano);
  const json = ['application/json'];
  return {
    zmodyfikowano,
    name: marka.nazwa,
    description: `${marka.opis} Ta karta opisuje statyczny katalog danych tylko do odczytu: nie ma punktu końcowego do wysyłania zadań ani wiadomości, a dane pobiera się zwykłym żądaniem GET z adresów podanych w umiejętnościach. Zgłoszenie agent przygotowuje jako odnośnik do wypełnionego formularza (umiejętność „przygotuj-zgloszenie”), a wysyła je zawsze człowiek. Kontakt z firmą: ${marka.email}.`,
    url: marka.url,
    provider: { organization: marka.nazwa, url: marka.url },
    version: zmodyfikowano,
    documentationUrl: adresPliku(PLIKI.openapi, marka),
    iconUrl: marka.logo,
    capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
    supportsAuthenticatedExtendedCard: false,
    defaultInputModes: [],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: [
      {
        id: 'fakty',
        name: 'Fakty o firmie',
        description: `Dane firmy, warunki oferty, zasady pracy i kalkulator zwrotu. Odczyt: GET ${adresPliku(PLIKI.fakty, marka)}`,
        tags: ['fakty', 'firma', 'warunki oferty'],
        inputModes: [],
        outputModes: json,
      },
      {
        id: 'oferta',
        name: 'Oferta',
        description: `Usługi z podstron, pakiety Start, Scale i Enterprise, ścieżka współpracy i tor produkcja i logistyka. Odczyt: GET ${adresPliku(PLIKI.oferta, marka)}`,
        tags: ['oferta', 'pakiety', 'usługi'],
        inputModes: [],
        outputModes: json,
      },
      {
        id: 'wdrozenia',
        name: 'Opisy wdrożeń',
        description: `Opisy wdrożeń ze skalą, metodą pomiaru i ujawnieniem powiązań. Odczyt: GET ${adresPliku(PLIKI.wdrozenia, marka)}`,
        tags: ['wdrożenia', 'dowody'],
        inputModes: [],
        outputModes: json,
      },
      {
        id: 'kalkulator-roi',
        name: 'Kalkulator zwrotu',
        description: `Wzór, stałe i zakresy kalkulatora ze strony głównej (pole „kalkulatorRoi” w ${adresPliku(PLIKI.fakty, marka)}). Wynik to szacunek; dokładne liczby ustala audyt. Wyliczenie lokalnie: narzędzie calculate_roi_estimate serwera MCP (${adresPliku(PLIKI.mcp, marka)}).`,
        tags: ['kalkulator', 'szacunek'],
        inputModes: [],
        outputModes: json,
      },
      ...(wiedza.length ? [{
        id: 'wiedza',
        name: 'Artykuły z bloga',
        description: `Lista artykułów z bloga /wiedza/ z adresem, klastrem i datami (pole „wiedza” w ${adresPliku(PLIKI.oferta, marka)}).${rss ? ` Kanał RSS: ${adresPliku(SCIEZKA_RSS, marka)}` : ''}`,
        tags: ['wiedza', 'artykuły', 'poradniki'],
        inputModes: [],
        outputModes: rss ? [...json, 'application/rss+xml'] : json,
      }] : []),
      {
        id: 'przygotuj-zgloszenie',
        name: 'Przygotuj zgłoszenie',
        description: `${zgloszenie.opis} Przykład: ${adresPliku(zgloszenie.przyklad, marka)}`,
        tags: ['zgłoszenie', 'kontakt', 'formularz'],
        examples: [adresPliku(zgloszenie.przyklad, marka)],
        inputModes: [],
        outputModes: ['text/uri-list'],
      },
      {
        id: 'lustra-markdown',
        name: 'Strony w Markdown',
        description: `Treść stron w Markdown, jeden plik na stronę. Odczyt: GET ${lustra.map((l) => l.lustro).join(', ')}`,
        tags: ['markdown', 'treść stron'],
        inputModes: [],
        outputModes: ['text/markdown'],
      },
    ],
  };
}

export function zbudujManifestMcp({ zmodyfikowano, lustra = [], marka = MARKA, kalkulator = KALKULATOR, rss = false } = {}) {
  sprawdzDate(zmodyfikowano);
  const narzedzia = definicjeNarzedzi(kalkulator.parametry, lustra.map((l) => l.strona));
  const api = [
    { uri: 'revagy://api/facts.json', name: 'facts.json', title: 'Fakty o REVAGY', plik: PLIKI.fakty },
    { uri: 'revagy://api/offerings.json', name: 'offerings.json', title: 'Oferta REVAGY', plik: PLIKI.oferta },
    { uri: 'revagy://api/case-studies.json', name: 'case-studies.json', title: 'Opisy wdrożeń', plik: PLIKI.wdrozenia },
  ];
  return {
    zmodyfikowano,
    name: 'revagy',
    title: 'REVAGY — fakty, oferta i wdrożenia (tylko do odczytu)',
    description: 'Lokalny serwer MCP tylko do odczytu i statyczne pliki strony revagy.pl dla narzędzi CLI i IDE. Serwer czyta pliki zbudowanej strony (katalog dist), więc mówi to samo co strona; niczego nie wysyła i nie łączy się z siecią.',
    version: zmodyfikowano,
    website: marka.url,
    readOnly: true,
    servers: [
      {
        name: 'revagy',
        transport: 'stdio',
        protocolVersion: WERSJA_PROTOKOLU,
        command: 'node',
        args: ['tools/mcp-revagy/server.mjs', '--dist=dist'],
        cwd: 'katalog główny sklonowanego repozytorium',
        repository: { url: REPOZYTORIUM, source: 'github', subfolder: 'tools/mcp-revagy' },
        setup: [`git clone ${REPOZYTORIUM}.git`, 'cd RevAGY', 'npm ci', 'npm run build'],
        documentation: `${REPOZYTORIUM}/blob/main/tools/mcp-revagy/README.md`,
        tools: narzedzia.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema })),
        resources: [
          ...api.map((r) => ({ uri: r.uri, name: r.name, title: r.title, mimeType: 'application/json' })),
          ...lustra.map((l) => ({ uri: l.uri, name: l.strona, title: `Strona ${l.adres} w Markdown`, mimeType: 'text/markdown' })),
        ],
      },
    ],
    pageMirrors: lustra.map((l) => ({ page: l.strona, url: l.adres, mirror: l.lustro, file: l.plik, uri: l.uri })),
    staticResources: [
      { url: adresPliku('llms.txt', marka), mimeType: 'text/plain', description: 'Spis stron w formacie llms.txt.' },
      { url: adresPliku('llms-full.txt', marka), mimeType: 'text/plain', description: 'Pełna treść wszystkich stron w jednym pliku.' },
      ...api.map((r) => ({ url: adresPliku(r.plik, marka), mimeType: 'application/json', description: r.title })),
      { url: adresPliku(PLIKI.openapi, marka), mimeType: 'application/json', description: 'Opis wszystkich adresów GET w OpenAPI 3.1.' },
      { url: adresPliku(PLIKI.agent, marka), mimeType: 'application/json', description: 'Karta agenta: katalog statyczny tylko do odczytu.' },
      { url: adresPliku(PLIKI.mcp, marka), mimeType: 'application/json', description: 'Ten manifest.' },
      ...(rss ? [{ url: adresPliku(SCIEZKA_RSS, marka), mimeType: 'application/rss+xml', description: 'Kanał RSS z najnowszymi artykułami bloga.' }] : []),
      ...lustra.map((l) => ({ url: l.lustro, mimeType: 'text/markdown', description: `Strona ${l.adres} w Markdown.` })),
    ],
  };
}

// ——— OpenAPI 3.1 ———

const S = {
  tekst: { type: 'string', minLength: 1 },
  url: { type: 'string', pattern: '^https://' },
  data: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
  teksty: { type: 'array', items: { type: 'string', minLength: 1 } },
  tekstLubNull: { type: ['string', 'null'] },
};
const obiekt = (properties, { wymagane = Object.keys(properties), opis } = {}) => ({
  type: 'object',
  ...(opis ? { description: opis } : {}),
  required: wymagane,
  properties,
  additionalProperties: false,
});
const ref = (n) => ({ $ref: `#/components/schemas/${n}` });

function schematy({ wiedza = false } = {}) {
  const parametrSuwaka = obiekt({
    etykieta: S.tekst, jednostka: S.tekst, min: { type: 'number' }, max: { type: 'number' }, krok: { type: 'number' }, domyslnie: { type: 'number' },
  });
  const wpisZeZrodlem = obiekt({
    zakres: S.tekst, tekst: S.tekst, zrodlo: S.url, rejestr: S.teksty, decyzje: { type: 'array', items: { type: 'string', pattern: '^D-\\d{3}$' } },
  }, { wymagane: ['tekst', 'zrodlo', 'rejestr', 'decyzje'] });
  const wynikRoi = obiekt({
    godzinyDzis: { type: 'number' }, godzinyOdzyskane: { type: 'number' }, godzinyPoWdrozeniu: { type: 'number' }, wartoscRoczna: { type: 'number' }, etaty: { type: 'number' },
  });
  return {
    WarunekOferty: obiekt({
      id: S.tekst, nazwa: S.tekst, tekst: S.tekst, zrodlo: S.url, rejestr: S.teksty, decyzje: { type: 'array', items: { type: 'string', pattern: '^D-\\d{3}$' } },
    }, { opis: 'Warunek oferty: zdanie ze strony (pole „zrodlo”), wiersze rejestru twierdzeń i decyzje właściciela.' }),
    WpisSegmentu: wpisZeZrodlem,
    WynikRoi: wynikRoi,
    Fakty: obiekt({
      zmodyfikowano: S.data,
      jezyk: S.tekst,
      zrodlo: S.url,
      opis: S.tekst,
      firma: obiekt({
        '@id': S.url, nazwa: S.tekst, url: S.url, opis: S.tekst,
        kontakt: obiekt({ email: S.tekst, telefon: S.tekst, telefonCzytelny: S.tekst }),
        daneRejestrowe: obiekt({
          wlasciciel: S.tekst, nip: S.tekst, regon: S.tekst,
          adres: obiekt({ ulica: S.tekst, kod: S.tekst, miasto: S.tekst, kraj: S.tekst }),
        }),
        rokZalozenia: S.tekst, profile: { type: 'array', items: S.url }, logo: S.url, obszarDzialania: S.tekst, tematy: S.teksty,
      }),
      segment: obiekt({ firmy: ref('WpisSegmentu'), kadryIPlace: ref('WpisSegmentu'), produkcjaILogistyka: ref('WpisSegmentu') }),
      warunkiOferty: { type: 'array', minItems: 1, items: ref('WarunekOferty') },
      zasady: { type: 'array', items: obiekt({ id: S.tekst, nazwa: S.tekst, tekst: S.tekst, zrodlo: S.url }) },
      drogiLaczenia: obiekt({
        tekst: S.tekst, zrodlo: S.url,
        drogi: { type: 'array', items: obiekt({ nazwa: S.tekst, kiedy: S.tekst, warunek: S.tekst, ograniczenie: S.tekst }) },
      }),
      kalkulatorRoi: obiekt({
        zrodlo: S.url, nota: S.tekst, wzorNaStronie: S.tekst,
        wzor: obiekt({ godzinyDzis: S.tekst, godzinyOdzyskane: S.tekst, godzinyPoWdrozeniu: S.tekst, wartoscRoczna: S.tekst, etaty: S.tekst }),
        stale: obiekt({ tygodniWMiesiacu: { type: 'number' }, godzinEtatu: { type: 'number' }, miesiecyWRoku: { type: 'number' } }),
        zaokraglenia: obiekt({ godziny: S.tekst, wartoscRoczna: S.tekst, etaty: S.tekst }),
        parametry: obiekt({
          osoby: parametrSuwaka, godziny: parametrSuwaka, stawka: parametrSuwaka,
          udzial: obiekt({ etykieta: S.tekst, jednostka: S.tekst, dozwolone: { type: 'array', items: { type: 'number' } }, domyslnie: { type: 'number' } }),
        }),
        przykladDomyslny: obiekt({
          wejscie: obiekt({ osoby: { type: 'number' }, godziny: { type: 'number' }, stawka: { type: 'number' }, udzial: { type: 'number' } }),
          wynik: ref('WynikRoi'),
        }),
      }, { opis: 'Kalkulator zwrotu ze strony głównej. Wynik to szacunek; dokładne liczby ustala audyt.' }),
    }, { opis: 'Zawartość /api-static/facts.json.' }),
    Oferta: obiekt({
      zmodyfikowano: S.data,
      jezyk: S.tekst,
      zrodlo: S.url,
      opis: S.tekst,
      uslugi: {
        type: 'array',
        items: obiekt({ adres: S.url, tytul: S.tekst, opis: S.tekst, nazwaUslugi: S.tekst, opisUslugi: S.tekst, aktualizacja: S.data, lustroMarkdown: S.url, systemy: S.teksty },
          { wymagane: ['adres', 'tytul', 'opis', 'nazwaUslugi', 'opisUslugi', 'aktualizacja', 'lustroMarkdown'] }),
      },
      poradniki: {
        type: 'array',
        items: obiekt({ adres: S.url, tytul: S.tekst, opis: S.tekst, aktualizacja: S.data, lustroMarkdown: S.url }),
      },
      ...(wiedza ? {
        wiedza: obiekt({
          adres: S.url,
          rss: S.url,
          wpisy: {
            type: 'array',
            minItems: 1,
            items: obiekt({
              adres: S.url, tytul: S.tekst, opis: S.tekst, klaster: obiekt({ nazwa: S.tekst, adres: S.url }),
              dataPublikacji: S.data, aktualizacja: S.data, lustroMarkdown: S.url,
            }),
          },
        }, { wymagane: ['adres', 'wpisy'], opis: 'Artykuły z bloga /wiedza/: lista z kolekcji, treść w lustrach Markdown.' }),
      } : {}),
      sciezkaWspolpracy: obiekt({ naglowek: S.tekst, zrodlo: S.url, kroki: { type: 'array', items: obiekt({ nazwa: S.tekst, tekst: S.tekst }) } }),
      pakiety: obiekt({
        tekst: S.tekst, zrodlo: S.url, szczegoly: S.url, modele: S.teksty,
        lista: {
          type: 'array',
          items: obiekt({
            nazwa: S.tekst, dlaKogo: S.tekst, cena: S.tekst, cenaOpieki: S.tekst, odnosnik: obiekt({ tekst: S.tekst, adres: S.url }), wdrozenie: S.teksty, stalaOpieka: S.teksty,
          }, { wymagane: ['nazwa', 'dlaKogo', 'cena', 'wdrozenie', 'stalaOpieka'] }),
        },
      }),
      torProdukcjaILogistyka: obiekt({
        adres: S.url, nazwaUslugi: S.tekst, opisUslugi: S.tekst, tekst: S.tekst, zrodlo: S.url,
        pilot: { type: 'array', items: obiekt({ parametr: S.tekst, ustalenie: S.tekst }) },
        nieObejmuje: S.tekst, poPilocie: S.tekst, lustroMarkdown: S.url,
      }),
    }, { wymagane: ['zmodyfikowano', 'jezyk', 'zrodlo', 'opis', 'uslugi', 'poradniki', 'sciezkaWspolpracy', 'pakiety', 'torProdukcjaILogistyka'], opis: 'Zawartość /api-static/offerings.json.' }),
    Wdrozenia: obiekt({
      zmodyfikowano: S.data,
      jezyk: S.tekst,
      zrodlo: S.url,
      opis: S.tekst,
      liczbaOpisow: { type: 'integer', minimum: 0, description: 'Liczba wszystkich opisów wdrożeń na stronie.' },
      podzialNaStrony: {
        type: 'array',
        description: 'Strony z pełnymi opisami i liczba opisów na każdej.',
        items: obiekt({ strona: S.url, liczbaOpisow: { type: 'integer', minimum: 1 }, opisy: S.teksty }),
      },
      ujawnienie: S.tekstLubNull,
      wdrozenia: {
        type: 'array',
        items: obiekt({
          id: S.tekst,
          strona: { ...S.url, description: 'Strona i sekcja z pełnym opisem.' },
          sekcja: S.tekst,
          tytul: { ...S.tekst, description: 'Tytuł opisu, dosłownie ze strony.' },
          wynik: { type: ['array', 'null'], items: S.tekst, description: 'Punkty wyniku, dosłownie ze strony; bez wartości, gdy opis nie podaje wyniku.' },
          takzeNa: { type: 'array', items: S.url, description: 'Inne strony i sekcje, które wspominają to samo wdrożenie.' },
          nazwaSpolki: S.tekstLubNull,
          rodzajFirmy: S.tekstLubNull,
          etykietaPowiazania: S.tekstLubNull,
          skala: S.tekstLubNull,
          jakMierzone: { type: ['string', 'null'], description: 'Metoda pomiaru; bez wartości, gdy opis jej nie podaje.' },
          cytat: { type: ['object', 'null'], required: ['tresc', 'osoba', 'rola'], properties: { tresc: S.tekst, osoba: S.tekst, rola: S.tekst }, additionalProperties: false },
          szczegolyTechniczne: { type: ['array', 'null'], items: obiekt({ kategoria: S.tekst, droga: S.tekst, kierunek: S.tekst }) },
          ujawnienie: S.tekstLubNull,
        }),
      },
    }, { opis: 'Zawartość /api-static/case-studies.json.' }),
  };
}

export function zbudujOpenApi({ zmodyfikowano, lustra = [], marka = MARKA, wiedza = [], rss = false, zgloszenie = ZGLOSZENIE } = {}) {
  sprawdzDate(zmodyfikowano);
  const jsonOdp = (opis, schemat) => ({ description: opis, content: { 'application/json': { schema: schemat } } });
  const get = (operationId, summary, odpowiedz, extra = {}) => ({ get: { operationId, summary, ...extra, responses: { 200: odpowiedz } } });
  const tekstOdp = (opis, typ) => ({ description: opis, content: { [typ]: { schema: { type: 'string' } } } });
  const plaskie = lustra.filter((l) => !l.plik.includes('/'));
  // Lustra stron w podkatalogach (blog /wiedza/): osobna ścieżka na katalog.
  const katalogi = [...new Set(lustra.filter((l) => l.plik.includes('/')).map((l) => l.plik.slice(0, l.plik.lastIndexOf('/'))))].sort();
  const lustroKatalogu = (katalog) => ({
    get: {
      operationId: `pobierzLustroMarkdown_${katalog.replace(/[^a-z0-9]+/gi, '_')}`,
      summary: `Treść jednej strony z katalogu /${katalog}/ w Markdown`,
      parameters: [{
        name: 'strona',
        in: 'path',
        required: true,
        description: `Nazwa strony z katalogu /${katalog}/ bez rozszerzenia.`,
        schema: { type: 'string', enum: lustra.filter((l) => l.plik.startsWith(`${katalog}/`) && !l.plik.slice(katalog.length + 1).includes('/')).map((l) => l.plik.slice(katalog.length + 1).replace(/\.html\.md$/, '')) },
      }],
      responses: {
        200: tekstOdp('Lustro Markdown strony.', 'text/markdown'),
        404: { description: 'Nie ma takiej strony.' },
      },
    },
  });
  return {
    openapi: '3.1.0',
    info: {
      title: 'REVAGY — statyczne dane dla agentów i narzędzi (tylko do odczytu)',
      version: zmodyfikowano,
      description: 'Statyczne pliki strony revagy.pl generowane przy budowaniu strony. Tylko żądania GET, bez uwierzytelniania i bez zapisu. Treść jest zgodna ze stroną z tej samej wersji. Adres /kontakt.html z parametrami otwiera wypełniony formularz; wysyła go zawsze człowiek.',
      contact: { name: marka.nazwa, url: marka.url, email: marka.email },
      'x-zmodyfikowano': zmodyfikowano,
    },
    servers: [{ url: new URL(marka.url).origin, description: 'Strona revagy.pl' }],
    paths: {
      [`/${PLIKI.fakty}`]: get('pobierzFakty', 'Fakty o firmie, warunki oferty i kalkulator zwrotu', jsonOdp('Fakty o REVAGY.', ref('Fakty'))),
      [`/${PLIKI.oferta}`]: get('pobierzOferte', 'Usługi, pakiety i tor produkcja i logistyka', jsonOdp('Oferta REVAGY.', ref('Oferta'))),
      [`/${PLIKI.wdrozenia}`]: get('pobierzWdrozenia', 'Opisy wdrożeń z metodą pomiaru i ujawnieniem', jsonOdp('Opisy wdrożeń.', ref('Wdrozenia'))),
      [`/${PLIKI.agent}`]: get('pobierzKarteAgenta', 'Karta agenta (katalog statyczny tylko do odczytu)', jsonOdp('Karta agenta.', { type: 'object' })),
      [`/${PLIKI.mcp}`]: get('pobierzManifestMcp', 'Manifest lokalnego serwera MCP i zasobów statycznych', jsonOdp('Manifest MCP.', { type: 'object' })),
      [`/${PLIKI.openapi}`]: get('pobierzOpenApi', 'Ten dokument', jsonOdp('Dokument OpenAPI 3.1.', { type: 'object' })),
      [`/${zgloszenie.strona}`]: {
        get: {
          operationId: 'przygotujZgloszenie',
          summary: 'Formularz kontaktowy wypełniony z parametrów (wysyła człowiek)',
          description: zgloszenie.opis,
          parameters: [
            { name: 'temat', in: 'query', required: false, description: 'Temat zgłoszenia (pole „Temat” formularza).', schema: { type: 'string', enum: zgloszenie.parametry.temat } },
            { name: 'wielkosc', in: 'query', required: false, description: 'Wielkość firmy w osobach (pole „Wielkość firmy” formularza): 1-49, 50-250, 251-1000, 1001-plus.', schema: { type: 'string', pattern: `^(${zgloszenie.parametry.wielkosc.join('|')})$` } },
            { name: 'proces', in: 'query', required: false, description: 'Opis procesu, do 500 znaków; trafia do pola wiadomości jako zwykły tekst.', schema: { type: 'string', maxLength: zgloszenie.parametry.procesMaksZnakow } },
          ],
          responses: { 200: tekstOdp('Strona z formularzem kontaktowym. Formularz nie wysyła się sam.', 'text/html') },
        },
      },
      '/llms.txt': get('pobierzLlmsTxt', 'Spis stron w formacie llms.txt', tekstOdp('Spis stron.', 'text/plain')),
      '/llms-full.txt': get('pobierzLlmsFullTxt', 'Pełna treść wszystkich stron', tekstOdp('Pełna treść stron.', 'text/plain')),
      '/{strona}.html.md': {
        get: {
          operationId: 'pobierzLustroMarkdown',
          summary: 'Treść jednej strony w Markdown',
          parameters: [{
            name: 'strona',
            in: 'path',
            required: true,
            description: 'Nazwa strony bez rozszerzenia; strona główna to „index”.',
            schema: { type: 'string', enum: plaskie.map((l) => l.plik.replace(/\.html\.md$/, '')) },
          }],
          responses: {
            200: tekstOdp('Lustro Markdown strony.', 'text/markdown'),
            404: { description: 'Nie ma takiej strony.' },
          },
        },
      },
      ...Object.fromEntries(katalogi.map((k) => [`/${k}/{strona}.html.md`, lustroKatalogu(k)])),
      ...(rss ? { [`/${SCIEZKA_RSS}`]: get('pobierzKanalRss', 'Kanał RSS z najnowszymi artykułami bloga', tekstOdp('Kanał RSS.', 'application/rss+xml')) } : {}),
    },
    components: { schemas: schematy({ wiedza: wiedza.length > 0 }) },
  };
}

/** Wszystkie pliki: ścieżka względna w dist → obiekt. */
export function zbudujWszystko({ zmodyfikowano, podstrony, lustra = [], marka = MARKA, wiedza = [], rss = false, ...reszta } = {}) {
  sprawdzDate(zmodyfikowano);
  const fakty = zbudujFakty({ zmodyfikowano, marka, ...pick(reszta, ['warunki', 'segment', 'zasady', 'drogi', 'kalkulator']) });
  return {
    [PLIKI.fakty]: fakty,
    [PLIKI.oferta]: zbudujOferte({ zmodyfikowano, podstrony, marka, wiedza, rss, ...pick(reszta, ['oferta', 'pakiety', 'sciezka', 'pilot', 'znanePodstrony']) }),
    [PLIKI.wdrozenia]: zbudujWdrozenia({ zmodyfikowano, marka, ...pick(reszta, ['dowody']) }),
    [PLIKI.agent]: zbudujKarteAgenta({ zmodyfikowano, lustra, marka, wiedza, rss }),
    [PLIKI.mcp]: zbudujManifestMcp({ zmodyfikowano, lustra, marka, rss, ...pick(reszta, ['kalkulator']) }),
    [PLIKI.openapi]: zbudujOpenApi({ zmodyfikowano, lustra, marka, wiedza, rss }),
  };
}

function pick(obj, klucze) {
  return Object.fromEntries(klucze.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
}

export const serializuj = (obj) => `${JSON.stringify(obj, null, 2)}\n`;

/** Zapisuje pliki do katalogu wynikowego: katalogi 0755, pliki 0644. */
export function zapiszPliki(distDir, pliki) {
  for (const [rel, obj] of Object.entries(pliki)) {
    const pelna = path.join(distDir, rel);
    const katalog = path.dirname(pelna);
    if (!fs.existsSync(katalog)) {
      fs.mkdirSync(katalog, { recursive: true, mode: 0o755 });
      fs.chmodSync(katalog, 0o755);
    }
    fs.writeFileSync(pelna, serializuj(obj), { encoding: 'utf8', mode: 0o644 });
    fs.chmodSync(pelna, 0o644);
  }
}

// ——— Kontrola cytatów przy buildzie ———

/** Zdania przepisane ze stron: [{ plik, tekst }]. Każde musi występować na wskazanej stronie. */
export function wymaganeCytaty(dowody = DOWODY) {
  const c = [];
  const dodaj = (plik, ...teksty) => { for (const t of teksty) if (t) c.push({ plik, tekst: t }); };
  for (const w of WARUNKI_OFERTY) dodaj(w.strona, w.tekst);
  for (const s of Object.values(SEGMENT)) dodaj(s.strona, s.tekst);
  for (const z of ZASADY) dodaj(z.strona, z.nazwa, z.tekst);
  dodaj(DROGI_LACZENIA.strona, DROGI_LACZENIA.tekst);
  for (const d of DROGI_LACZENIA.drogi) dodaj(DROGI_LACZENIA.strona, d.nazwa, d.kiedy, d.warunek, d.ograniczenie);
  dodaj(KALKULATOR.strona, KALKULATOR.nota, KALKULATOR.wzorNaStronie, ...Object.values(KALKULATOR.parametry).map((p) => p.etykieta));
  dodaj(PAKIETY.strona, PAKIETY.tekst);
  for (const p of PAKIETY.lista) dodaj(PAKIETY.strona, p.nazwa, p.dlaKogo, ...p.wdrozenie, ...p.stalaOpieka, p.odnosnik && p.odnosnik.tekst);
  dodaj(SCIEZKA_WSPOLPRACY.strona, SCIEZKA_WSPOLPRACY.naglowek, ...SCIEZKA_WSPOLPRACY.kroki.map((k) => k.tekst));
  dodaj(PILOT.strona, PILOT.tekst, PILOT.nieObejmuje, PILOT.poPilocie);
  for (const w of PILOT.pilot) if (!w.zOferty) dodaj(PILOT.strona, w.parametr, w.ustalenie);
  // Tytuł i wynik każdego opisu wdrożenia (D-083) muszą być na stronie z pełnym opisem.
  for (const w of Object.values(dowody.wdrozenia)) dodaj(w.strona, w.tytul, ...(wynikOpisu(w) || []));
  return c;
}

const normalizuj = (s) => String(s).replace(/[\u00a0\u2007\u202f\u2009\u200a\u2002\u2003]/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Tekst treści gotowej strony: tylko <main> (#108: zdanie z nagłówka, stopki albo danych w <head> nie liczy się jako
 * obecne na stronie), bez znaczników, z rozwiniętymi encjami, ze zwykłymi spacjami. Strona bez <main> = null.
 */
export function tekstStrony(html) {
  const bez = String(html).replace(/<!--[\s\S]*?-->/g, ' ');
  const main = bez.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
  if (!main) return null;
  return normalizuj(dekoduj(main[1].replace(/<[^>]*>/g, ' ')));
}

/** Zwraca listę błędów: zdania, których nie ma już na wskazanej stronie w katalogu wynikowym. */
export function sprawdzCytaty(distDir, cytaty = wymaganeCytaty()) {
  const bledy = [];
  const teksty = new Map();
  for (const { plik, tekst } of cytaty) {
    if (!teksty.has(plik)) {
      const p = path.join(distDir, plik);
      teksty.set(plik, fs.existsSync(p) ? tekstStrony(fs.readFileSync(p, 'utf8')) ?? false : null);
    }
    const t = teksty.get(plik);
    if (t === null) bledy.push(`${plik}: brak strony w katalogu wynikowym`);
    else if (t === false) bledy.push(`${plik}: strona nie ma elementu <main>`);
    else if (!t.includes(normalizuj(tekst))) bledy.push(`${plik}: na stronie nie ma już zdania „${tekst}”`);
  }
  return bledy;
}

// ——— Integracja Astro ———

/**
 * @param {{ podstrony?: string[] }} opcje podstrony: nazwy plików podstron ofertowych (domyślnie tools/podstrony.json)
 */
export default function agenticWeb(opcje = {}) {
  return {
    name: 'revagy-agentic-web',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
        const zmodyfikowano = najnowszyLastmod(sitemap);
        const lustra = lustraMarkdown(adresyZSitemapy(sitemap));
        const podstrony = zbierzPodstrony(distDir, opcje.podstrony);
        const wiedza = zbierzWpisyWiedzy(distDir, lustra);
        const rss = fs.existsSync(path.join(distDir, SCIEZKA_RSS));
        const bledy = sprawdzCytaty(distDir);
        if (bledy.length) {
          throw new Error(`agentic-web: treść stron różni się od plików dla agentów (popraw stałe w integrations/agentic-web.mjs albo stronę):\n  - ${bledy.join('\n  - ')}`);
        }
        const pliki = zbudujWszystko({ zmodyfikowano, podstrony, lustra, wiedza, rss });
        zapiszPliki(distDir, pliki);
        logger.info(`pliki dla agentów: ${Object.keys(pliki).length} (data ${zmodyfikowano}, ${podstrony.length} podstron, ${wiedza.length} wpisów bloga, ${lustra.length} luster Markdown)`);
      },
    },
  };
}
