// Dane strukturalne stron bloga z jednego modułu (plan 002, sekcja 6; #109: blog nie dokłada trzeciej kopii węzłów
// WebPage/BreadcrumbList w layoucie). Szkielet (karta 005): węzeł strony + BreadcrumbList 1:1 z widocznymi okruszkami
// + FAQPage z pola `pytania`. Karta 006 dokłada tu BlogPosting (wpis), ItemList (listing, huby) i węzły powiązane.

import { MARKA } from '../../config/marka.mjs';
import { okruszkiStrony } from '../../config/nawigacja.mjs';

const TYPY = new Set(['WebPage', 'CollectionPage', 'AboutPage']);

/**
 * @param {object} s
 * @param {string} s.adres pełny adres kanoniczny
 * @param {'WebPage'|'CollectionPage'|'AboutPage'} s.typ
 * @param {string} s.okruszek nazwa w okruszkach i WebPage.name
 * @param {{nazwa: string, href: string}[]} s.posrednie poziomy pośrednie okruszków
 * @param {string} s.tytul, s.opis, s.aktualizacja (RRRR-MM-DD)
 * @param {string} [s.opublikowano] RRRR-MM-DD (wpis)
 * @param {{pytanie: string, odpowiedz: string}[]} [s.pytania]
 */
export function grafStronyWiedzy({ adres, typ, okruszek, posrednie = [], tytul, opis, aktualizacja, opublikowano, pytania = [] }) {
  if (!TYPY.has(typ)) throw new Error(`wiedza: nieznany typ strony „${typ}”.`);
  const organizacja = { '@id': `${MARKA.url}#organizacja` };
  const graf = [
    {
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
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${adres}#okruszki`,
      itemListElement: okruszkiStrony(okruszek, adres, posrednie).map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.nazwa, item: o.adres })),
    },
  ];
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
