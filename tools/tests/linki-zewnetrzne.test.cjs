'use strict';
/* Kontrola odnośników zewnętrznych (#328) na lokalnym serwerze, bez zapytań do internetu. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { zbierzAdresy, ocena, sprawdzAdres, sprawdzWszystkie, raport } = require('../check-linki-zewnetrzne.cjs');

test('zbieranie: tylko obce adresy z <a>, bez fragmentu, z listą stron', () => {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-linki-'));
  try {
    fs.mkdirSync(path.join(kat, 'wiedza'));
    fs.writeFileSync(path.join(kat, 'index.html'), '<link href="https://obcy.example/css"><a href="https://revagy.pl/x">a</a><a class="b" href="https://urzad.example/akt?a=1&amp;b=2#art-5">b</a><!-- <a href="https://stary.example/">c</a> -->');
    fs.writeFileSync(path.join(kat, 'wiedza/a.html'), '<a href="https://urzad.example/akt?a=1&#38;b=2">b</a><a href="/kontakt.html">k</a><a href="https://stats.revagy.pl/">s</a>');
    assert.deepEqual([...zbierzAdresy(kat)].map(([a, s]) => [a, [...s]]), [['https://urzad.example/akt?a=1&b=2', ['index.html', 'wiedza/a.html']]]);
  } finally {
    fs.rmSync(kat, { recursive: true, force: true });
  }
});

test('odpowiedzi: HEAD, powrót do GET, 404, odmowa automatom, brak odpowiedzi', async () => {
  const zapytania = [];
  const serwer = http.createServer((q, r) => {
    zapytania.push(`${q.method} ${q.url}`);
    if (q.url === '/wolny') return;
    r.statusCode = { '/ok': 200, '/bez-head': q.method === 'HEAD' ? 405 : 200, '/brak': 404, '/odmowa': 403 }[q.url];
    r.end();
  });
  await new Promise((ok) => serwer.listen(0, '127.0.0.1', ok));
  const adres = (p) => `http://127.0.0.1:${serwer.address().port}${p}`;
  const opcje = { limitMs: 300, przerwaMs: 1 };
  try {
    assert.equal((await sprawdzAdres(adres('/ok'), opcje)).stan, 'dziala');
    assert.deepEqual(zapytania, ['HEAD /ok']);
    assert.equal((await sprawdzAdres(adres('/bez-head'), opcje)).stan, 'dziala');
    const wyniki = await sprawdzWszystkie(new Map([[adres('/brak'), new Set(['wiedza/a.html'])], [adres('/odmowa'), new Set(['index.html'])], [adres('/wolny'), new Set(['index.html'])]]), opcje);
    assert.deepEqual(wyniki.map((w) => [new URL(w.adres).pathname, w.stan, w.opis]), [
      ['/brak', 'nie-dziala', '404'], ['/odmowa', 'nie-wiadomo', '403'], ['/wolny', 'nie-wiadomo', 'brak odpowiedzi w czasie'],
    ]);
    const md = raport(wyniki);
    assert.match(md, /Sprawdzono 3: działa 0, nie działa 1, do sprawdzenia ręcznie 2\./);
    assert.match(md, /\/brak \| 404 \| wiedza\/a\.html \|/);
  } finally {
    serwer.closeAllConnections();
    await new Promise((ok) => serwer.close(ok));
  }
});

test('ocena kodów: tylko 404 i 410 oznaczają martwy adres', () => {
  assert.deepEqual([200, 301, 404, 410, 401, 403, 429, 500, 503].map(ocena), ['dziala', 'dziala', 'nie-dziala', 'nie-dziala', 'nie-wiadomo', 'nie-wiadomo', 'nie-wiadomo', 'nie-wiadomo', 'nie-wiadomo']);
});
