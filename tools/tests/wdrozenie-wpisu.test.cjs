'use strict';
/* src/lib/wiedza/wdrozenie.mjs: karta „Podobne wdrożenie” we wpisie bloga (#473). */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { REPO } = require('./pomoc.cjs');

const modul = import(pathToFileURL(path.join(REPO, 'src/lib/wiedza/wdrozenie.mjs')).href);
const pelne = { slug: 'raport', dzial: 'finanse', tytul: 'Jeden raport', sytuacja: 'Ręcznie.', wynik: ['mniej pracy'], jakMierzone: 'Pomiar.' };

test('karta wdrożenia: tytuł, dział i adres ze wspólnych danych; bez pola nie ma karty', async () => {
  const { wdrozenieWpisu } = await modul;
  assert.equal(wdrozenieWpisu(undefined), null);
  assert.deepEqual(wdrozenieWpisu('raport', [pelne]), { tytul: 'Jeden raport', dzial: 'Finanse i zarząd', href: '/wdrozenia/raport.html' });
});

test('karta wdrożenia: dopisek z liczbą znika, inna liczba w tytule zatrzymuje build', async () => {
  const { wdrozenieWpisu } = await modul;
  assert.equal(wdrozenieWpisu('raport', [{ ...pelne, tytul: 'Jeden wlot: 227 z 227 zapisanych' }]).tytul, 'Jeden wlot');
  assert.throws(() => wdrozenieWpisu('raport', [{ ...pelne, tytul: 'Alert 30 dni wcześniej' }]), /ma liczbę/);
});

test('karta wdrożenia: nieistniejący slug i strona z noindex zatrzymują build', async () => {
  const { wdrozenieWpisu } = await modul;
  assert.throws(() => wdrozenieWpisu('nie-ma', [pelne]), /nieistniejące wdrożenie „nie-ma”/);
  assert.throws(() => wdrozenieWpisu('raport', [{ ...pelne, jakMierzone: null }]), /noindex/);
});
