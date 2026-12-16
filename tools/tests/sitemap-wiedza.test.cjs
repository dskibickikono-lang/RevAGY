'use strict';
/* T-20261204-007: blog /wiedza/ w mapie witryny (integrations/sitemap.mjs). Listing, huby indeksowane, strona o redakcji
   i wpisy; szkic i hub poniżej progu (noindex) poza mapą; lastmod = dateModified; kolejność bloga na końcu mapy. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { tmp, zapisz, REPO } = require('./pomoc.cjs');

const imp = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);

const strona = ({ adres, data, typ = 'WebPage', noindex = false, dodatkowe = [] }) => `<!doctype html><html><head><title>T</title>`
  + (noindex ? '<meta name="robots" content="noindex">' : '')
  + `<link rel="canonical" href="${adres}">`
  + `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': typ, url: adres, dateModified: data }, ...dodatkowe] })}</script>`
  + '</head><body><main><h1>T</h1></main></body></html>';

const loc = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map((m) => `${m[1].replace('https://revagy.pl/', '/')} ${m[2]}`);

test('sitemap: blog na końcu mapy (listing, huby w kolejności klastrów, redakcja, wpisy); noindex poza mapą', async () => {
  const { sitemapZKatalogu } = await imp('integrations/sitemap.mjs');
  const dir = tmp('revagy-sitemap-wiedza-');
  zapisz(dir, 'index.html', strona({ adres: 'https://revagy.pl/', data: '2026-11-30' }));
  zapisz(dir, 'finanse.html', strona({ adres: 'https://revagy.pl/finanse.html', data: '2026-11-21' }));
  zapisz(dir, 'polityka-prywatnosci.html', strona({ adres: 'https://revagy.pl/polityka-prywatnosci.html', data: '2026-11-22' }));
  zapisz(dir, 'wiedza.html', strona({ adres: 'https://revagy.pl/wiedza.html', data: '2026-12-07', typ: 'CollectionPage' }));
  zapisz(dir, 'wiedza/sprzedaz.html', strona({ adres: 'https://revagy.pl/wiedza/sprzedaz.html', data: '2026-12-06', typ: 'CollectionPage' }));
  zapisz(dir, 'wiedza/finanse.html', strona({ adres: 'https://revagy.pl/wiedza/finanse.html', data: '2026-12-07', typ: 'CollectionPage' }));
  // Hub poniżej progu 3 wpisów: noindex, poza mapą.
  zapisz(dir, 'wiedza/kadry-i-place.html', strona({ adres: 'https://revagy.pl/wiedza/kadry-i-place.html', data: '2026-12-01', typ: 'CollectionPage', noindex: true }));
  zapisz(dir, 'wiedza/jak-powstaja-materialy.html', strona({ adres: 'https://revagy.pl/wiedza/jak-powstaja-materialy.html', data: '2026-12-05', typ: 'AboutPage' }));
  // Wpis z węzłem BlogPosting (karta 006) o tej samej dateModified co WebPage: jedna data.
  zapisz(dir, 'wiedza/obieg-faktur.html', strona({
    adres: 'https://revagy.pl/wiedza/obieg-faktur.html', data: '2026-12-07',
    dodatkowe: [{ '@type': 'BlogPosting', datePublished: '2026-12-01', dateModified: '2026-12-07', mainEntityOfPage: { '@id': 'https://revagy.pl/wiedza/obieg-faktur.html#strona' } }],
  }));
  zapisz(dir, 'wiedza/ksef-od-2026.html', strona({ adres: 'https://revagy.pl/wiedza/ksef-od-2026.html', data: '2026-12-02' }));
  const xml = sitemapZKatalogu(dir, ['finanse.html']);
  assert.deepEqual(loc(xml), [
    '/ 2026-11-30',
    '/finanse.html 2026-11-21',
    '/polityka-prywatnosci.html 2026-11-22',
    '/wiedza.html 2026-12-07',
    '/wiedza/finanse.html 2026-12-07',
    '/wiedza/sprzedaz.html 2026-12-06',
    '/wiedza/jak-powstaja-materialy.html 2026-12-05',
    '/wiedza/ksef-od-2026.html 2026-12-02',
    '/wiedza/obieg-faktur.html 2026-12-07',
  ]);
  assert.equal(sitemapZKatalogu(dir, ['finanse.html']), xml, 'deterministycznie');
});

test('sitemap: BlogPosting z inną dateModified niż strona zatrzymuje build (jedna data na stronę)', async () => {
  const { sitemapZKatalogu } = await imp('integrations/sitemap.mjs');
  const dir = tmp('revagy-sitemap-wiedza-');
  zapisz(dir, 'wiedza/a.html', strona({ adres: 'https://revagy.pl/wiedza/a.html', data: '2026-12-07', dodatkowe: [{ '@type': 'BlogPosting', dateModified: '2026-12-06' }] }));
  assert.throws(() => sitemapZKatalogu(dir, []), /jednej daty dateModified/);
});

test('uporzadkuj: bez stron bloga kolejność jak dotąd; KOLEJNOSC_BLOGA z klastrów i strony o redakcji', async () => {
  const { uporzadkuj, KOLEJNOSC_BLOGA } = await imp('integrations/sitemap.mjs');
  const { SLUGI_KLASTROW } = await imp('src/lib/wiedza/klastry.mjs');
  const wpisy = ['z.html', 'kontakt.html', 'index.html', 'a.html'].map((plik) => ({ plik }));
  assert.deepEqual(uporzadkuj(wpisy, ['z.html']).map((w) => w.plik), ['index.html', 'z.html', 'a.html', 'kontakt.html']);
  assert.deepEqual(KOLEJNOSC_BLOGA, ['wiedza.html', ...SLUGI_KLASTROW.map((k) => `wiedza/${k}.html`), 'wiedza/jak-powstaja-materialy.html']);
});

test('sitemap: plik .html skopiowany bez zmian z public/ (weryfikacja Google) pomijany, strona z tą samą nazwą nie (#114)', async () => {
  const { sitemapZKatalogu } = await imp('integrations/sitemap.mjs');
  const dir = tmp('revagy-sitemap-public-');
  const pub = tmp('revagy-sitemap-public-src-');
  zapisz(dir, 'index.html', strona({ adres: 'https://revagy.pl/', data: '2026-11-30' }));
  const weryfikacja = 'google-site-verification: google0123abcd.html';
  zapisz(dir, 'google0123abcd.html', weryfikacja);
  zapisz(pub, 'google0123abcd.html', weryfikacja);
  assert.deepEqual(loc(sitemapZKatalogu(dir, [], pub)), ['/ 2026-11-30']);
  // Bez kopii w public/ ten sam plik nadal zatrzymuje build (strona bez adresu kanonicznego).
  assert.throws(() => sitemapZKatalogu(dir, [], tmp('revagy-sitemap-public-pusty-')), /nie ma noindex ani adresu kanonicznego/);
});
