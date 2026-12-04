// Jedno źródło nawigacji, stopki i okruszków (T-053, D-064). Czytają je src/components/Naglowek.astro, Stopka.astro,
// Okruszki.astro, BreadcrumbList w src/layouts/BaseLayout.astro i PodstronaLayout.astro oraz test
// tools/tests/nawigacja.test.cjs (porównanie z wyrocznią NAWIGACJA_D064 z tools/lib/smoke.cjs).
// Adresy od katalogu głównego (/plik.html, /#sekcja): ten sam zapis na 17 stronach, także na zagnieżdżonym adresie 404.
// Plik .mjs bez zależności Astro, żeby dało się go sprawdzić zwykłym `node`.

import { MARKA } from './marka.mjs';

const link = (etykieta, href) => Object.freeze({ etykieta, href });

// Trzy symetryczne grupy 4/4/4 (D-064). Kolejność i etykiety są wspólne dla nagłówka i stopki.
export const GRUPY = Object.freeze([
  Object.freeze({ id: 'rozwiazania', etykieta: 'Rozwiązania', linki: Object.freeze([
    link('Automatyzacja procesów', '/dla-firm.html'),
    link('Agenci AI', '/agenci-ai.html'),
    link('Integracja systemów', '/integracja-systemow.html'),
    link('Dane i bezpieczeństwo', '/dane-i-bezpieczenstwo.html'),
  ]) }),
  Object.freeze({ id: 'dzialy', etykieta: 'Dla działów', linki: Object.freeze([
    link('Sprzedaż', '/sprzedaz.html'),
    link('Finanse', '/finanse.html'),
    link('Kadry i płace', '/kadry-i-place.html'),
    link('Produkcja i logistyka', '/produkcja-i-logistyka.html'),
  ]) }),
  Object.freeze({ id: 'wiedza', etykieta: 'Wiedza', linki: Object.freeze([
    link('Jak wybrać pierwszy proces', '/jak-wybrac-pierwszy-proces.html'),
    link('Porównanie rozwiązań', '/porownanie-rozwiazan.html'),
    link('Ile kosztuje audyt automatyzacji', '/ile-kosztuje-audyt-automatyzacji.html'),
    link('Ile kosztuje ręczne przepisywanie danych', '/koszt-recznego-przepisywania-danych.html'),
  ]) }),
]);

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
    BEZPOSREDNI,
    link('Jak wdrażamy', '/#proces'),
    link('Pakiety', '/#pakiety'),
    link('FAQ', '/#faq'),
    CTA.kalkulator,
  ]) }),
  Object.freeze({ naglowek: 'Kontakt', linki: Object.freeze([
    link(CTA.konsultacja.etykieta, CTA.konsultacja.href),
    link(MARKA.email, `mailto:${MARKA.email}`),
    link('+48 504 037 538', 'tel:+48504037538'),
    Object.freeze({ etykieta: 'LinkedIn', href: 'https://www.linkedin.com/company/revagy/', rel: 'me' }),
  ]) }),
]);

// Ścieżka bieżącej strony z adresu kanonicznego (https://revagy.pl/finanse.html → /finanse.html). Bez adresu (404): null.
export function sciezkaZAdresu(adres) {
  if (!adres) return null;
  const u = new URL(adres);
  if (u.origin !== new URL(MARKA.url).origin) throw new Error(`nawigacja: adres spoza ${MARKA.url}: ${adres}`);
  return u.pathname;
}

// Okruszki 2-poziomowe: wspólne dla BreadcrumbList (adres) i widocznej ścieżki (href).
export function okruszkiStrony(nazwa, adres) {
  if (typeof nazwa !== 'string' || !nazwa.trim()) throw new Error('nawigacja: okruszek wymaga nazwy strony.');
  const sciezka = sciezkaZAdresu(adres);
  return [
    { nazwa: 'Strona główna', adres: MARKA.url, href: '/' },
    { nazwa, adres, href: sciezka },
  ];
}
