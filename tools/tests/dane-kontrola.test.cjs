'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { pathToFileURL } = require('node:url');

const modul = (rel) => import(pathToFileURL(path.join(__dirname, '../..', rel)).href);

test('sprawdzPolaWlasciciela: null i niepusty tekst przechodzą', async () => {
  const { sprawdzPolaWlasciciela } = await modul('src/data/kontrola.mjs');
  assert.doesNotThrow(() => sprawdzPolaWlasciciela('x.mjs', { a: null, b: 'Tekst.' }));
});

test('sprawdzPolaWlasciciela: true, liczba, pusty tekst i {{…}} zatrzymują build', async () => {
  const { sprawdzPolaWlasciciela } = await modul('src/data/kontrola.mjs');
  for (const zla of [true, false, 1, '', '   ', ['a'], undefined]) {
    assert.throws(() => sprawdzPolaWlasciciela('src/data/x.mjs', { pole: zla }), /src\/data\/x\.mjs: pole „pole” musi być null albo niepustym tekstem/);
  }
  assert.throws(() => sprawdzPolaWlasciciela('src/data/x.mjs', { pole: 'Cena {{kwota}}' }), /zawiera miejsce \{\{…\}\}/);
});

test('oferta.mjs i bezpieczenstwo.mjs przechodzą kontrolę przy imporcie (#116)', async () => {
  const { OFERTA } = await modul('src/data/oferta.mjs');
  const { BEZPIECZENSTWO } = await modul('src/data/bezpieczenstwo.mjs');
  assert.ok(Object.keys(OFERTA).length > 0);
  assert.ok(Object.keys(BEZPIECZENSTWO).length > 0);
  for (const plik of ['src/data/oferta.mjs', 'src/data/bezpieczenstwo.mjs']) {
    assert.match(fs.readFileSync(path.join(__dirname, '../..', plik), 'utf8'), /sprawdzPolaWlasciciela\('/);
  }
});

test('filmy strony głównej: ścieżki plików tylko w src/config/filmy.mjs (#116)', async () => {
  const { FILMY_GLOWNEJ } = await modul('src/config/filmy.mjs');
  for (const [nazwa, f] of Object.entries(FILMY_GLOWNEJ)) {
    for (const p of ['poster', 'webm', 'mp4']) assert.equal(f[p], `assets/video/${nazwa}.${p === 'poster' ? 'jpg' : p}`, `${nazwa}.${p}`);
  }
  for (const plik of ['pages/index.astro', 'layouts/BaseLayout.astro']) {
    const zrodlo = fs.readFileSync(path.join(__dirname, '../../src', plik), 'utf8');
    assert.doesNotMatch(zrodlo, /assets\/video\//, `${plik} nie wpisuje ścieżek filmów ręcznie (#116)`);
  }
});
