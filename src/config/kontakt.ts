import { PUBLIC_TURNSTILE_SITEKEY } from 'astro:env/client';

// Zmienna zadeklarowana w astro.config.mjs (env.schema). Pusta = jawny tryb bez formularza (wariant mailto).
export const TURNSTILE_SITEKEY = (PUBLIC_TURNSTILE_SITEKEY || '').trim();

// Klucz witryny Turnstile: cyfra, „x” i co najmniej 20 znaków (np. 0x4AAA…, klucze testowe 1x…, 2x…, 3x…).
if (TURNSTILE_SITEKEY && !/^[0-9]x[0-9A-Za-z_-]{20,}$/.test(TURNSTILE_SITEKEY)) {
  throw new Error('PUBLIC_TURNSTILE_SITEKEY ma nieprawidłowy format (oczekiwano klucza witryny Turnstile, np. 0x4AAA…).');
}
if (!TURNSTILE_SITEKEY) {
  console.warn('[kontakt] PUBLIC_TURNSTILE_SITEKEY jest pusty: build BEZ formularza (wariant mailto).');
}

// Tekst i wersja stanowią jedno wydanie informacji, zgodne z tabelą bramki.
// revagy-2026-12-v1 (T-20261208-001): dopisana Meta (Conversions API). Poprzednie wydanie revagy-2026-11-v1 bez Meta.
// Nowa wersja musi być wcześniej w tabeli wydań forms-gateway (config/brands.toml + config/notices/), inaczej bramka
// odpowie 409 notice_outdated (docs/meta-capi.md, kolejność wdrożenia).
export const KONTAKT_NOTICE = {
  version: 'revagy-2026-12-v1',
  text: 'Dane z formularza przetwarzamy, żeby odpowiedzieć na Twoje zapytanie (art. 6 ust. 1 lit. b lub f RODO). Administratorem jest Dawid Skibicki, prowadzący działalność pod marką REVAGY. Odbiorcy: Hetzner (serwer), Attio (CRM), Cloudflare Turnstile (ochrona przed spamem), Google (poczta i powiadomienia), Meta (pomiar skuteczności reklam: zdarzenie wysłania formularza ze skrótem e-maila i telefonu, bez treści wiadomości). Część z nich może przetwarzać dane poza EOG na podstawie standardowych klauzul umownych. Zapytanie przechowujemy przez czas obsługi i do 3 lat po jej zakończeniu. To nie jest zgoda na marketing. Szczegóły: ',
  url: 'https://revagy.pl/polityka-prywatnosci.html',
};

// Opcje pól „Temat” i „Wielkość firmy” formularza (#106): jedno źródło dla FormularzKontaktowy.astro.
// public/assets/js/kontakt.js sprawdza wartości z opcji <select> na stronie. Wartości muszą zgadzać się z bramką formularza.
export const TEMATY_KONTAKTU = [
  { wartosc: 'audyt', etykieta: 'Konsultacja jednego procesu' },
  { wartosc: 'wdrozenie', etykieta: 'Wdrożenie' },
  { wartosc: 'kalkulator-roi', etykieta: 'Kalkulator zwrotu (ROI)' },
  { wartosc: 'inne', etykieta: 'Inne' },
];
// Wielkość firmy (#124, wariant A+, decyzja właściciela 07.12.2026): pole `company_size` kontraktu lead.v2.
// Wartości = biała lista bramki (forms-gateway `company_sizes`) i opcje atrybutu Attio „Wielkość firmy”.
export const SKALE_KONTAKTU = [
  { wartosc: '1-49', etykieta: '1–49 osób' },
  { wartosc: '50-250', etykieta: '50–250 osób' },
  { wartosc: '251-1000', etykieta: '251–1000 osób' },
  { wartosc: '1001-plus', etykieta: 'Powyżej 1000 osób' },
];

// Strona rezerwacji terminu konsultacji w Kalendarzu Google (D-082, karta T-20261212-044). Adres podaje tylko właściciel
// (13.12.2026); slot 25 minut i godziny ustawia w Kalendarzu Google. Ten sam adres wpisany jest w public/assets/js/kontakt.js
// (podziękowanie po wysłaniu formularza); tools/test-formularz.cjs pilnuje zgodności. Odnośnik otwiera nową kartę, bez iframe i bez zmian CSP.
export const REZERWACJA_TERMINU = 'https://calendar.app.google/E5uMoi8Bxre3qy8Y6';

// Wstępne wypełnienie formularza z odnośnika agenta AI (D-081): ?temat=&wielkosc=&proces=. temat i wielkosc tylko z opcji
// powyższych list; proces trafia do pola wiadomości jako zwykły tekst, do 500 znaków. Formularz nigdy nie wysyła się sam.
export const PROCES_Z_ODNOSNIKA_MAX = 500;
