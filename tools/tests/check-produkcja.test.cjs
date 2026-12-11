'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { naglowkiZWzorca, porownajNaglowki, hostyCertyfikatow, dniDoWygasniecia, MIN_DNI_CERT } = require('../check-produkcja.cjs');

const wzorzec = fs.readFileSync(path.join(__dirname, '../../deploy/nginx/revagy-naglowki.conf'), 'utf8');

test('naglowkiZWzorca czyta komplet nagłówków z pliku nginx', () => {
  const n = naglowkiZWzorca(wzorzec);
  assert.deepEqual(Object.keys(n).sort(), ['content-security-policy', 'permissions-policy', 'referrer-policy', 'strict-transport-security', 'x-content-type-options', 'x-frame-options']);
  assert.match(n['content-security-policy'], /^default-src 'self'/);
});

test('porownajNaglowki: zgodne nagłówki nie dają różnic', () => {
  const n = naglowkiZWzorca(wzorzec);
  assert.deepEqual(porownajNaglowki(n, { ...n, server: 'x' }), []);
});

test('porownajNaglowki: brak nagłówka i inna wartość są zgłaszane', () => {
  const n = naglowkiZWzorca(wzorzec);
  const f = { ...n, 'content-security-policy': n['content-security-policy'].replace(' https://www.clarity.ms', '') };
  delete f['x-frame-options'];
  const b = porownajNaglowki(n, f);
  assert.equal(b.length, 2);
  assert.ok(b.some((x) => x.startsWith('content-security-policy: oczekiwano')));
  assert.ok(b.includes('brak nagłówka x-frame-options'));
});

test('hostyCertyfikatow: revagy.pl obejmuje www, stats i podglad; inny host tylko siebie', () => {
  assert.deepEqual(hostyCertyfikatow('revagy.pl'), ['revagy.pl', 'www.revagy.pl', 'stats.revagy.pl', 'podglad.revagy.pl']);
  assert.deepEqual(hostyCertyfikatow('podglad.revagy.pl'), ['podglad.revagy.pl']);
});

test('dniDoWygasniecia liczy pełne dni i odrzuca nieczytelną datę', () => {
  const teraz = Date.parse('2026-12-11T12:00:00Z');
  assert.equal(dniDoWygasniecia('Feb 11 12:00:00 2027 GMT', teraz), 62);
  assert.equal(dniDoWygasniecia('Dec 31 11:59:59 2026 GMT', teraz), 19);
  assert.ok(dniDoWygasniecia('Dec 31 11:59:59 2026 GMT', teraz) < MIN_DNI_CERT);
  assert.equal(dniDoWygasniecia('Dec 10 12:00:00 2026 GMT', teraz), -1);
  assert.throws(() => dniDoWygasniecia('jutro', teraz), /nieczytelna/);
});
