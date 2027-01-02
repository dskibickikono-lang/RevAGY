'use strict';
/* Listy referencyjne (T-20261224-020, D-034, D-055): list trafia na stronę dopiero z kompletem treści, zgodami
   i porównaniem ze skanem, a list z Grupy KONO zawsze ze zdaniem ujawnienia. */
const { importuj, pominBezBuildu, REPO } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const wczytaj = () => importuj('src/data/referencje.mjs');
const list = (zmiany = {}) => ({
  id: 'proba', nazwaSpolki: 'Spółka próbna', powiazanie: 'brak', cytat: 'Treść próbna.', osoba: 'Osoba Próbna', rola: 'Rola próbna',
  zgodaSpolki: true, zgodaOsoby: true, zgodnyZeSkanem: true, naGlownej: true, wdrozenie: null, ...zmiany,
});

test('referencje: brak dowolnej treści, zgody albo porównania ze skanem ukrywa list', async () => {
  const { gotowyDoPublikacji } = await wczytaj();
  assert.equal(gotowyDoPublikacji(list()), true);
  for (const pole of ['nazwaSpolki', 'cytat', 'osoba', 'rola', 'powiazanie']) {
    assert.equal(gotowyDoPublikacji(list({ [pole]: null })), false, pole);
    assert.equal(gotowyDoPublikacji(list({ [pole]: ' ' })), false, pole);
  }
  for (const pole of ['zgodaSpolki', 'zgodaOsoby', 'zgodnyZeSkanem']) {
    assert.equal(gotowyDoPublikacji(list({ [pole]: false })), false, pole);
    assert.equal(gotowyDoPublikacji(list({ [pole]: 'tak' })), false, `${pole}: tylko true`);
  }
});

test('referencje: strona główna pokazuje trzy listy albo nic, wdrożenia każdy gotowy', async () => {
  const { listyDoPokazania } = await wczytaj();
  const dane = (listy) => ({ zdanieUjawnienia: null, listy });
  const trzy = [list(), list(), list()];
  assert.equal(listyDoPokazania('glowna', dane([...trzy, list({ naGlownej: false })])).length, 3);
  assert.equal(listyDoPokazania('wdrozenia', dane([...trzy, list({ naGlownej: false })])).length, 4);
  const niepelne = dane([list(), list(), list({ zgodaOsoby: false })]);
  assert.equal(listyDoPokazania('glowna', niepelne).length, 0);
  assert.equal(listyDoPokazania('wdrozenia', niepelne).length, 2);
  assert.throws(() => listyDoPokazania('inne', dane(trzy)), /nieznane miejsce/);
});

test('referencje: list z Grupy KONO wymaga zdania ujawnienia', async () => {
  const { ujawnienieListow, etykietaListu } = await wczytaj();
  const kono = list({ powiazanie: 'Grupa KONO' });
  assert.equal(etykietaListu(kono), 'Grupa KONO');
  assert.equal(etykietaListu(list()), null);
  assert.equal(ujawnienieListow([list()], { zdanieUjawnienia: null }), null);
  assert.throws(() => ujawnienieListow([list(), kono], { zdanieUjawnienia: null }), /D-055/);
  assert.equal(ujawnienieListow([kono], { zdanieUjawnienia: 'Zdanie.' }), 'Zdanie.');
});

test('referencje: unikalne id, odnośniki do istniejących wdrożeń', async () => {
  const { REFERENCJE } = await wczytaj();
  const { wdrozenie } = await importuj('src/data/dowody.mjs');
  assert.equal(new Set(REFERENCJE.listy.map((l) => l.id)).size, REFERENCJE.listy.length);
  for (const l of REFERENCJE.listy) if (l.wdrozenie) assert.ok(wdrozenie(l.wdrozenie));
});

const DIST = path.join(REPO, 'dist');
test('referencje: zbudowane strony pokazują dokładnie gotowe listy', { skip: pominBezBuildu(!fs.existsSync(path.join(DIST, 'index.html')), 'brak dist/') }, async () => {
  const { listyDoPokazania } = await wczytaj();
  for (const [plik, miejsce] of [['index.html', 'glowna'], ['wdrozenia.html', 'wdrozenia']]) {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8');
    const n = listyDoPokazania(miejsce).length;
    assert.equal((html.match(/class="ref"/g) || []).length, n, plik);
    assert.equal(html.includes('id="referencje"'), n > 0, plik);
  }
});
