'use strict';
/* Obrazy udostępnienia podstron (#477): lista src/config/obrazy-stron.mjs i kontrola w tools/validate-dist.cjs. */
const { importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { sprawdzObrazyUdostepnien, collectFiles } = require('../validate-dist.cjs');

const ROOT = path.join(__dirname, '..', '..');

test('lista: każda strona ma plik w public/, tytuły bez cyfr, brak plików spoza listy', async () => {
  const { OBRAZY_STRON, obrazStrony, sciezkaObrazuStrony } = await importuj('src/config/obrazy-stron.mjs');
  const pliki = Object.keys(OBRAZY_STRON).map(sciezkaObrazuStrony);
  assert.equal(new Set(pliki).size, pliki.length, 'dwie strony mają tę samą nazwę obrazu');
  for (const [plik, w] of Object.entries(OBRAZY_STRON)) {
    assert.doesNotMatch(`${w.dzial} ${w.tytul}`, /\d/, `${plik}: liczba na obrazie bez okresu i metody pomiaru`);
    const { obraz, opisObrazu } = obrazStrony(plik, path.join(ROOT, 'public'));
    assert.equal(obraz, `https://revagy.pl/${sciezkaObrazuStrony(plik)}`);
    assert.ok(opisObrazu.includes(w.tytul));
  }
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'public/assets/img/og')).sort(), pliki.map((p) => path.basename(p)).sort());
});

test('obrazStrony: strona spoza listy → pusty obiekt, brak pliku → błąd z poleceniem', async () => {
  const { obrazStrony } = await importuj('src/config/obrazy-stron.mjs');
  assert.deepEqual(obrazStrony('finanse.html'), {});
  assert.deepEqual(obrazStrony(undefined), {});
  assert.throws(() => obrazStrony('kontakt.html', os.tmpdir()), /kontakt\.html: brak obrazu udostępnienia .*render:obrazy-stron -- --plik=kontakt\.html/);
});

test('validate-dist: wspólny og.jpg tylko na stronie głównej i stronach z noindex; obraz bez strony = błąd', () => {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-og-'));
  const strona = (plik, obraz, robots = '') => fs.writeFileSync(path.join(kat, plik), `<!doctype html><html lang="pl"><head><title>T</title><link rel="canonical" href="https://revagy.pl/${plik}">${robots}<meta property="og:image" content="https://revagy.pl/assets/img/${obraz}"></head><body><main></main></body></html>`);
  const bledy = () => sprawdzObrazyUdostepnien(collectFiles(kat).actualMap);
  try {
    fs.mkdirSync(path.join(kat, 'assets/img/og'), { recursive: true });
    fs.writeFileSync(path.join(kat, 'assets/img/og/kontakt.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xe0]));
    strona('index.html', 'og.jpg');
    strona('ukryta.html', 'og.jpg', '<meta name="robots" content="noindex, follow">');
    strona('kontakt.html', 'og/kontakt.jpg');
    assert.deepEqual(bledy(), []);
    strona('kontakt.html', 'og.jpg');
    const b = bledy();
    assert.equal(b.length, 2, b.join('\n'));
    assert.match(b[0], /kontakt\.html: wspólny obraz udostępnienia/);
    assert.match(b[1], /og\/kontakt\.jpg: obraz udostępnienia, którego nie używa żadna strona/);
  } finally {
    fs.rmSync(kat, { recursive: true, force: true });
  }
});
