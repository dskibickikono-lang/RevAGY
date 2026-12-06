'use strict';
/* #114 (PR #191): daty kalendarzowe i rozpoznawanie bloków JSON-LD w integracjach builda.
   - integrations/sitemap.mjs wpisStrony: blok JSON-LD z dodatkowymi atrybutami (id, nonce, apostrofy) daje lastmod;
     data spoza kalendarza (2026-02-31) to błąd.
   - integrations/agentic-web.mjs: <lastmod> i data modyfikacji muszą istnieć w kalendarzu. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { REPO } = require('./pomoc.cjs');

const imp = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);

const ADRES = 'https://revagy.pl/finanse.html';
const ld = (data) => JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', url: ADRES, dateModified: data }] });
const strona = (skrypt) => `<!doctype html><html><head><title>T</title><link rel="canonical" href="${ADRES}">${skrypt}</head><body><h1>T</h1></body></html>`;

test('sitemap: blok JSON-LD rozpoznany przy atrybutach id, nonce i apostrofach', async () => {
  const { wpisStrony } = await imp('integrations/sitemap.mjs');
  const warianty = [
    `<script type="application/ld+json">${ld('2026-12-01')}</script>`,
    `<script id="ld" type="application/ld+json">${ld('2026-12-01')}</script>`,
    `<script type='application/ld+json' nonce="a">${ld('2026-12-01')}</script>`,
    `<SCRIPT nonce="b" id="x" TYPE="application/ld+json">${ld('2026-12-01')}</SCRIPT>`,
  ];
  for (const s of warianty) {
    assert.deepEqual(wpisStrony('finanse.html', strona(s)), { adres: ADRES, lastmod: '2026-12-01' }, s.slice(0, 60));
  }
});

test('sitemap: inny typ skryptu nie jest czytany jako JSON-LD', async () => {
  const { wpisStrony } = await imp('integrations/sitemap.mjs');
  const html = strona(`<script type="application/json" id="ld">${ld('2026-12-01')}</script>`);
  assert.throws(() => wpisStrony('finanse.html', html), /jest 0/);
});

test('sitemap: dateModified spoza kalendarza (2026-02-31, 2026-13-01) to błąd', async () => {
  const { wpisStrony } = await imp('integrations/sitemap.mjs');
  for (const d of ['2026-02-31', '2026-13-01', '2026-04-31']) {
    assert.throws(() => wpisStrony('finanse.html', strona(`<script type="application/ld+json">${ld(d)}</script>`)), /kalendarzu/, d);
  }
  assert.equal(wpisStrony('finanse.html', strona(`<script type="application/ld+json">${ld('2028-02-29')}</script>`)).lastmod, '2028-02-29');
});

test('agentic-web: <lastmod> spoza kalendarza to błąd, rok przestępny i czas ISO przechodzą', async () => {
  const { najnowszyLastmod } = await imp('integrations/agentic-web.mjs');
  for (const d of ['2026-02-31', '2026-02-29', '2026-00-10', '2026-02-31T10:00:00Z']) {
    assert.throws(() => najnowszyLastmod(`<lastmod>2026-11-22</lastmod><lastmod>${d}</lastmod>`), /RRRR-MM-DD/, d);
  }
  assert.equal(najnowszyLastmod('<lastmod>2028-02-29</lastmod><lastmod>2026-11-22T10:00:00+01:00</lastmod>'), '2028-02-29');
});

test('agentic-web: data modyfikacji spoza kalendarza zatrzymuje budowę plików', async () => {
  const { zbudujWdrozenia } = await imp('integrations/agentic-web.mjs');
  for (const d of ['2026-02-31', '2026-11-31', '2026-1-01', null]) {
    assert.throws(() => zbudujWdrozenia({ zmodyfikowano: d }), /RRRR-MM-DD/, String(d));
  }
  assert.equal(zbudujWdrozenia({ zmodyfikowano: '2026-11-30' }).zmodyfikowano, '2026-11-30');
});
