// Dane strukturalne stron bloga z jednego modułu (karta T-20261204-006, plan 002, sekcja 6; #109: blog nie dokłada
// trzeciej kopii węzłów WebPage/BreadcrumbList w layoucie). Plik .mjs bez zależności Astro: sprawdza go `node --test`
// (tools/tests/wiedza-schema.test.cjs).
//
// Jeden @graph na stronę:
// - zawsze: węzeł strony (WebPage, CollectionPage albo AboutPage) + BreadcrumbList 1:1 z widocznymi okruszkami
//   (okruszkiStrony, ta sama lista co komponent Okruszki);
// - wpis: BlogPosting (autor i wydawca = organizacja, D-062), `about` → Service ze strony usługi, `publishingPrinciples`
//   → strona o redakcji (E0-3); WebPage.mainEntity → BlogPosting;
// - listing i hub: ItemList wpisów w kolejności na stronie; CollectionPage.mainEntity → ItemList;
// - pole `pytania`: FAQPage (rich result FAQ Google wycofał, znacznik zostaje dla innych systemów).
// Obraz wpisu: na razie wspólny og.jpg (MARKA.obraz); własny obraz 1200×630 dokłada karta 008.

import { MARKA } from '../../config/marka.mjs';
import { okruszkiStrony } from '../../config/nawigacja.mjs';

const TYPY = new Set(['WebPage', 'CollectionPage', 'AboutPage']);
const SCIEZKA = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.html$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

const pelny = (sciezka) => {
  if (!SCIEZKA.test(sciezka)) throw new Error(`wiedza/schema: adres „${sciezka}” musi zaczynać się od / i kończyć na .html.`);
  return new URL(sciezka, MARKA.url).href;
};

/**
 * @param {object} s
 * @param {string} s.adres pełny adres kanoniczny strony
 * @param {'WebPage'|'CollectionPage'|'AboutPage'} s.typ
 * @param {string} s.okruszek nazwa w okruszkach i WebPage.name
 * @param {{nazwa: string, href: string}[]} [s.posrednie] poziomy pośrednie okruszków
 * @param {string} s.tytul <title>; s.opis meta description; s.aktualizacja RRRR-MM-DD
 * @param {string} [s.opublikowano] RRRR-MM-DD (wpis)
 * @param {{pytanie: string, odpowiedz: string}[]} [s.pytania]
 * @param {{naglowek: string, sekcja: string, usluga: string, slowa: number, redakcja: string, obraz?: string}} [s.artykul]
 *        wpis: H1, nazwa klastra, ścieżka strony usługi, liczba słów, ścieżka strony o redakcji, pełny adres obrazu
 * @param {{nazwa: string, href: string}[]} [s.lista] listing i hub: wpisy w kolejności na stronie
 */
export function grafStronyWiedzy({ adres, typ, okruszek, posrednie = [], tytul, opis, aktualizacja, opublikowano, pytania = [], artykul, lista }) {
  if (!TYPY.has(typ)) throw new Error(`wiedza/schema: nieznany typ strony „${typ}”.`);
  if (artykul && typ !== 'WebPage') throw new Error('wiedza/schema: BlogPosting tylko na stronie wpisu (WebPage).');
  if (lista && typ !== 'CollectionPage') throw new Error('wiedza/schema: ItemList tylko na listingu i w hubie (CollectionPage).');
  if (artykul && !DATA.test(opublikowano || '')) throw new Error('wiedza/schema: wpis wymaga daty publikacji RRRR-MM-DD.');
  const organizacja = { '@id': `${MARKA.url}#organizacja` };

  const strona = {
    '@type': typ,
    '@id': `${adres}#strona`,
    url: adres,
    name: okruszek,
    headline: tytul,
    description: opis,
    inLanguage: 'pl-PL',
    isPartOf: { '@id': `${MARKA.url}#strona` },
    publisher: organizacja,
    ...(opublikowano ? { datePublished: opublikowano } : {}),
    dateModified: aktualizacja,
    breadcrumb: { '@id': `${adres}#okruszki` },
    ...(typ === 'AboutPage' ? { about: organizacja } : {}),
    ...(artykul ? { mainEntity: { '@id': `${adres}#artykul` } } : {}),
    ...(lista ? { mainEntity: { '@id': `${adres}#lista` } } : {}),
  };
  const graf = [
    strona,
    {
      '@type': 'BreadcrumbList',
      '@id': `${adres}#okruszki`,
      itemListElement: okruszkiStrony(okruszek, adres, posrednie).map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.nazwa, item: o.adres })),
    },
  ];

  if (artykul) {
    for (const pole of ['naglowek', 'sekcja']) {
      if (typeof artykul[pole] !== 'string' || !artykul[pole].trim()) throw new Error(`wiedza/schema: puste pole artykułu „${pole}”.`);
    }
    if (!Number.isInteger(artykul.slowa) || artykul.slowa < 1) throw new Error('wiedza/schema: „slowa” musi być dodatnią liczbą całkowitą.');
    const usluga = pelny(artykul.usluga);
    graf.push({
      '@type': 'BlogPosting',
      '@id': `${adres}#artykul`,
      headline: artykul.naglowek,
      description: opis,
      articleSection: artykul.sekcja,
      inLanguage: 'pl-PL',
      url: adres,
      mainEntityOfPage: { '@id': `${adres}#strona` },
      datePublished: opublikowano,
      dateModified: aktualizacja,
      author: organizacja,
      publisher: organizacja,
      publishingPrinciples: pelny(artykul.redakcja),
      image: artykul.obraz || MARKA.obraz,
      about: { '@id': `${usluga}#usluga` },
      wordCount: artykul.slowa,
    });
  }

  if (lista) {
    graf.push({
      '@type': 'ItemList',
      '@id': `${adres}#lista`,
      numberOfItems: lista.length,
      itemListElement: lista.map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.nazwa, url: pelny(w.href) })),
    });
  }

  if (pytania.length) {
    graf.push({
      '@type': 'FAQPage',
      '@id': `${adres}#pytania`,
      isPartOf: { '@id': `${adres}#strona` },
      inLanguage: 'pl-PL',
      mainEntity: pytania.map((q) => ({ '@type': 'Question', name: q.pytanie, acceptedAnswer: { '@type': 'Answer', text: q.odpowiedz } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graf };
}
