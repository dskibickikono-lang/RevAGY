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

// Tekst i wersja stanowią jedno wydanie informacji, zgodne z tabelą bramki (forms-gateway config/notices/).
// revagy-2026-11-v1 (D-075): bez Meta w odbiorcach formularza kontaktowego, ponieważ zdarzenia Lead przez Meta
// Conversions API są wysyłane wyłącznie po osobnej zgodzie marketingowej (art. 6 ust. 1 lit. a RODO).
export const KONTAKT_NOTICE = {
  version: 'revagy-2026-11-v1',
  text: 'Dane z formularza przetwarzamy, żeby odpowiedzieć na Twoje zapytanie (art. 6 ust. 1 lit. b lub f RODO). Administratorem jest Dawid Skibicki, prowadzący działalność pod marką REVAGY. Odbiorcy: Hetzner (serwer), Attio (CRM), Cloudflare Turnstile (ochrona przed spamem), Google (poczta i powiadomienia). Część z nich może przetwarzać dane poza EOG na podstawie standardowych klauzul umownych. Zapytanie przechowujemy przez czas obsługi i do 3 lat po jej zakończeniu. To nie jest zgoda na marketing. Szczegóły: ',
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

// Wersje językowe (D-103, T-20261221-200): teksty formularza dla stron rynku. Wartości pól (temat, wielkość firmy) i wersja
// informacji (KONTAKT_NOTICE.version) zostają te same co w PL, bo sprawdza je bramka formularza; zmienia się tylko tekst.
// Tekst informacji EN to tłumaczenie KONTAKT_NOTICE.text (zatwierdzony tekst pilotażu 22.12.2026).
export const FORMULARZ_RYNKU = {
  en: {
    pomoc: 'Fields marked “required” must be filled in.',
    pola: {
      name: 'Full name (required)',
      email: 'Work email (required)',
      company: 'Company (required)',
      phone: 'Phone (optional)',
      topic: 'Topic (required)',
      company_size: 'How many people work at your company? (optional)',
      message: 'Message (optional)',
    },
    wybierzTemat: 'Choose a topic',
    niePodaje: 'Prefer not to say',
    tematy: { audyt: 'Consultation on one process', wdrozenie: 'Implementation', 'kalkulator-roi': 'ROI calculator', inne: 'Other' } as Record<string, string>,
    skale: { '1-49': '1–49 people', '50-250': '50–250 people', '251-1000': '251–1,000 people', '1001-plus': 'More than 1,000 people' } as Record<string, string>,
    licznik: '0 / 4000 characters',
    pulapka: 'Leave this field empty',
    wyslij: 'Send enquiry',
    informacja: 'We process the data from this form to reply to your enquiry (Art. 6(1)(b) or (f) GDPR). The controller is Dawid Skibicki, trading as REVAGY. Recipients: Hetzner (server), Attio (CRM), Cloudflare Turnstile (spam protection), Google (email and notifications). Some of them may process data outside the EEA under standard contractual clauses. We keep the enquiry for as long as we handle it and for up to 3 years afterwards. This is not consent to marketing. Details: ',
    polityka: { href: '/en/privacy-policy.html', tekst: 'https://revagy.pl/en/privacy-policy.html' },
    bezJs: 'The form needs JavaScript to send. Write to: ',
  },
};
