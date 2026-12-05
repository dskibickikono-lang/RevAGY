'use strict';
/* Filmy podstron: plan renderu, VideoObject i źródła scen. (Porównanie B kontraktu usunięte z kontraktem stron, plan T-20261205-008 krok 3.) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmp, zapisz, uruchom, TOOLS } = require('./pomoc.cjs');
const { planuj } = require('../media-plan.cjs');
const { plikiVideoObject } = require('../lib/podstrona.cjs');
const { parse, textOf } = require('../lib/html.cjs');
const { frazaRe } = require('../lib/tresc.cjs');

const REPO = path.join(TOOLS, '..');

// ---------- plan renderu ----------
const FILMY = { a: { czasSekundy: 14 }, b: { czasSekundy: null }, c: {} };
const plik = (lista) => (rel) => lista.includes(rel);
const wszystkieSceny = ['tools/scenes/a.html', 'tools/scenes/b.html', 'tools/scenes/c.html'];

test('media-plan: tryb „film” tylko dla sceny z ustawionym czasem, reszta „kadr”', () => {
  const r = planuj({ zmienione: ['tools/scenes/a.html', 'tools/scenes/b.html', 'tools/scenes/og-image.html', 'tools/scenes/og-wpis.html'], filmy: FILMY, filmyPodstron: ['a', 'b', 'c'], istnieje: plik(wszystkieSceny) });
  assert.deepEqual(r.plan, [{ scena: 'a', tryb: 'film' }, { scena: 'b', tryb: 'kadr' }]);
});

test('media-plan: zmiana wspólnych plików renderu obejmuje wszystkie filmy podstron', () => {
  const r = planuj({ zmienione: ['tools/render-kadr.cjs'], filmy: FILMY, filmyPodstron: ['a', 'b', 'c'], istnieje: plik(wszystkieSceny) });
  assert.deepEqual(r.plan.map((x) => x.scena), ['a', 'b', 'c']);
});

test('media-plan: zmiana filmy.mjs dodaje film z czasem, którego plików jeszcze nie ma', () => {
  const r = planuj({ zmienione: ['src/config/filmy.mjs'], filmy: FILMY, filmyPodstron: ['a', 'b', 'c'], istnieje: plik(wszystkieSceny) });
  assert.deepEqual(r.plan, [{ scena: 'a', tryb: 'film' }]);
  const zPlikami = planuj({ zmienione: ['src/config/filmy.mjs'], filmy: FILMY, filmyPodstron: [], istnieje: plik([...wszystkieSceny, 'public/assets/video/a.webm', 'public/assets/video/a.mp4', 'public/assets/video/a.jpg']) });
  assert.deepEqual(zPlikami.plan, []);
});

test('media-plan: film pominięty, gdy pliki są i scena nie zmieniła się od poprzedniego wypchnięcia', () => {
  const pliki = [...wszystkieSceny, 'public/assets/video/a.webm', 'public/assets/video/a.mp4', 'public/assets/video/a.jpg'];
  const pominiety = planuj({ zmienione: ['tools/scenes/a.html'], zmienioneOdPoprzedniego: ['public/assets/video/a.mp4', 'tools/dom-contract.json'], filmy: FILMY, filmyPodstron: [], istnieje: plik(pliki) });
  assert.deepEqual(pominiety.plan, []);
  assert.equal(pominiety.pominiete[0].scena, 'a');
  // scena zmieniona od poprzedniego wypchnięcia: render
  assert.deepEqual(planuj({ zmienione: ['tools/scenes/a.html'], zmienioneOdPoprzedniego: ['tools/scenes/a.html'], filmy: FILMY, filmyPodstron: [], istnieje: plik(pliki) }).plan, [{ scena: 'a', tryb: 'film' }]);
  // nieznane zmiany od poprzedniego wypchnięcia: render
  assert.deepEqual(planuj({ zmienione: ['tools/scenes/a.html'], filmy: FILMY, filmyPodstron: [], istnieje: plik(pliki) }).plan, [{ scena: 'a', tryb: 'film' }]);
  // brak jednego pliku filmu: render
  assert.deepEqual(planuj({ zmienione: ['tools/scenes/a.html'], zmienioneOdPoprzedniego: [], filmy: FILMY, filmyPodstron: [], istnieje: plik(pliki.filter((x) => !x.endsWith('a.jpg'))) }).plan, [{ scena: 'a', tryb: 'film' }]);
});

test('media-plan: usunięta scena jest pomijana, zła nazwa to błąd; CLI z repozytorium', () => {
  const r = planuj({ zmienione: ['tools/scenes/a.html'], filmy: FILMY, filmyPodstron: [], istnieje: () => false });
  assert.deepEqual(r.plan, []);
  // zła nazwa trafia do planu przez listę filmów podstron przy zmianie wspólnych plików renderu
  assert.throws(() => planuj({ zmienione: ['tools/render-kadr.cjs'], filmy: {}, filmyPodstron: ['Zła_Nazwa'], istnieje: () => true }), /Zła nazwa/);
  const dir = tmp();
  const lista = zapisz(dir, 'zmienione.txt', 'tools/scenes/integracja-systemow.html\n');
  const cli = uruchom([path.join(TOOLS, 'media-plan.cjs'), `--zmienione=${lista}`]);
  assert.equal(cli.kod, 0, cli.err);
  assert.match(cli.out, /^integracja-systemow (kadr|film)$/m);
  assert.equal(uruchom([path.join(TOOLS, 'media-plan.cjs'), '--scena=integracja-systemow', '--tryb=film']).out.trim(), 'integracja-systemow film');
  assert.equal(uruchom([path.join(TOOLS, 'media-plan.cjs'), '--scena=integracja-systemow', '--tryb=wideo']).kod, 2);
});

// ---------- VideoObject ----------
test('VideoObject: lokalne pliki z thumbnailUrl i contentUrl; walidator zgłasza brak pliku', () => {
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'VideoObject', thumbnailUrl: 'https://revagy.pl/assets/video/x.jpg', contentUrl: 'https://revagy.pl/assets/video/x.mp4', embedUrl: 'https://example.com/v' }] };
  const html = `<html><head><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body></body></html>`;
  assert.deepEqual(plikiVideoObject(html).map((x) => x.rel), ['assets/video/x.jpg', 'assets/video/x.mp4']);
  assert.deepEqual(plikiVideoObject('<html><body></body></html>'), []);
  const lista = JSON.parse(fs.readFileSync(path.join(TOOLS, 'podstrony.json'), 'utf8')).strony.map((s) => s.plik);
  if (!lista.length) return;
  const dir = tmp();
  zapisz(dir, lista[0], html.replace('<body>', '<body><main id="start"></main>'));
  const r = uruchom([path.join(TOOLS, 'validate-dist.cjs'), dir]);
  assert.equal(r.kod, 1);
  assert.match(r.err, new RegExp(`${lista[0].replace('.', '\\.')}: VideoObject\\.contentUrl wskazuje na nieistniejący plik assets/video/x\\.mp4`));
});

// ---------- źródła scen ----------
test('sceny filmów podstron: bez nazw własnych systemów i firm w tekście sceny', () => {
  const nazwy = JSON.parse(fs.readFileSync(path.join(TOOLS, 'nazwy-systemow.json'), 'utf8')).nazwy;
  const filmy = JSON.parse(fs.readFileSync(path.join(TOOLS, 'podstrony.json'), 'utf8')).strony.map((s) => s.film).filter((f) => typeof f === 'string');
  const FIRMY = /(?<![\p{L}\p{N}])(sp\. ?z ?o\.? ?o\.?|s\.a\.|sp\. ?k\.|sp\. ?j\.|spółka akcyjna)(?![\p{L}\p{N}])/iu;
  for (const f of filmy) {
    const p = path.join(REPO, 'tools/scenes', `${f}.html`);
    if (!fs.existsSync(p)) continue;
    const tekst = textOf(parse(fs.readFileSync(p, 'utf8')));
    for (const n of nazwy) assert.doesNotMatch(tekst, frazaRe(n, { slowo: true }), `${f}: nazwa systemu „${n}”`);
    assert.doesNotMatch(tekst, FIRMY, `${f}: forma prawna firmy w scenie`);
  }
  // kontrola działa: nazwa systemu i forma prawna są wykrywane
  assert.match(textOf(parse('<p>Dane z SAP do Przykład Sp. z o.o.</p>')), frazaRe('SAP', { slowo: true }));
  assert.match('Przykład Sp. z o.o.', FIRMY);
});
