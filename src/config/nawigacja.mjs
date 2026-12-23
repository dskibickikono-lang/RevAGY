// Jedno źródło nawigacji, stopki i okruszków (T-053, D-064). Czytają je src/components/Naglowek.astro, Stopka.astro,
// Okruszki.astro, BreadcrumbList w src/layouts/BaseLayout.astro i PodstronaLayout.astro oraz test
// tools/tests/nawigacja.test.cjs (porównanie z wyrocznią NAWIGACJA_D064 z tools/lib/smoke.cjs).
// Adresy od katalogu głównego (/plik.html, /#sekcja): ten sam zapis na 17 stronach, także na zagnieżdżonym adresie 404.
// Plik .mjs bez zależności Astro, żeby dało się go sprawdzić zwykłym `node`.

import { MARKA } from './marka.mjs';
import { RYNKI_OBCE, rynekPliku, wpisPliku, widoczna } from './rynki.mjs';

const link = (etykieta, href) => Object.freeze({ etykieta, href });

// Trzy grupy (D-064; „Rozwiązania” 5 linków od D-091, „Dla działów” 6 linków od D-098). Kolejność i etykiety są wspólne
// dla nagłówka i stopki.
// Grupa „Wiedza”: „Wszystkie artykuły” (listing bloga) zamiast „Ile kosztuje audyt automatyzacji” (D-067, T-20261204-011).
export const GRUPY = Object.freeze([
  Object.freeze({ id: 'rozwiazania', etykieta: 'Rozwiązania', linki: Object.freeze([
    link('Automatyzacja procesów', '/dla-firm.html'),
    link('Agenci AI', '/agenci-ai.html'),
    link('Lead Engine', '/lead-engine.html'),
    link('Integracja systemów', '/integracja-systemow.html'),
    link('Dane i bezpieczeństwo', '/dane-i-bezpieczenstwo.html'),
  ]) }),
  Object.freeze({ id: 'dzialy', etykieta: 'Dla działów', linki: Object.freeze([
    link('Sprzedaż', '/sprzedaz.html'),
    link('Marketing i RevOps', '/marketing-revops.html'),
    link('Finanse', '/finanse.html'),
    link('Kadry i płace', '/kadry-i-place.html'),
    link('Obsługa klienta', '/obsluga-klienta.html'),
    link('Produkcja i logistyka', '/produkcja-i-logistyka.html'),
  ]) }),
  Object.freeze({ id: 'wiedza', etykieta: 'Wiedza', linki: Object.freeze([
    link('Jak wybrać pierwszy proces', '/wiedza/jak-wybrac-pierwszy-proces.html'),
    link('Porównanie rozwiązań', '/wiedza/porownanie-rozwiazan.html'),
    link('Wszystkie artykuły', '/wiedza.html'),
    link('Ile kosztuje ręczne przepisywanie danych', '/wiedza/koszt-recznego-przepisywania-danych.html'),
  ]) }),
]);

// Kanał RSS bloga: odnośnik w dolnym wierszu stopki (D-067).
export const KANAL_RSS = link('Kanał RSS', '/wiedza/rss.xml');

// Wersje językowe w stopce stron polskich (D-103, decyzja właściciela 23.12.2026 „Tak, z linkiem w stopce PL”):
// jeden odnośnik na publiczny rynek, którego strona startowa jest zatwierdzona. Etykieta w języku rynku.
export const WERSJE_STOPKI = Object.freeze(RYNKI_OBCE.filter((r) => {
  const plik = `${r.prefiks}/index.html`;
  const w = wpisPliku(plik)?.wersje.find((x) => x.plik === plik);
  return Boolean(w && widoczna(w));
}).map((r) => Object.freeze({ etykieta: r.nazwa, href: `/${r.prefiks}/`, hreflang: r.lang, lang: r.lang })));

// Link bezpośredni w pasku (poza grupami).
export const BEZPOSREDNI = link('Przykłady wdrożeń', '/wdrozenia.html');

// Para CTA: na komputerze w pasku po prawej, na telefonie przypięta u dołu otwartego menu. „Konsultacja” to skrócony
// napis tego samego celu na zamkniętym pasku telefonu.
export const CTA = Object.freeze({
  kalkulator: link('Policz oszczędność czasu', '/#kalkulator'),
  konsultacja: Object.freeze({ etykieta: 'Umów konsultację', kompakt: 'Konsultacja', href: '/kontakt.html' }),
});

// Stopka: 5 kolumn. Trzy pierwsze to te same grupy co w menu (te same etykiety i adresy).
export const STOPKA = Object.freeze([
  ...GRUPY.map((g) => Object.freeze({ naglowek: g.etykieta, linki: g.linki })),
  Object.freeze({ naglowek: 'Firma', linki: Object.freeze([
    link('O REVAGY', '/o-revagy.html'),
    BEZPOSREDNI,
    link('Jak wdrażamy', '/#proces'),
    link('Pakiety', '/#pakiety'),
    link('FAQ', '/#faq'),
    CTA.kalkulator,
  ]) }),
  Object.freeze({ naglowek: 'Kontakt', linki: Object.freeze([
    link(CTA.konsultacja.etykieta, CTA.konsultacja.href),
    link(MARKA.email, `mailto:${MARKA.email}`),
    link(MARKA.telefonCzytelny, `tel:${MARKA.telefon}`),
    Object.freeze({ etykieta: 'LinkedIn', href: MARKA.profile[0], rel: 'me' }),
  ]) }),
]);

// Ścieżka bieżącej strony z adresu kanonicznego (https://revagy.pl/finanse.html → /finanse.html). Bez adresu (404): null.
export function sciezkaZAdresu(adres) {
  if (!adres) return null;
  const u = new URL(adres);
  if (u.origin !== new URL(MARKA.url).origin) throw new Error(`nawigacja: adres spoza ${MARKA.url}: ${adres}`);
  return u.pathname;
}

// Okruszki: wspólne dla BreadcrumbList (adres) i widocznej ścieżki (href). Podstrony w katalogu głównym: 2 poziomy
// (D-064). Strony w podkatalogu (blog /wiedza/, P-2 z 05.12.2026) podają poziomy pośrednie, np.
// [{ nazwa: 'Wiedza', href: '/wiedza.html' }, { nazwa: 'Finanse', href: '/wiedza/finanse.html' }] → 3–4 poziomy.
// Poziom pośredni ma adres od / do pliku .html w serwisie (#110).
const SCIEZKA_POSREDNIA = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.html$/;

export function okruszkiStrony(nazwa, adres, posrednie = []) {
  if (typeof nazwa !== 'string' || !nazwa.trim()) throw new Error('nawigacja: okruszek wymaga nazwy strony.');
  if (!Array.isArray(posrednie)) throw new Error('nawigacja: poziomy pośrednie okruszków muszą być listą.');
  const sciezka = sciezkaZAdresu(adres);
  const start = startOkruszkow(sciezka);
  // Strona startowa rynku (np. /en/) ma jeden poziom okruszków: samą siebie.
  if (start.href === sciezka && !posrednie.length) return [{ ...start, nazwa }];
  const srodek = posrednie.map((p, i) => {
    if (!p || typeof p.nazwa !== 'string' || !p.nazwa.trim() || typeof p.href !== 'string' || !SCIEZKA_POSREDNIA.test(p.href)) {
      throw new Error(`nawigacja: poziom pośredni ${i + 1} musi mieć postać { nazwa: '…', href: '/plik.html' } (jest: ${JSON.stringify(p)}).`);
    }
    if (p.href === sciezka) throw new Error(`nawigacja: poziom pośredni ${p.href} jest bieżącą stroną.`);
    return { nazwa: p.nazwa, adres: new URL(p.href, MARKA.url).href, href: p.href };
  });
  return [
    start,
    ...srodek,
    { nazwa, adres, href: sciezka },
  ];
}

// Wersje językowe (D-103, T-20261221-200): nawigacja stron w katalogu rynku. Polskie GRUPY, STOPKA i CTA zostają
// bez zmian; strona rynku dostaje własne, krótkie menu tylko ze stron, które mają wersję w jej języku, bez linków do
// polskiej części serwisu (poza przełącznikiem języka i oznaczonymi pozycjami „in Polish”). Menu EN pilotażu czeka
// na ocenę właściciela razem z PR (przed publikacją).
export const NAWIGACJA_RYNKOW = Object.freeze({
  en: Object.freeze({
    start: link('Home', '/en/'),
    logo: 'REVAGY, home page',
    menu: Object.freeze([
      link('Marketing and RevOps', '/en/marketing-revops.html'),
      link('Case study', '/en/case-studies/single-intake-for-ad-leads.html'),
      link('About', '/en/about.html'),
    ]),
    konsultacja: Object.freeze({ etykieta: 'Book a consultation', kompakt: 'Consultation', href: '/en/contact.html' }),
    etykiety: Object.freeze({
      nawigacja: 'Main navigation', otworz: 'Open menu', zamknij: 'Close menu', okruszki: 'Breadcrumbs',
      przelacznik: 'Language', przejdz: 'Skip to content',
    }),
    stopka: Object.freeze({
      opis: 'Process automation and AI implementation for B2B companies.',
      kolumny: Object.freeze([
        Object.freeze({ naglowek: 'Company', linki: Object.freeze([
          link('About REVAGY', '/en/about.html'),
          link('Marketing and RevOps', '/en/marketing-revops.html'),
          link('Case study', '/en/case-studies/single-intake-for-ad-leads.html'),
        ]) }),
        Object.freeze({ naglowek: 'Contact', linki: Object.freeze([
          link('Book a consultation', '/en/contact.html'),
          link(MARKA.email, `mailto:${MARKA.email}`),
          link(MARKA.telefonCzytelny, `tel:${MARKA.telefon}`),
          Object.freeze({ etykieta: 'LinkedIn', href: MARKA.profile[0], rel: 'me' }),
        ]) }),
      ]),
      prywatnosc: link('Privacy policy', '/en/privacy-policy.html'),
      ustawienia: 'Privacy settings',
      zastrzezenie: 'Screens and company names in the examples are illustrative. System names belong to their owners and show example integration directions.',
      nip: 'Tax ID (NIP)',
    }),
  }),
});

/** Nawigacja rynku ścieżki ('/en/…' → wpis en) albo null dla polskiej strony. */
export function nawigacjaRynku(sciezka) {
  if (typeof sciezka !== 'string' || !sciezka.startsWith('/')) return null;
  const r = rynekPliku(sciezka.slice(1));
  if (!r.prefiks) return null;
  const n = NAWIGACJA_RYNKOW[r.kod];
  if (!n) throw new Error(`nawigacja: brak nawigacji rynku „${r.kod}” (NAWIGACJA_RYNKOW).`);
  return n;
}

// Pierwszy poziom okruszków: strona główna rynku ścieżki (polska: „Strona główna” → /).
function startOkruszkow(sciezka) {
  const n = nawigacjaRynku(sciezka);
  if (!n) return { nazwa: 'Strona główna', adres: MARKA.url, href: '/' };
  return { nazwa: n.start.etykieta, adres: new URL(n.start.href, MARKA.url).href, href: n.start.href };
}
