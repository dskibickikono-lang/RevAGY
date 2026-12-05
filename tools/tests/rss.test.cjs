'use strict';
/* T-20261204-007: kanał RSS 2.0 bloga /wiedza/rss.xml (zbudujRss i dataRss z integrations/sitemap.mjs,
   trasa src/pages/wiedza/[rss].xml.ts). Testy bez builda: czyste funkcje i źródło trasy. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { REPO } = require('./pomoc.cjs');

const imp = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);
const mapa = () => imp('integrations/sitemap.mjs');

const wpis = (slug, opublikowano, zmieniono = opublikowano, reszta = {}) => ({
  tytul: `Wpis ${slug}`, opis: `Opis ${slug}`, adres: `https://revagy.pl/wiedza/${slug}.html`, klaster: 'Finanse', opublikowano, zmieniono, ...reszta,
});
const KANAL = {
  tytul: 'Wiedza o automatyzacji procesów | REVAGY',
  opis: 'Poradniki REVAGY.',
  adres: 'https://revagy.pl/wiedza.html',
  adresKanalu: 'https://revagy.pl/wiedza/rss.xml',
};
const pola = (xml, znacznik) => [...xml.matchAll(new RegExp(`<${znacznik}[^>]*>([^<]*)</${znacznik}>`, 'g'))].map((m) => m[1]);

test('dataRss: RFC 822 o północy czasu polskiego, +0100 zimą i +0200 latem, także w dniu zmiany czasu', async () => {
  const { dataRss } = await mapa();
  assert.equal(dataRss('2026-12-04'), 'Fri, 04 Dec 2026 00:00:00 +0100');
  assert.equal(dataRss('2026-07-01'), 'Wed, 01 Jul 2026 00:00:00 +0200');
  // Zmiana czasu 29.03.2026 i 25.10.2026 o 2:00/3:00: o północy obowiązuje jeszcze poprzedni czas.
  assert.equal(dataRss('2026-03-29'), 'Sun, 29 Mar 2026 00:00:00 +0100');
  assert.equal(dataRss('2026-03-30'), 'Mon, 30 Mar 2026 00:00:00 +0200');
  assert.equal(dataRss('2026-10-25'), 'Sun, 25 Oct 2026 00:00:00 +0200');
  assert.equal(dataRss('2026-10-26'), 'Mon, 26 Oct 2026 00:00:00 +0100');
  assert.throws(() => dataRss('2026-02-30'), /kalendarzu/);
  assert.throws(() => dataRss('5.12.2026'), /kalendarzu/);
});

test('zbudujRss: kanał RSS 2.0 z atom:self, wpisy od najnowszego, pubDate z datePublished, lastBuildDate z dateModified', async () => {
  const { zbudujRss } = await mapa();
  const xml = zbudujRss({ ...KANAL, wpisy: [wpis('a', '2026-12-01', '2026-12-09'), wpis('c', '2026-12-05'), wpis('b', '2026-12-05', '2026-12-06')] });
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<rss version="2\.0" xmlns:atom="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(xml, /<atom:link href="https:\/\/revagy\.pl\/wiedza\/rss\.xml" rel="self" type="application\/rss\+xml"\/>/);
  assert.match(xml, /<language>pl-PL<\/language>/);
  assert.deepEqual(pola(xml, 'link'), ['https://revagy.pl/wiedza.html', 'https://revagy.pl/wiedza/b.html', 'https://revagy.pl/wiedza/c.html', 'https://revagy.pl/wiedza/a.html']);
  assert.deepEqual(pola(xml, 'guid'), ['https://revagy.pl/wiedza/b.html', 'https://revagy.pl/wiedza/c.html', 'https://revagy.pl/wiedza/a.html']);
  assert.match(xml, /<guid isPermaLink="true">/);
  assert.deepEqual(pola(xml, 'pubDate'), ['Sat, 05 Dec 2026 00:00:00 +0100', 'Sat, 05 Dec 2026 00:00:00 +0100', 'Tue, 01 Dec 2026 00:00:00 +0100']);
  assert.deepEqual(pola(xml, 'lastBuildDate'), ['Wed, 09 Dec 2026 00:00:00 +0100']);
  assert.deepEqual(pola(xml, 'category'), ['Finanse', 'Finanse', 'Finanse']);
  assert.ok(xml.endsWith('</rss>\n'));
  assert.equal(zbudujRss({ ...KANAL, wpisy: [wpis('c', '2026-12-05'), wpis('a', '2026-12-01', '2026-12-09'), wpis('b', '2026-12-05', '2026-12-06')] }), xml, 'kolejność wejścia bez znaczenia');
});

test('zbudujRss: najwyżej 20 najnowszych wpisów; znaki XML zakodowane', async () => {
  const { zbudujRss, MAKS_WPISOW_RSS } = await mapa();
  assert.equal(MAKS_WPISOW_RSS, 20);
  const wpisy = Array.from({ length: 25 }, (_, i) => wpis(`w${i}`, `2026-11-${String(i + 1).padStart(2, '0')}`));
  const xml = zbudujRss({ ...KANAL, wpisy });
  assert.equal(pola(xml, 'guid').length, 20);
  assert.equal(pola(xml, 'guid')[0], 'https://revagy.pl/wiedza/w24.html');
  assert.ok(!xml.includes('/wiedza/w4.html'), 'najstarsze poza kanałem');
  const zn = zbudujRss({ ...KANAL, wpisy: [wpis('x', '2026-12-01', '2026-12-01', { tytul: 'Faktury & KSeF <2026> „cudzysłów”', opis: 'A "b" \'c\'' })] });
  assert.match(zn, /<title>Faktury &amp; KSeF &lt;2026&gt; „cudzysłów”<\/title>/);
  assert.match(zn, /<description>A &quot;b&quot; &apos;c&apos;<\/description>/);
});

test('zbudujRss: pusty kanał, obcy adres, zdublowany wpis, brak pola albo odwrócone daty zatrzymują build', async () => {
  const { zbudujRss } = await mapa();
  assert.throws(() => zbudujRss({ ...KANAL, wpisy: [] }), /bez wpisów/);
  assert.throws(() => zbudujRss({ ...KANAL, adres: 'https://example.com/wiedza.html', wpisy: [wpis('a', '2026-12-01')] }), /spoza/);
  assert.throws(() => zbudujRss({ ...KANAL, wpisy: [wpis('a', '2026-12-01', '2026-12-01', { adres: 'https://example.com/a.html' })] }), /spoza/);
  assert.throws(() => zbudujRss({ ...KANAL, wpisy: [wpis('a', '2026-12-01'), wpis('a', '2026-12-02')] }), /zdublowany/);
  assert.throws(() => zbudujRss({ ...KANAL, wpisy: [wpis('a', '2026-12-01', '2026-12-01', { klaster: '' })] }), /klaster/);
  assert.throws(() => zbudujRss({ ...KANAL, tytul: ' ', wpisy: [wpis('a', '2026-12-01')] }), /tytul/);
  assert.throws(() => zbudujRss({ ...KANAL, wpisy: [wpis('a', '2026-12-05', '2026-12-01')] }), /wcześniejsza/);
});

test('trasa /wiedza/rss.xml: tylko opublikowane wpisy (bez szkiców), dane z kolekcji, slug „rss” zarezerwowany', async () => {
  const zrodlo = fs.readFileSync(path.join(REPO, 'src/pages/wiedza/[rss].xml.ts'), 'utf8');
  assert.match(zrodlo, /const wpisy = blog\.wpisy\.filter\(\(w\) => !w\.data\.szkic\);/);
  assert.match(zrodlo, /return wpisy\.length \? \[\{ params: \{ rss: 'rss' \}, props: \{ wpisy \} \}\] : \[\];/);
  assert.match(zrodlo, /zbudujRss\(/);
  assert.match(zrodlo, /wpisy: wpisy\.map/);
  assert.match(zrodlo, /application\/rss\+xml/);
  const { ZAREZERWOWANE } = await imp('src/lib/wiedza/kolekcja.mjs');
  assert.ok(ZAREZERWOWANE.includes('rss'));
});
