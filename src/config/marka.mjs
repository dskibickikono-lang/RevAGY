// Jedno źródło danych marki REVAGY: dane strukturalne (JSON-LD) w BaseLayout
// i nagłówek plików llms.txt / llms-full.txt (integrations/llms-txt.mjs).
// Graf strony głównej (grafStronyGlownej) składa węzły Organization (z katalogiem ofert), WebSite, WebPage,
// FAQPage i VideoObject z danych przekazanych przez src/pages/index.astro — tych samych, które strona pokazuje.
// Stopka (src/components/Stopka.astro) i kolumna „Kontakt” (src/config/nawigacja.mjs) czytają dane rejestrowe,
// e-mail, telefon i profil z tego obiektu (D-007, #107).
// Plik .mjs, a nie .ts, bo czyta go też astro.config.mjs.

export const MARKA = {
  nazwa: 'REVAGY',
  url: 'https://revagy.pl/',
  // Słowa właściciela z profilu LinkedIn (opis + hasło, D-014, hasło skrócone w D-105) — trzymaj oba miejsca identyczne.
  opis:
    'Procesy robią się same. W REVAGY projektujemy i wdrażamy automatyzacje procesów oraz agentów AI dla firm B2B. ' +
    'Łączymy Twój CRM, ERP i skrzynki w jeden obieg, a powtarzalną pracę oddajemy agentom AI.',
  email: 'kontakt@revagy.pl',
  telefon: '+48504037538',
  telefonCzytelny: '+48 504 037 538',
  rokZalozenia: '2021',
  wlasciciel: 'Dawid Skibicki',
  nip: '7441749535',
  regon: '389229155',
  adres: {
    ulica: 'ul. Gabriela Narutowicza 7/7',
    kod: '14-200',
    miasto: 'Iława',
    kraj: 'PL',
  },
  logo: 'https://revagy.pl/assets/img/icon-512.png',
  obraz: 'https://revagy.pl/assets/img/og.jpg',
  // Profile marki poza stroną (D-011). Dopisuj tylko oficjalne profile REVAGY.
  profile: ['https://www.linkedin.com/company/revagy/'],
  // Kompetencje do Organization.knowsAbout: kategorie, bez nazw własnych systemów (D-033).
  tematy: [
    'automatyzacja procesów biznesowych',
    'agenci AI dla firm',
    'wdrożenia AI w firmach B2B',
    'integracje CRM i ERP',
    'automatyzacja finansów i faktur KSeF',
    'automatyzacja kadr i płac',
    'automatyzacja sprzedaży B2B',
    'automatyzacja kadr i rekrutacji',
    'automatyzacja dla agencji pracy',
    'obieg dokumentów',
  ],
};

// Węzeł Organization; katalog: opcjonalny OfferCatalog (Organization.hasOfferCatalog).
function organizacja(m, katalog) {
  const org = `${m.url}#organizacja`;
  return {
    '@type': 'Organization',
    '@id': org,
    name: m.nazwa,
    url: m.url,
    description: m.opis,
    email: m.email,
    telephone: m.telefon,
    foundingDate: m.rokZalozenia,
    logo: { '@type': 'ImageObject', url: m.logo, width: 512, height: 512 },
    image: m.obraz,
    taxID: m.nip,
    identifier: [{ '@type': 'PropertyValue', propertyID: 'REGON', value: m.regon }],
    address: {
      '@type': 'PostalAddress',
      streetAddress: m.adres.ulica,
      postalCode: m.adres.kod,
      addressLocality: m.adres.miasto,
      addressCountry: m.adres.kraj,
    },
    founder: { '@type': 'Person', name: m.wlasciciel },
    areaServed: { '@type': 'Country', name: 'Polska' },
    knowsAbout: m.tematy,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: m.email,
      telephone: m.telefon,
      availableLanguage: ['pl', 'en'],
    },
    sameAs: m.profile,
    ...(katalog ? { hasOfferCatalog: katalog } : {}),
  };
}

function witryna(m) {
  return {
    '@type': 'WebSite',
    '@id': `${m.url}#strona`,
    url: m.url,
    name: m.nazwa,
    inLanguage: 'pl-PL',
    publisher: { '@id': `${m.url}#organizacja` },
  };
}

export function grafOrganizacji(m = MARKA) {
  return { '@context': 'https://schema.org', '@graph': [organizacja(m), witryna(m)] };
}

/**
 * Graf danych strukturalnych strony głównej (T-047).
 * @param {object} a
 * @param {string} a.tytul      <title> strony (WebPage.headline)
 * @param {string} a.nazwa      nazwa strony (WebPage.name)
 * @param {string} a.opis       meta description (WebPage.description)
 * @param {string} a.aktualizacja data ostatniej zmiany treści RRRR-MM-DD (WebPage.dateModified)
 * @param {{pytanie: string, odpowiedz: string}[]} a.pytania ta sama lista, którą strona przekazuje do <Pytania> (FAQPage)
 * @param {{plik: string, nazwa: string, opis: string, rodzaj?: string, oferty?: object[]}[]} a.uslugi katalog ofert (OfferCatalog); oferty: Service.offers z cenami (#362)
 * @param {object|null} a.wideo gotowy węzeł VideoObject filmu strony (src/config/filmy.mjs) albo null
 */
export function grafStronyGlownej({ tytul, nazwa, opis, aktualizacja, pytania, uslugi, wideo }, m = MARKA) {
  for (const [pole, w] of Object.entries({ tytul, nazwa, opis, aktualizacja })) {
    if (typeof w !== 'string' || !w.trim()) throw new Error(`grafStronyGlownej: puste pole „${pole}”.`);
  }
  if (!Array.isArray(pytania) || !pytania.length) throw new Error('grafStronyGlownej: pusta lista pytań (FAQPage).');
  if (!Array.isArray(uslugi) || !uslugi.length) throw new Error('grafStronyGlownej: pusty katalog ofert (OfferCatalog).');
  const org = { '@id': `${m.url}#organizacja` };
  const strona = `${m.url}#glowna`;
  const katalog = {
    '@type': 'OfferCatalog',
    '@id': `${m.url}#oferta`,
    name: `Usługi ${m.nazwa}`,
    itemListElement: uslugi.map((u, i) => {
      const adres = new URL(u.plik, m.url).href;
      return {
        '@type': 'Offer',
        position: i + 1,
        url: adres,
        itemOffered: {
          '@type': 'Service',
          '@id': `${adres}#usluga`,
          name: u.nazwa,
          description: u.opis,
          ...(u.rodzaj ? { serviceType: u.rodzaj } : {}),
          url: adres,
          provider: org,
          areaServed: { '@type': 'Country', name: 'Polska' },
          ...(u.oferty?.length ? { offers: u.oferty } : {}),
        },
      };
    }),
  };
  const graf = [
    organizacja(m, katalog),
    witryna(m),
    {
      '@type': 'WebPage',
      '@id': strona,
      url: m.url,
      name: nazwa,
      headline: tytul,
      description: opis,
      inLanguage: 'pl-PL',
      isPartOf: { '@id': `${m.url}#strona` },
      about: org,
      publisher: org,
      dateModified: aktualizacja,
      ...(wideo ? { video: { '@id': wideo['@id'] } } : {}),
    },
    {
      '@type': 'FAQPage',
      '@id': `${m.url}#pytania`,
      isPartOf: { '@id': strona },
      inLanguage: 'pl-PL',
      mainEntity: pytania.map((q) => ({
        '@type': 'Question',
        name: q.pytanie,
        acceptedAnswer: { '@type': 'Answer', text: q.odpowiedz },
      })),
    },
  ];
  if (wideo) graf.push(wideo);
  return { '@context': 'https://schema.org', '@graph': graf };
}

// JSON bezpieczny do osadzenia w <script>: znaki < > & jako < itd.,
// żeby treść nigdy nie zamknęła bloku ani nie otworzyła komentarza HTML.
export function jsonDoSkryptu(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
