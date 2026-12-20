'use strict';
/* Dane strukturalne bloga /wiedza/ (karta T-20261204-006, plan 002, sekcja 6).
   1. src/lib/wiedza/schema.mjs na danych testowych: węzły, odwołania @id, błędy wejścia.
   2. Build ze szkicami (REVAGY_SZKICE=1, katalog tymczasowy): wpis ma WebPage + BlogPosting (+ FAQPage przy pytaniach),
      listing i huby CollectionPage + ItemList zgodny z kartami na stronie, strona o redakcji AboutPage; każde @id
      wewnątrz grafu rozwiązuje się, BreadcrumbList = widoczne okruszki, `about` wskazuje Service istniejący na stronie usługi. */
const { pominBezBuildu, importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const imp = importuj;
const ORG = 'https://revagy.pl/#organizacja';
const wezel = (g, typ) => g['@graph'].find((n) => n['@type'] === typ);

const WPIS = {
  adres: 'https://revagy.pl/wiedza/ksef-faktury-kosztowe.html', typ: 'WebPage', okruszek: 'KSeF i faktury kosztowe',
  posrednie: [{ nazwa: 'Wiedza', href: '/wiedza.html' }, { nazwa: 'Finanse', href: '/wiedza/finanse.html' }],
  tytul: 'KSeF i faktury kosztowe | REVAGY', opis: 'Opis.', aktualizacja: '2026-12-10', opublikowano: '2026-12-08',
  artykul: { naglowek: 'KSeF i faktury kosztowe', sekcja: 'Finanse', usluga: '/finanse.html', slowa: 1234, redakcja: '/wiedza/jak-powstaja-materialy.html' },
};

test('schema: wpis — WebPage → BlogPosting, autor i wydawca = organizacja (D-062), about → Service usługi', async () => {
  const { grafStronyWiedzy } = await imp('src/lib/wiedza/schema.mjs');
  const g = grafStronyWiedzy(WPIS);
  const strona = wezel(g, 'WebPage');
  const bp = wezel(g, 'BlogPosting');
  assert.equal(strona.mainEntity['@id'], `${WPIS.adres}#artykul`);
  assert.equal(strona.datePublished, '2026-12-08');
  assert.deepEqual(bp, {
    '@type': 'BlogPosting', '@id': `${WPIS.adres}#artykul`, headline: 'KSeF i faktury kosztowe', description: 'Opis.',
    articleSection: 'Finanse', inLanguage: 'pl-PL', url: WPIS.adres, mainEntityOfPage: { '@id': `${WPIS.adres}#strona` },
    datePublished: '2026-12-08', dateModified: '2026-12-10', author: { '@id': ORG }, publisher: { '@id': ORG },
    publishingPrinciples: 'https://revagy.pl/wiedza/jak-powstaja-materialy.html', image: 'https://revagy.pl/assets/img/og.jpg',
    about: { '@id': 'https://revagy.pl/finanse.html#usluga' }, wordCount: 1234,
  });
  assert.deepEqual(wezel(g, 'BreadcrumbList').itemListElement.map((x) => x.item), [
    'https://revagy.pl/', 'https://revagy.pl/wiedza.html', 'https://revagy.pl/wiedza/finanse.html', WPIS.adres,
  ]);
  assert.equal(wezel(g, 'FAQPage'), undefined);
  const zPytaniami = grafStronyWiedzy({ ...WPIS, pytania: [{ pytanie: 'P?', odpowiedz: 'O.' }] });
  assert.equal(wezel(zPytaniami, 'FAQPage').mainEntity[0].acceptedAnswer.text, 'O.');
  assert.equal(wezel(grafStronyWiedzy({ ...WPIS, artykul: { ...WPIS.artykul, obraz: 'https://revagy.pl/assets/img/wiedza/x.jpg' } }), 'BlogPosting').image, 'https://revagy.pl/assets/img/wiedza/x.jpg');
});

test('schema: listing i hub — CollectionPage → ItemList w kolejności kart', async () => {
  const { grafStronyWiedzy } = await imp('src/lib/wiedza/schema.mjs');
  const adres = 'https://revagy.pl/wiedza/finanse.html';
  const g = grafStronyWiedzy({ adres, typ: 'CollectionPage', okruszek: 'Finanse', posrednie: [{ nazwa: 'Wiedza', href: '/wiedza.html' }], tytul: 'T', opis: 'O', aktualizacja: '2026-12-10',
    lista: [{ nazwa: 'A', href: '/wiedza/a.html' }, { nazwa: 'B', href: '/wiedza/b.html' }] });
  assert.equal(wezel(g, 'CollectionPage').mainEntity['@id'], `${adres}#lista`);
  assert.deepEqual(wezel(g, 'ItemList'), { '@type': 'ItemList', '@id': `${adres}#lista`, numberOfItems: 2, itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'A', url: 'https://revagy.pl/wiedza/a.html' },
    { '@type': 'ListItem', position: 2, name: 'B', url: 'https://revagy.pl/wiedza/b.html' },
  ] });
  assert.equal(wezel(g, 'BlogPosting'), undefined);
});

test('schema: błędne wejście zatrzymuje build', async () => {
  const { grafStronyWiedzy } = await imp('src/lib/wiedza/schema.mjs');
  assert.throws(() => grafStronyWiedzy({ ...WPIS, typ: 'Article' }), /nieznany typ/);
  assert.throws(() => grafStronyWiedzy({ ...WPIS, typ: 'CollectionPage' }), /BlogPosting tylko/);
  assert.throws(() => grafStronyWiedzy({ ...WPIS, artykul: undefined, lista: [] }), /ItemList tylko/);
  assert.throws(() => grafStronyWiedzy({ ...WPIS, opublikowano: undefined }), /daty publikacji/);
  assert.throws(() => grafStronyWiedzy({ ...WPIS, artykul: { ...WPIS.artykul, usluga: 'finanse.html' } }), /musi zaczynać się od \//);
  assert.throws(() => grafStronyWiedzy({ ...WPIS, artykul: { ...WPIS.artykul, slowa: 0 } }), /slowa/);
  assert.throws(() => grafStronyWiedzy({ ...WPIS, artykul: { ...WPIS.artykul, sekcja: ' ' } }), /sekcja/);
});

// ---------- Build ze szkicami ----------
const maAstro = fs.existsSync(path.join(ROOT, 'node_modules', 'astro', 'package.json'));
const ld = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

test('build ze szkicami: graf każdej strony bloga spójny, ItemList = karty, about → Service na stronie usługi', { skip: pominBezBuildu(!maAstro, 'brak node_modules/astro'), timeout: 300000 }, async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-schema-'));
  try {
    const r = spawnSync(process.execPath, [path.join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', out], {
      cwd: ROOT, env: { ...process.env, REVAGY_SZKICE: '1' }, encoding: 'utf8', timeout: 240000,
    });
    assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`.slice(-3000));
    const { KLASTRY } = await imp('src/lib/wiedza/klastry.mjs');
    const huby = new Set(KLASTRY.map((k) => `wiedza/${k.slug}.html`));
    // Tylko strony HTML (po pierwszym opublikowanym wpisie w katalogu są też lustra .md i rss.xml).
    const pliki = ['wiedza.html', ...fs.readdirSync(path.join(out, 'wiedza')).filter((f) => f.endsWith('.html')).map((f) => `wiedza/${f}`)];
    let wpisow = 0;
    for (const plik of pliki) {
      const html = fs.readFileSync(path.join(out, plik), 'utf8');
      const g = ld(html);
      const adres = `https://revagy.pl/${plik}`;
      const ids = new Set(g['@graph'].map((n) => n['@id']));
      // Każde odwołanie do węzła tej strony wskazuje istniejący węzeł grafu.
      const odwolania = JSON.stringify(g).match(/"@id":"[^"]+"/g).map((x) => x.slice(7, -1)).filter((id) => id.startsWith(`${adres}#`));
      for (const id of odwolania) assert.ok(ids.has(id), `${plik}: odwołanie do brakującego węzła ${id}`);
      const karty = [...html.matchAll(/<article class="card card-mist wpis-karta">[\s\S]*?<h3 class="h4"><a href="([^"]+)">([^<]+)<\/a>/g)];
      const jestWpisem = plik !== 'wiedza.html' && !huby.has(plik) && plik !== 'wiedza/jak-powstaja-materialy.html' && plik !== 'wiedza/slownik.html';
      if (!jestWpisem) assert.match(html, /<meta property="og:type" content="website">/, `${plik}: og:type website poza wpisem`);
      if (plik === 'wiedza/jak-powstaja-materialy.html') {
        assert.ok(wezel(g, 'AboutPage'), `${plik}: AboutPage`);
      } else if (plik === 'wiedza/slownik.html') {
        // Słownik pojęć (#330): każde hasło DefinedTerm ma kotwicę <dt id> na stronie.
        const zbior = wezel(g, 'DefinedTermSet');
        assert.ok(wezel(g, 'WebPage') && zbior, `${plik}: WebPage + DefinedTermSet`);
        for (const t of zbior.hasDefinedTerm) assert.match(html, new RegExp(`<dt id="${t.url.split('#')[1]}">`), `${plik}: brak kotwicy hasła ${t.name}`);
      } else if (plik === 'wiedza.html' || huby.has(plik)) {
        const lista = wezel(g, 'ItemList');
        assert.ok(wezel(g, 'CollectionPage') && lista, `${plik}: CollectionPage + ItemList`);
        // Listing: karty sekcji „Wszystkie artykuły”; hub: karty „Artykuły w tym temacie” — ta sama kolejność co ItemList.
        assert.deepEqual(lista.itemListElement.map((x) => x.url), karty.map((k) => `https://revagy.pl${k[1]}`), `${plik}: ItemList ≠ karty`);
      } else {
        wpisow += 1;
        const bp = wezel(g, 'BlogPosting');
        assert.ok(bp && wezel(g, 'WebPage'), `${plik}: WebPage + BlogPosting`);
        assert.equal(bp.url, adres);
        assert.equal(bp.headline, html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1], `${plik}: headline = H1`);
        assert.equal(bp.author['@id'], ORG);
        const usluga = bp.about['@id'].replace('https://revagy.pl/', '').replace('#usluga', '');
        assert.match(html, new RegExp(`Dotyczy usługi: <a href="/${usluga.replace('.', '\\.')}">`), `${plik}: about ≠ „Dotyczy usługi”`);
        if (fs.existsSync(path.join(DIST, usluga))) {
          assert.match(fs.readFileSync(path.join(DIST, usluga), 'utf8'), new RegExp(`"@type":"Service","@id":"${bp.about['@id']}"`), `${plik}: brak Service na ${usluga}`);
        }
        assert.equal(Boolean(wezel(g, 'FAQPage')), /class="faq"/.test(html), `${plik}: FAQPage tylko przy widocznych pytaniach`);
        // Karta 008: meta artykułu; ten sam obraz w og:image, twitter:image i BlogPosting.image (szkic: og.jpg).
        const meta = (atr, nazwa) => (html.match(new RegExp(`<meta ${atr}="${nazwa}" content="([^"]*)">`)) || [])[1];
        assert.equal(meta('property', 'og:type'), 'article', `${plik}: og:type`);
        assert.equal(meta('property', 'article:published_time'), bp.datePublished);
        assert.equal(meta('property', 'article:modified_time'), bp.dateModified);
        assert.equal(meta('property', 'article:section'), bp.articleSection);
        assert.equal(meta('property', 'og:image'), bp.image, `${plik}: og:image ≠ BlogPosting.image`);
        assert.equal(meta('name', 'twitter:image'), bp.image, `${plik}: twitter:image ≠ BlogPosting.image`);
      }
    }
    assert.ok(wpisow >= 1, 'brak wpisu w podglądzie');
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});
