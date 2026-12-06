'use strict';
// Wspólne pomocniki narzędzi (#119): tools/lib/argv.cjs i tools/lib/serwer-tls.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { opcja } = require('../lib/argv.cjs');
const { MIME, utworzCertyfikat } = require('../lib/serwer-tls.cjs');
const lighthouse = require('../lighthouse.cjs');

const BEZ_OPENSSL = spawnSync('openssl', ['version']).status !== 0 && 'brak programu openssl na hoście (w CI jest)';

test('argv: opcja zwraca wartość po „=”, pusty tekst albo null', () => {
  const argv = ['dist', '--dist=/tmp/a=b', '--puste=', '--flaga'];
  assert.equal(opcja(argv, 'dist'), '/tmp/a=b');
  assert.equal(opcja(argv, 'puste'), '');
  assert.equal(opcja(argv, 'flaga'), null);
  assert.equal(opcja(argv, 'brak'), null);
  assert.equal(opcja(['--distx=1'], 'dist'), null);
});

test('serwer-tls: jedna tabela MIME dla testu dymnego i Lighthouse', () => {
  assert.equal(lighthouse.MIME, MIME);
  for (const ext of ['.html', '.css', '.js', '.json', '.svg', '.jpg', '.woff2', '.mp4', '.webm']) assert.ok(MIME[ext], ext);
});

test('serwer-tls: certyfikat obejmuje wszystkie podane hosty', { skip: BEZ_OPENSSL }, () => {
  const { key, cert } = utworzCertyfikat(['revagy.pl', 'www.revagy.pl']);
  const x = new crypto.X509Certificate(cert);
  assert.match(x.subject, /CN=revagy\.pl/);
  assert.equal(x.subjectAltName, 'DNS:revagy.pl, DNS:www.revagy.pl');
  assert.ok(x.checkPrivateKey(crypto.createPrivateKey(key)));
});

test('serwer-tls: brak openssl to błąd z kodem ENOENT (Lighthouse zamienia go na czytelny komunikat)', () => {
  assert.throws(() => utworzCertyfikat('revagy.pl', { env: { PATH: '/nonexistent' } }), (e) => e.code === 'ENOENT');
  assert.throws(() => lighthouse.utworzCertyfikat('revagy.pl', { env: { PATH: '/nonexistent' } }), /brak programu openssl/);
});
