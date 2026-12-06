'use strict';
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmp, zapisz, uruchom, indexBazowy, TOOLS } = require('./pomoc.cjs');
const { porownaj, raportMarkdown } = require('../lib/porownanie.cjs');

const SKRYPT = path.join(TOOLS, 'compare-home.cjs');

/** Uruchamia compare-home z podanym katalogiem repozytorium (main(argv, env, repoRoot)). */
function compareHome(repo, argv, env = {}) {
  const kod = `process.exit(require(${JSON.stringify(SKRYPT)}).main(${JSON.stringify(argv)}, process.env, ${JSON.stringify(repo)}))`;
  return uruchom(['-e', kod], { env });
}

/** Repozytorium testowe z bieżącym buildem (dist/index.html) i opcjonalną bazą (baza/index.html). */
function repoZBaza(dist, baza) {
  const repo = tmp();
  zapisz(repo, 'dist/index.html', dist);
  if (baza !== undefined) zapisz(repo, 'baza/index.html', baza);
  return { repo, distDir: path.join(repo, 'dist'), bazaDir: path.join(repo, 'baza') };
}

const MALA = '<!doctype html><html><body><main><h2 class="h2">Pracujemy na tym, co już macie</h2>'
  + '<p>Akapit <a class="btn" href="#kontakt">Umów audyt</a></p><p>Drugi</p></main></body></html>';

test('compare-home: brak --dist — kod 2', () => {
  const r = uruchom([SKRYPT]);
  assert.equal(r.kod, 2);
});

test('compare-home: brak bazy — raport pominięty, kod 0', () => {
  const { repo, distDir } = repoZBaza(MALA);
  const r = compareHome(repo, [`--dist=${distDir}`]);
  assert.equal(r.kod, 0, r.err);
  assert.match(r.out, /brak bazy/);
});

test('compare-home: baza identyczna z buildem (REVAGY_BAZA_DIST) — 0 zmian, kod 0', () => {
  const { repo, distDir, bazaDir } = repoZBaza(MALA, MALA);
  const r = compareHome(repo, [`--dist=${distDir}`], { REVAGY_BAZA_DIST: bazaDir });
  assert.equal(r.kod, 0, r.err);
  assert.match(r.out, /względem bazy .*: 0/);
});

test('compare-home: zmiana tekstu względem bazy — w raporcie, kod 0 (D-068)', () => {
  const { repo, distDir, bazaDir } = repoZBaza(MALA.replace('Drugi', 'Drugi akapit'), MALA);
  const r = compareHome(repo, [`--dist=${distDir}`], { REVAGY_BAZA_DIST: bazaDir });
  assert.equal(r.kod, 0, r.err);
  assert.match(r.out, /„Drugi” → „Drugi akapit”/);
});

const prawdziwy = indexBazowy();

test('compare-home: prawdziwa strona główna z jedną zmienioną frazą — raport w tabeli, kod 0 (D-068)', { skip: pominBezBuildu(!prawdziwy, 'brak zbudowanego index.html') }, () => {
  const m = /<h2 class="h2">([^<]+)<\/h2>/.exec(prawdziwy.html);
  assert.ok(m, 'w index.html jest nagłówek h2');
  const nowa = prawdziwy.html.replace(m[0], `<h2 class="h2">${m[1]} i więcej</h2>`);
  const { repo, distDir } = repoZBaza(nowa);
  const raport = path.join(repo, 'raport.md');
  const summary = path.join(repo, 'summary.md');
  const r = compareHome(repo, [`--dist=${distDir}`, `--raport=${raport}`], { REVAGY_BAZA_PLIK: prawdziwy.sciezka, GITHUB_STEP_SUMMARY: summary });
  assert.equal(r.kod, 0, r.err + r.out);
  assert.match(r.out, /względem bazy .*: 1 \(raport, nie blokuje/);
  const md = fs.readFileSync(raport, 'utf8');
  assert.match(md, /\| 1 \| tekst \|/);
  assert.match(md, /nie blokuje PR \(D-068\)/);
  assert.equal(fs.readFileSync(summary, 'utf8'), md);
});

test('compare-home: wskazana baza, której nie da się wczytać — ostrzeżenie, kod 0 (D-068)', () => {
  const { repo, distDir } = repoZBaza(MALA);
  for (const [env, wzor] of [
    [{ REVAGY_BAZA_DIST: path.join(repo, 'nie-ma') }, /OSTRZEŻENIE: .*REVAGY_BAZA_DIST/s],
    [{ REVAGY_BAZA_PLIK: path.join(repo, 'nie-ma.html') }, /OSTRZEŻENIE: .*REVAGY_BAZA_PLIK/s],
  ]) {
    const r = compareHome(repo, [`--dist=${distDir}`], env);
    assert.equal(r.kod, 0, `${JSON.stringify(env)}: ${r.out}${r.err}`);
    assert.match(r.out, wzor);
  }
});

test('porownanie: dodany odnośnik, zmieniony atrybut i usunięty akapit', () => {
  const baza = MALA.replace('</h2>', '</h2><p>Usuń mnie</p>');
  const nowa = MALA
    .replace('href="#kontakt"', 'href="./kontakt.html"')
    .replace('<p>Drugi</p>', '<p>Drugi <a class="link-btn" href="integracja-systemow.html">Zobacz, jak łączymy systemy</a></p>');
  assert.deepEqual(porownaj(nowa, nowa), []);

  const z = porownaj(baza, nowa);
  const rodzaje = z.map((x) => x.rodzaj).sort();
  assert.deepEqual(rodzaje, ['atrybut', 'dodane', 'usuniete']);
  const md = raportMarkdown({ zmiany: z, zrodlo: 'test' });
  assert.match(md, /\| atrybut `a href` \|/);
  assert.match(md, /Zobacz, jak łączymy systemy/);
  assert.match(md, /Usuń mnie/);
});

test('porownanie: wstawienie elementu przed takim samym nie udaje zmiany tekstu', () => {
  const baza = '<ul><li><a href="#a">A</a></li><li><a href="#b">B</a></li></ul>';
  const nowa = '<ul><li><a href="#n">Nowy</a></li><li><a href="#a">A</a></li><li><a href="#b">B</a></li></ul>';
  const z = porownaj(baza, nowa);
  assert.equal(z.length, 1);
  assert.equal(z[0].rodzaj, 'dodane');
  assert.equal(z[0].znacznik, 'li');
  assert.equal(z[0].tekst, 'Nowy');
});

test('porownanie: ?v=<skrót> w adresach nie jest zmianą (#99)', () => {
  const baza = '<head><link rel="stylesheet" href="assets/css/styles.css?v=aaaaaaaa"><script src="assets/js/nav.js?v=11111111" defer></script></head>';
  const nowa = '<head><link rel="stylesheet" href="assets/css/styles.css?v=bbbbbbbb"><script src="assets/js/nav.js?v=22222222" defer></script></head>';
  assert.deepEqual(porownaj(baza, nowa), []);
  // Zmiana samej ścieżki dalej jest zmianą atrybutu (bez ?v= w opisie).
  const z = porownaj(baza, nowa.replace('nav.js', 'menu.js'));
  assert.equal(z.length, 1);
  assert.deepEqual([z[0].rodzaj, z[0].bylo, z[0].jest], ['atrybut', 'assets/js/nav.js', 'assets/js/menu.js']);
});

test('porownanie: przestawienie sekcji to „przeniesione”, nie seria zmian tekstów (#99)', () => {
  const s1 = '<section class="a"><h2>Pierwsza</h2><p>Tekst jeden</p></section>';
  const s2 = '<section class="b"><h2>Druga</h2><p>Tekst dwa</p></section>';
  const s3 = '<section class="c"><h2>Trzecia</h2><p>Tekst trzy</p></section>';
  const z = porownaj(`<main>${s1}${s2}${s3}</main>`, `<main>${s2}${s3}${s1}</main>`);
  assert.equal(z.length, 1, JSON.stringify(z));
  assert.equal(z[0].rodzaj, 'przeniesione');
  assert.equal(z[0].klasa, 'a');
  assert.equal(z[0].tekst, 'Pierwsza Tekst jeden');
  // Przeniesienie ze zmianą w środku to usunięcie + dodanie (nie ukrywa zmiany).
  const zz = porownaj(`<main>${s1}${s2}${s3}</main>`, `<main>${s2}${s3}${s1.replace('jeden', 'inny')}</main>`);
  assert.ok(zz.every((x) => x.rodzaj !== 'przeniesione'), JSON.stringify(zz));
});

test('compare-home: bez listy zmian i bez migawki strony głównej (D-068); zmiany deklaruje tools/etapy/strona-glowna.json', () => {
  const REPO = path.join(TOOLS, '..');
  assert.ok(!fs.existsSync(path.join(REPO, 'tools/etapy/zmiana-strony-glownej.json')));
  assert.ok(!fs.existsSync(path.join(REPO, 'tools/baseline')), 'bazą jest build gałęzi bazowej (tools/zbuduj-baze.cjs)');
  assert.ok(fs.existsSync(path.join(REPO, 'tools/etapy/strona-glowna.json')));
});
