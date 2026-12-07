// Dane strony „Zespół REVAGY” (/zespol-revagy.html), które wprowadza wyłącznie właściciel.
// Zasada jak w src/data/dowody.mjs: pole bez wartości to null (albo pusta lista). Strona pokazuje wtedy widoczną ramkę
// „do uzupełnienia”, nigdy wymyśloną liczbę. Wpisana liczba wymaga wiersza ze źródłem w tools/rejestr-twierdzen.json
// (kontrola treści pokaże, której brakuje).
// Nazw klientów tu nie ma: strona czyta je z src/data/dowody.mjs (nazwaSpolki, etykietaPowiazania).

/** @type {{ lacznaLiczbaWdrozen: string | null, liczbaBranz: string | null, branze: string[], zrzuty: { plik: string, alt: string, szerokosc: number, wysokosc: number, opis?: string }[] }} */
export const ZESPOL = {
  // Łączna liczba wdrożeń REVAGY. W repozytorium i rejestrze twierdzeń nie ma takiej liczby (D-034, D-054: liczby
  // wpisuje właściciel). Wartość: tekst z liczbą, np. „n wdrożeń”, razem z wierszem w rejestrze twierdzeń.
  lacznaLiczbaWdrozen: null,

  // Liczba branż. Nie ma zestawienia branż w materiałach, więc null. Poniższa lista to etykiety rodzajów firm, które
  // już występują na stronach (wdrozenia.astro: „Agencja pracy”, „Grupa spółek”; produkcja-i-logistyka.astro:
  // „Zakład produkcyjny”). To nie jest policzona liczba branż.
  liczbaBranz: null,
  branze: ['Agencja pracy', 'Grupa spółek', 'Zakład produkcyjny'],

  // Zrzuty ekranu z wdrożeń (produkcja klienta, bez danych osobowych). Każdy zrzut wymaga pisemnej zgody klienta (D-034).
  // W repozytorium nie ma zatwierdzonych zrzutów. Pozycja: { plik: '/assets/img/zespol/<nazwa>.jpg', opis, alt }
  // i dopiero wtedy sekcja pokazuje obraz zamiast ramki. Bez makiet udających zrzuty.
  zrzuty: [],
};

export const maLiczbe = (v) => typeof v === 'string' && v.trim() !== '';
