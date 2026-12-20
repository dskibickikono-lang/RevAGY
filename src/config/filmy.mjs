// Miejsca na filmy na podstronach (D-022, plan rozdział 3.1).
// Stan wybiera build po obecności plików w public/assets/video/:
//   „film” — są wszystkie trzy: <nazwa>.webm, <nazwa>.mp4 i kadr startowy <nazwa>.jpg,
//   „kadr” — nie ma żadnego z nich; strona pokazuje obraz <nazwa>-kadr.jpg (1600×900).
// Niekompletny zestaw (jeden albo dwa z trzech plików) to błąd builda.
// Ścieżki liczone od process.cwd(), czyli od katalogu repozytorium, w którym działa `astro build`.

import fs from 'node:fs';
import path from 'node:path';
import { jestDataKalendarzowa } from './daty.mjs';

export const FILMY = {
  'integracja-systemow': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: rekord pracownika przeniesiony z systemu HR do kadr i płac, każde pole po kontroli, wpis w dzienniku zapisów',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: rekord pracownika przechodzi z systemu HR do kadr i płac',
    // VideoObject.name i VideoObject.description.
    tytul: 'Rekord pracownika z systemu HR w kadrach i płacach, wpisany raz',
    opis: 'Pięć pól przechodzi z systemu HR do programu kadrowo-płacowego. Każde mija swoją kontrolę, stawka poza zakresem czeka na decyzję człowieka, a zapis trafia do dziennika. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy (F1): czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 14,
    dataPublikacji: '2026-11-22',
  },
  'wdrozenia': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Cztery kafle obok siebie: umowa w dwóch systemach, raport z trzech źródeł, alert o kończącym się zezwoleniu i zgłoszenie kandydata w systemie. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: cztery procesy przed i po połączeniu systemów',
    // VideoObject.name i VideoObject.description.
    tytul: 'Cztery procesy przed i po połączeniu systemów',
    opis: 'Umowa trafia z dokumentu do systemu HR oraz do kadr i płac, trzy źródła składają się w jeden raport zarządu, alert o kończącym się zezwoleniu przychodzi 30 dni przed końcem ważności, a zgłoszenie kandydata trafia do systemu rekrutacyjnego. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy: czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 14,
    dataPublikacji: '2026-11-22',
  },
  'dla-firm': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Cztery szczeble obok siebie: karta procesu, raport z audytu, działający przepływ między systemami i raport z opieki. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: od konsultacji do opieki, cztery kroki współpracy',
    // VideoObject.name i VideoObject.description.
    tytul: 'Cztery kroki współpracy: od konsultacji do opieki',
    opis: 'Konsultacja kończy się kartą procesu, audyt raportem z zakresem wdrożenia, wdrożenie działającym przepływem między systemami, a opieka monitoringiem i raportem okresowym. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy: czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 12,
    dataPublikacji: '2026-11-22',
  },
  'dane-i-bezpieczenstwo': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Schemat: dwa systemy firmy połączone integracją z oznaczonym zakresem dostępu, pod nimi dziennik z wpisem zawierającym poprzednią wartość i etykieta „miejsce przetwarzania wskazane w umowie powierzenia”. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: dane przechodzą przez integrację z minimalnym zakresem dostępu i dziennikiem',
    // VideoObject.name i VideoObject.description.
    tytul: 'Dostęp tylko do potrzebnych pól, wyjątek u człowieka',
    opis: 'Rekord przechodzi z systemu źródłowego do docelowego przez integrację, która widzi tylko uzgodnione pola. Wartość powyżej progu czeka na decyzję osoby po stronie klienta, a zapis trafia do dziennika z poprzednią wartością. Miejsce przetwarzania wskazuje umowa powierzenia. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy (F4): czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 12,
    dataPublikacji: '2026-11-22',
  },
  'produkcja-i-logistyka': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Oś czasu pilota od dnia 1 do dnia 14. Na końcu osi karta „Kryterium sukcesu” z zaznaczonym wynikiem i dwoma przyciskami decyzji: „Pakiet” i „Koniec pilota”. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: 14 dni pilota na jednej linii produkcyjnej',
    // VideoObject.name i VideoObject.description.
    tytul: 'Pilot na jednej linii produkcyjnej, od dnia 1 do dnia 14',
    opis: 'Na początku pilota dostęp do systemów i kryterium sukcesu zapisane w umowie. Dane z hali trafiają do raportu zmianowego bez przepisywania, rozbieżność zatwierdza kierownik zmiany, a na końcu wynik jest porównany z kryterium i zapada decyzja. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy: czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 14,
    dataPublikacji: '2026-11-22',
  },
  'finanse': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: faktura kosztowa po odczycie i kontroli pól, z propozycją opisu i dekretacji, czeka na akceptację osoby z działu finansów. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: faktura kosztowa od odbioru do akceptacji człowieka',
    // VideoObject.name i VideoObject.description.
    tytul: 'Faktura kosztowa od odbioru do akceptacji',
    opis: 'Faktura kosztowa trafia do jednej kolejki, jej pola są odczytane i sprawdzone, a propozycja opisu i dekretacji czeka na akceptację osoby po stronie klienta. Po akceptacji faktura trafia do programu księgowego. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy: czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 14,
    dataPublikacji: '2026-11-22',
  },
  'kadry-i-place': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: arkusz godzin po odczycie i kontroli pól, jedna pozycja poza zakresem nie została zapisana i czeka na decyzję osoby z kadr i płac. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: godziny z arkusza trafiają do kadr i płac, wyjątek czeka na decyzję człowieka',
    // VideoObject.name i VideoObject.description.
    tytul: 'Godziny z arkusza w kadrach i płacach, wpisane raz',
    opis: 'Arkusz godzin trafia do jednej kolejki, jego pola są odczytane i sprawdzone przed zapisem. Pozycja poza zakresem nie jest zapisywana i czeka na decyzję osoby po stronie klienta, a pozostałe trafiają do programu kadrowo-płacowego. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy (F7): czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 14,
    dataPublikacji: '2026-11-29',
  },
  'sprzedaz': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: zapytanie z formularza na stronie po odczycie i kontroli pól, zapisane w CRM z oceną według kryteriów, handlowcem przypisanym według regionu i zadaniem dla handlowca; powiadomienie do handlowca wysłane. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: zapytanie od odbioru do przypisania handlowca',
    // VideoObject.name i VideoObject.description.
    tytul: 'Zapytanie od odbioru do przypisania handlowca',
    opis: 'Zapytanie trafia do jednej kolejki, jego pola są odczytane i sprawdzone, a zapytanie trafia do CRM z oceną według kryteriów zespołu sprzedaży, handlowcem przypisanym według jego reguł i zadaniem dla handlowca. Handlowiec dostaje powiadomienie. Dane na ekranach są poglądowe.',
    // Uzupełnia etap filmowy (F8): czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 14,
    dataPublikacji: '2026-11-29',
  },
  // F9 (T-052, D-022, D-060): szkielet sceny z T-049 (rozdz. 2.6); stan „kadr”, czas i datę dopisze etap filmowy.
  // Tylko kroki potwierdzone w discovery Agenta CRM (D-063); bez nazw systemów (D-033) i form prawnych (D-027).
  'agenci-ai': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: wiadomość handlowca w komunikatorze zespołu, obok wpis w CRM utworzony przez agenta: firma znaleziona po NIP, uzupełnione puste pola, zadanie z terminem i numer wpisu odesłany do handlowca. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: agent AI zakłada wpis w CRM z wiadomości handlowca',
    // VideoObject.name i VideoObject.description.
    tytul: 'Wiadomość handlowca zamieniona we wpis w CRM',
    opis: 'Handlowiec pisze w komunikatorze zespołu, że firma prosi o ofertę. Agent sprawdza firmę po numerze NIP, uzupełnia w CRM tylko puste pola, zakłada zadanie z terminem i odpowiada numerem wpisu. Każda operacja trafia do dziennika. Dane na ekranach są poglądowe.',
  },
  // Lead Engine (D-053, #366): kadr poglądowy z tools/scenes/lead-engine.html, film powstanie później (D-022).
  'lead-engine': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: nowe ogłoszenie o pracę, obok sprawdzenie firmy po numerze NIP w rejestrach publicznych, reguły kwalifikacji i lead w CRM z przypisanym handlowcem według regionu oraz poranne podsumowanie w komunikatorze. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: Lead Engine zamienia ogłoszenie w zweryfikowanego leada w CRM',
    // VideoObject.name i VideoObject.description.
    tytul: 'Ogłoszenie o pracę zamienione w zweryfikowanego leada w CRM',
    opis: 'Nowe ogłoszenie trafia do silnika leadów. System ustala NIP firmy, uzupełnia dane z rejestrów publicznych, odrzuca powtórzenia i konkurencję, wyznacza region i przypisuje handlowca, a lead trafia do CRM i porannego podsumowania w komunikatorze. Dane na ekranach są poglądowe.',
  },
  // #367 (T-20261219-367): miejsce na film strony /obsluga-klienta.html; stan „kadr” (scena tools/scenes/obsluga-klienta.html),
  // czas i datę dopisze etap filmowy. Bez nazw systemów (D-033) i form prawnych (D-027), bez liczb.
  'obsluga-klienta': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: reklamacja z poczty po odczycie i kontroli pól (klient, zamówienie, czego dotyczy, zdjęcia, status dostawy z systemu zamówień), przekazana osobie z zespołu obsługi z kompletem danych; potwierdzenie wysłane do klienta, decyzja o reklamacji zostaje u człowieka. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Animacja: reklamacja od odbioru do przekazania osobie z zespołu obsługi',
    // VideoObject.name i VideoObject.description.
    tytul: 'Reklamacja z kompletem danych u osoby z zespołu obsługi',
    opis: 'Wiadomość klienta trafia do jednej kolejki, jej pola są odczytane i sprawdzone, a status dostawy dopisany z systemu zamówień. Zgłoszenie z kompletem danych trafia do osoby z zespołu obsługi, klient dostaje potwierdzenie przyjęcia, a decyzja o reklamacji zostaje u człowieka. Dane na ekranach są poglądowe.',
  },
  // #312 (T-20261219-312): film strony /marketing-revops.html. #319 (T-20261219-319): stan „film”, SPOTKAJ STUDIO (zespół REVAGY),
  // 75 s, sześć ujęć z napisami w kadrze, bez dźwięku (głos i awatar #320 później). Bez nazw systemów (D-033), bez liczb.
  'marketing-revops': {
    // Tekst zastępczy obrazu w stanie „kadr”.
    alt: 'Poglądowy ekran: lead z reklamy z formularzem trafia do jednego wlotu, jego pola są odczytane i sprawdzone, kanał i kampania zapisane, duplikat połączony; lead w CRM przypisany osobie z kolejki po kolei, z przypomnieniem przy braku kontaktu w ustalonym czasie. Dane poglądowe.',
    // aria-label znacznika wideo w stanie „film”.
    etykieta: 'Film z napisami: lead z reklamy od jednego wlotu do CRM, pomiar kampanii i treści publikowane po akceptacji człowieka',
    // VideoObject.name i VideoObject.description.
    tytul: 'Od reklamy do rozmowy handlowca: leady, kampanie i treści z akceptacją',
    opis: 'Leady z reklam, strony i skrzynki trafiają do jednego wlotu, gdzie ich pola są sprawdzone, a kanał i kampania zapisane. Lead trafia do CRM z oceną według kryteriów zespołu i do osoby z kolejki, a brak kontaktu wywołuje przypomnienie. Panel pokazuje, które kampanie dają leady sprzedażowe, a szkic treści i zmiana budżetu czekają na akceptację człowieka. Film SPOTKAJ STUDIO, zespołu REVAGY. Dane na ekranach są poglądowe.',
    // Etap filmowy (#319): czas w sekundach i data publikacji RRRR-MM-DD.
    czasSekundy: 75,
    dataPublikacji: '2026-12-19',
  },
};

// Filmy strony głównej (T-047). Nie są miejscami na film podstron (D-022), więc nie ma ich w FILMY:
// render-media i tools/media-plan.cjs ich nie obejmują. Główny film demonstracyjny (sekcja #film) ma węzeł
// VideoObject w danych strukturalnych strony głównej; hero i pulpit mają tylko opis dla czytników (aria-label).
// Czas i wymiary sprawdza walidator z nagłówka pliku MP4 (tools/lib/mp4.cjs), data to dzień commita
// z bieżącą wersją pliku (8219d0d, T-045, D-027).
export const FILMY_GLOWNEJ = {
  'agent-demo': {
    etykieta: 'Animacja: agent AI obsługuje zapytanie ofertowe',
    tytul: 'Zapytanie ofertowe obsłużone przez agenta AI',
    opis: 'Agent AI czyta wiadomość z zapytaniem, sprawdza stan w systemie ERP, przygotowuje ofertę i prosi człowieka o akceptację. Dane na ekranach są poglądowe.',
    czasSekundy: 14,
    dataPublikacji: '2026-11-29',
    poster: 'assets/video/agent-demo.jpg',
    webm: 'assets/video/agent-demo.webm',
    mp4: 'assets/video/agent-demo.mp4',
    stan: 'film',
  },
  // hero-flow i dashboard: bez VideoObject (tło i ilustracja), ale ścieżki też tylko tutaj (#116).
  'hero-flow': {
    etykieta: 'Animacja w tle: formularz, e-mail i zamówienie PDF przechodzą przez agenta AI do CRM, oferty, ERP i magazynu',
    poster: 'assets/video/hero-flow.jpg',
    webm: 'assets/video/hero-flow.webm',
    mp4: 'assets/video/hero-flow.mp4',
  },
  'dashboard': {
    etykieta: 'Animacja: pulpit zarządczy z odzyskanymi godzinami i wykonanymi zadaniami, dane poglądowe',
    poster: 'assets/video/dashboard.jpg',
    webm: 'assets/video/dashboard.webm',
    mp4: 'assets/video/dashboard.mp4',
  },
};

const NAZWA = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const WYMIARY_KADRU = { szerokosc: 1600, wysokosc: 900 };

export function katalogFilmow() {
  return path.join(process.cwd(), 'public', 'assets', 'video');
}

// Zwraca opis miejsca na film: stan, metadane i ścieżki względne (bez ukośnika na początku).
export function stanFilmu(nazwa, katalog = katalogFilmow()) {
  if (typeof nazwa !== 'string' || !NAZWA.test(nazwa)) {
    throw new Error(`Miejsce na film: nieprawidłowa nazwa „${nazwa}”.`);
  }
  const meta = FILMY[nazwa];
  if (!meta) {
    throw new Error(`Miejsce na film „${nazwa}”: brak wpisu w src/config/filmy.mjs.`);
  }
  for (const pole of ['alt', 'etykieta', 'tytul', 'opis']) {
    if (typeof meta[pole] !== 'string' || !meta[pole].trim()) {
      throw new Error(`Miejsce na film „${nazwa}”: puste pole „${pole}” w src/config/filmy.mjs.`);
    }
  }

  const pliki = {
    webm: `assets/video/${nazwa}.webm`,
    mp4: `assets/video/${nazwa}.mp4`,
    poster: `assets/video/${nazwa}.jpg`,
    kadr: `assets/video/${nazwa}-kadr.jpg`,
  };
  const jest = (rel) => fs.existsSync(path.join(katalog, path.basename(rel)));
  const filmowe = ['webm', 'mp4', 'poster'];
  const obecne = filmowe.filter((k) => jest(pliki[k]));

  if (obecne.length > 0 && obecne.length < filmowe.length) {
    const brak = filmowe.filter((k) => !obecne.includes(k)).map((k) => path.basename(pliki[k]));
    throw new Error(`Miejsce na film „${nazwa}”: niekompletny zestaw plików w public/assets/video/. Brakuje: ${brak.join(', ')}. Dodaj komplet (.webm, .mp4, .jpg) albo usuń wszystkie trzy.`);
  }

  if (obecne.length === filmowe.length) {
    if (!Number.isInteger(meta.czasSekundy) || meta.czasSekundy <= 0) {
      throw new Error(`Miejsce na film „${nazwa}”: pliki filmu są w public/assets/video/, ale w src/config/filmy.mjs brakuje „czasSekundy” (liczba całkowita sekund).`);
    }
    if (!jestDataKalendarzowa(meta.dataPublikacji)) {
      throw new Error(`Miejsce na film „${nazwa}”: pliki filmu są w public/assets/video/, ale w src/config/filmy.mjs brakuje „dataPublikacji” w postaci RRRR-MM-DD.`);
    }
    return { nazwa, stan: 'film', ...meta, ...pliki };
  }

  if (!jest(pliki.kadr)) {
    // Nie zatrzymujemy builda: kadr powstaje w osobnym kroku (tools/render-kadr.cjs, D-032).
    // Brak pliku i tak zatrzyma walidator odwołań lokalnych (tools/validate-dist.cjs).
    console.warn(`[filmy] Miejsce na film „${nazwa}”: brak ${path.basename(pliki.kadr)} w public/assets/video/. Uruchom: node tools/render-kadr.cjs ${nazwa}`);
  }
  return { nazwa, stan: 'kadr', ...meta, ...pliki };
}

// Węzeł VideoObject do grafu danych strukturalnych — tylko w stanie „film”, inaczej null.
// adresBazowy: MARKA.url, np. 'https://revagy.pl/'.
// id: identyfikator węzła (domyślnie <adres strony>#film); idStrony: @id węzła WebPage, do którego film należy.
export function videoObject(film, adresBazowy, adresStrony, { id = `${adresStrony}#film`, idStrony = `${adresStrony}#strona` } = {}) {
  if (!film || film.stan !== 'film') return null;
  const abs = (rel) => new URL(rel, adresBazowy).href;
  return {
    '@type': 'VideoObject',
    '@id': id,
    name: film.tytul,
    description: film.opis,
    thumbnailUrl: abs(film.poster),
    contentUrl: abs(film.mp4),
    uploadDate: film.dataPublikacji,
    duration: `PT${film.czasSekundy}S`,
    width: WYMIARY_KADRU.szerokosc,
    height: WYMIARY_KADRU.wysokosc,
    inLanguage: 'pl-PL',
    isPartOf: { '@id': idStrony },
  };
}
