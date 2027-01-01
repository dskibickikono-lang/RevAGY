'use strict';
/* Logi serwera strony: okres z polityki prywatności (#526) i lista parametrów odnośnika agenta ukrywanych w logach (#543).
   Działanie reguł na prawdziwym nginx sprawdza tools/test-nginx.sh. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const czytaj = (plik) => fs.readFileSync(path.join(__dirname, '..', '..', plik), 'utf8');

test('logrotate: 90 dni także dla logów z pustymi dniami (#526)', () => {
  const ustawienia = czytaj('deploy/logrotate/revagy-nginx').split('\n').map((w) => w.trim()).filter((w) => w && !w.startsWith('#'));
  for (const w of ['daily', 'rotate 90', 'maxage 90', 'ifempty']) assert.ok(ustawienia.includes(w), `brak „${w}”`);
  assert.equal(ustawienia.includes('notifempty'), false, 'przy notifempty 90 rotacji to nie 90 dni');
});

test('nginx ukrywa w logach każdy parametr, który formularz czyta z odnośnika (#543)', () => {
  const nazwy = [...czytaj('public/assets/js/kontakt.js').matchAll(/= params\.get\('([^']+)'\)/g)].map((m) => m[1]);
  assert.ok(nazwy.includes('proces'), nazwy.join(', '));
  const conf = czytaj('deploy/nginx/revagy.pl.conf');
  for (const mapa of ['$request_body $revagy_csp_zapis', '$request $revagy_log_zadanie', '$http_referer $revagy_log_odsylacz']) {
    const start = conf.indexOf(`map ${mapa} {`);
    assert.notEqual(start, -1, `brak mapy ${mapa}`);
    const blok = conf.slice(start, conf.indexOf('\n}', start));
    for (const n of nazwy) assert.match(blok, new RegExp(`[(|:]${n}[|)]`), `${mapa}: brak ${n}`);
  }
  assert.doesNotMatch(conf, /revagy\/access\.log combined/);
});
