// Węzeł strony (WebPage i pokrewne) i BreadcrumbList w danych strukturalnych, wspólne dla BaseLayout („subpage”),
// PodstronaLayout i stron bloga (src/lib/wiedza/schema.mjs) (#109). Dodatkowe pola strony wchodzą w dwóch miejscach,
// żeby kolejność kluczy w JSON-LD była taka jak dotąd: `przedData` przed dateModified, `poOkruszkach` na końcu.
import { MARKA } from './marka.mjs';
import { okruszkiStrony, sciezkaZAdresu } from './nawigacja.mjs';
import { rynekPliku } from './rynki.mjs';

/**
 * @param {object} s
 * @param {string} [s.typ] typ węzła strony (WebPage, ContactPage, CollectionPage, AboutPage)
 * @param {string} s.adres adres kanoniczny strony
 * @param {string} s.okruszek nazwa strony w okruszkach (name)
 * @param {string} s.tytul tytuł strony (headline)
 * @param {string} s.opis opis strony (description)
 * @param {string} s.aktualizacja data ostatniej zmiany treści RRRR-MM-DD
 * @param {{nazwa: string, adres: string}[]} [s.posrednie] okruszki między stroną główną a stroną
 * @param {Record<string, unknown>} [s.przedData] pola węzła strony przed dateModified (np. about)
 * @param {Record<string, unknown>} [s.poOkruszkach] pola węzła strony po breadcrumb (np. about, mainEntity)
 * @returns {[Record<string, unknown>, Record<string, unknown>]} węzeł strony i BreadcrumbList
 */
export function wezlyStrony({ typ = 'WebPage', adres, okruszek, tytul, opis, aktualizacja, posrednie = [], przedData = {}, poOkruszkach = {} }) {
  return [
    {
      '@type': typ,
      '@id': `${adres}#strona`,
      url: adres,
      name: okruszek,
      headline: tytul,
      description: opis,
      inLanguage: rynekPliku(String(sciezkaZAdresu(adres)).slice(1)).inLanguage,
      isPartOf: { '@id': `${MARKA.url}#strona` },
      publisher: { '@id': `${MARKA.url}#organizacja` },
      ...przedData,
      dateModified: aktualizacja,
      breadcrumb: { '@id': `${adres}#okruszki` },
      ...poOkruszkach,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${adres}#okruszki`,
      itemListElement: okruszkiStrony(okruszek, adres, posrednie).map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.nazwa, item: o.adres })),
    },
  ];
}
