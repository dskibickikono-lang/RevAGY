'use strict';
// #109: kroje z wyprzedzeniem z jednego komponentu (PreloadKrojow) w układach podstron, bloga i stron „subpage”;
// strona główna ma tę samą listę wpisaną wprost (D-015, bajty strony głównej bez zmian). Adres kanoniczny BaseLayout z `plik`.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const src = (rel) => fs.readFileSync(path.join(__dirname, '../../src', rel), 'utf8');
const kroje = (tekst) => [...tekst.matchAll(/<link rel="preload" href="\/?(assets\/fonts\/[^"]+\.woff2)" as="font"/g)].map((m) => m[1]);

test('PreloadKrojow: cztery kroje, ta sama lista co blok strony głównej w BaseLayout i co @font-face w styles.css', () => {
  const lista = kroje(src('components/PreloadKrojow.astro'));
  assert.equal(lista.length, 4);
  assert.deepEqual(kroje(src('layouts/BaseLayout.astro')), lista, 'blok strony głównej = PreloadKrojow');
  const css = fs.readFileSync(path.join(__dirname, '../../public/assets/css/styles.css'), 'utf8');
  for (const k of lista) assert.ok(css.includes(`url("../${k.replace(/^assets\//, "")}")`), `${k} w @font-face`);
});

test('układy nie wpisują krojów ręcznie, tylko przez PreloadKrojow', () => {
  for (const uklad of ['layouts/PodstronaLayout.astro', 'layouts/WiedzaLayout.astro']) {
    const t = src(uklad);
    assert.deepEqual(kroje(t), [], uklad);
    assert.match(t, /<PreloadKrojow \/>/, uklad);
  }
  assert.match(src('layouts/BaseLayout.astro'), /\{isSubpage && <PreloadKrojow \/>\}/);
});

test('BaseLayout: strony podają `plik`, nie adres kanoniczny wpisany ręcznie', () => {
  for (const [strona, plik] of [['pages/index.astro', 'index.html'], ['pages/kontakt.astro', 'kontakt.html'], ['pages/polityka-prywatnosci.astro', 'polityka-prywatnosci.html']]) {
    const t = src(strona);
    assert.match(t, new RegExp(`\\bplik="${plik.replace('.', '\\.')}"`), strona);
    assert.doesNotMatch(t, /canonical="/, strona);
  }
});
