'use strict';
/* Wyniki u góry /wdrozenia.html prowadzą do opisów (#670): każdy odnośnik otwiera stronę wdrożenia, które w
   src/data/dowody.mjs ma dokładnie tę liczbę i ten podpis. Zmiana jednego bez drugiego zatrzymuje test. */
const { pominBezBuildu, importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const DIST = path.join(__dirname, '..', '..', 'dist');
const skip = pominBezBuildu(!fs.existsSync(path.join(DIST, 'wdrozenia.html')), 'brak zbudowanego dist/ (npm run build)');
const norm = (s) => s.replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

test('wyniki na /wdrozenia.html: każdy prowadzi do wdrożenia z tą samą liczbą i podpisem (#670)', { skip }, async () => {
  const { adresWdrozenia, listaWdrozen, pokazWynik } = await importuj('src/data/dowody.mjs');
  const html = fs.readFileSync(path.join(DIST, 'wdrozenia.html'), 'utf8');
  const scena = html.match(/<ul class="scena-liczby[^"]*"[^>]*>([\s\S]*?)<\/ul>/);
  assert.ok(scena, 'brak listy wyników .scena-liczby');
  const wyniki = [...scena[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
  assert.equal(wyniki.length, 4, 'liczba wyników');
  for (const w of wyniki) {
    const a = w.match(/^<a href="([^"]+)"[^>]*>\s*<span class="stat-num"[^>]*>([^<]*)<\/span>\s*<span class="stat-label"[^>]*>([^<]*)<\/span>\s*<\/a>$/);
    assert.ok(a, `wynik bez jednego odnośnika na liczbę i podpis: ${w}`);
    const opis = listaWdrozen().find((x) => adresWdrozenia(x) === a[1]);
    assert.ok(opis, `${a[1]}: nie ma takiego wdrożenia`);
    assert.ok(pokazWynik(opis), `${a[1]}: wynik bez zgody na publikację`);
    const naStronie = norm(`${a[2]} ${a[3]}`);
    const zDanych = (opis.liczby || []).map((l) => norm(`${l.wartosc} ${l.opis}`));
    assert.ok(zDanych.includes(naStronie), `${a[1]}: „${naStronie}” nie jest wynikiem tego wdrożenia`);
  }
});
