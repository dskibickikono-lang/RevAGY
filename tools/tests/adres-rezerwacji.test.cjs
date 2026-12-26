'use strict';
/* Adres strony rezerwacji terminu (D-082) stoi w src/ tylko w src/config/kontakt.ts (#333).
   Kopii w public/assets/js/kontakt.js (skrypt przeglądarki) pilnuje tools/test-formularz.cjs; tu ta sama zgodność bez przeglądarki. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const ADRES = /https:\/\/calendar\.app\.google\/[A-Za-z0-9]+/g;

test('adres rezerwacji terminu: jedno źródło w src/ i zgodna kopia w kontakt.js', () => {
  const pliki = fs.readdirSync(path.join(ROOT, 'src'), { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.(astro|ts|mjs|md|json)$/.test(e.name)).map((e) => path.join(e.parentPath, e.name))
    .filter((p) => fs.readFileSync(p, 'utf8').includes('calendar.app.google'))
    .map((p) => path.relative(ROOT, p).split(path.sep).join('/'));
  assert.deepEqual(pliki, ['src/config/kontakt.ts']);
  const adresy = (rel) => [...new Set(fs.readFileSync(path.join(ROOT, rel), 'utf8').match(ADRES))];
  assert.equal(adresy('src/config/kontakt.ts').length, 1);
  assert.deepEqual(adresy('public/assets/js/kontakt.js'), adresy('src/config/kontakt.ts'));
});
