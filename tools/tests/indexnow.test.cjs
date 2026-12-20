'use strict';
/* tools/indexnow-ping.cjs bez sieci: klucz z public/, adresy z mapy witryny i treść zgłoszenia. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { tmp, zapisz } = require('./pomoc.cjs');
const { znajdzKlucz, adresyZMapy, zmienioneOstatnio, zbudujZgloszenie } = require('../indexnow-ping.cjs');

const KLUCZ = '0123456789abcdef0123456789abcdef';

test('indexnow: klucz to jedyny plik <hex32>.txt z treścią równą nazwie', () => {
  const dir = tmp();
  zapisz(dir, `${KLUCZ}.txt`, `${KLUCZ}\n`);
  zapisz(dir, 'robots.txt', 'User-agent: *');
  assert.equal(znajdzKlucz(dir), KLUCZ);
  zapisz(dir, `${KLUCZ}.txt`, 'inny');
  assert.throws(() => znajdzKlucz(dir), /nie jest równa/);
  const puste = tmp();
  assert.throws(() => znajdzKlucz(puste), /jest 0/);
});

test('indexnow: adresy z <loc> bez powtórzeń, adres spoza revagy.pl to błąd', () => {
  const xml = '<urlset><url><loc>https://revagy.pl/</loc></url><url><loc> https://revagy.pl/a.html </loc></url><url><loc>https://revagy.pl/</loc></url></urlset>';
  assert.deepEqual(adresyZMapy(xml), ['https://revagy.pl/', 'https://revagy.pl/a.html']);
  assert.throws(() => adresyZMapy('<loc>https://example.com/</loc>'), /spoza revagy\.pl/);
});

test('indexnow: --ostatnie-dni wybiera adresy z lastmod w oknie (włącznie) i adresy bez lastmod (#342)', () => {
  const xml = '<urlset>'
    + '<url><loc>https://revagy.pl/stara.html</loc><lastmod>2026-12-01</lastmod></url>'
    + '<url><loc>https://revagy.pl/granica.html</loc><lastmod>2026-12-13</lastmod></url>'
    + '<url><loc>https://revagy.pl/nowa.html</loc><lastmod>2026-12-19</lastmod></url>'
    + '<url><loc>https://revagy.pl/bez-daty.html</loc></url></urlset>';
  const dzis = new Date('2026-12-20T09:00:00Z');
  assert.deepEqual(zmienioneOstatnio(xml, 7, dzis), ['https://revagy.pl/granica.html', 'https://revagy.pl/nowa.html', 'https://revagy.pl/bez-daty.html']);
  assert.deepEqual(zmienioneOstatnio(xml, 0, dzis), ['https://revagy.pl/bez-daty.html']);
  assert.throws(() => zmienioneOstatnio('<urlset><url><loc>https://example.com/</loc><lastmod>2026-12-19</lastmod></url></urlset>', 7, dzis), /spoza revagy\.pl/);
});

test('indexnow: zgłoszenie ma host, key, keyLocation i urlList', () => {
  assert.deepEqual(zbudujZgloszenie(KLUCZ, ['https://revagy.pl/']), {
    host: 'revagy.pl', key: KLUCZ, keyLocation: `https://revagy.pl/${KLUCZ}.txt`, urlList: ['https://revagy.pl/'],
  });
});

test('indexnow: repozytorium ma ważny klucz, --dry-run obejmuje całą mapę witryny i nie łączy się z siecią', () => {
  const root = path.join(__dirname, '..', '..');
  const klucz = znajdzKlucz(path.join(root, 'public'));
  // Mapa witryny powstaje przy buildzie (T-048): test podaje własną, żeby działał także bez dist/.
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'revagy-indexnow-'));
  const mapa = path.join(dir, 'sitemap.xml');
  fs.writeFileSync(mapa, '<urlset><url><loc>https://revagy.pl/</loc><lastmod>2026-11-30</lastmod></url><url><loc>https://revagy.pl/kontakt.html</loc><lastmod>2026-11-21</lastmod></url></urlset>');
  const res = spawnSync(process.execPath, [path.join(root, 'tools', 'indexnow-ping.cjs'), '--dry-run', `--sitemap=${mapa}`], { cwd: root, encoding: 'utf8' });
  assert.match(res.stdout, /IndexNow: 2 adresów/);
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, new RegExp(`"keyLocation": "https://revagy.pl/${klucz}.txt"`));
  assert.match(res.stdout, /nic nie zostało wysłane/);
  assert.equal(spawnSync(process.execPath, [path.join(root, 'tools', 'indexnow-ping.cjs'), '--zle'], { encoding: 'utf8' }).status, 2);
});
