'use strict';
/* Opis wdrożenia (#684): tabela połączonych systemów na telefonie układa się w bloki z podpisanymi polami, bez przewijania
   w bok. Podpis pola (data-pole) musi być nagłówkiem swojej kolumny, a role ARIA zostają mimo zmiany display.
   Test na zbudowanym dist/; bez builda pomijany. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO, pominBezBuildu } = require('./pomoc.cjs');

const KATALOG = path.join(REPO, 'dist', 'wdrozenia');
const skip = pominBezBuildu(!fs.existsSync(KATALOG), 'brak zbudowanego dist/ (npm run build)');

test('opis wdrożenia (#684): każde pole tabeli systemów ma podpis równy nagłówkowi kolumny', { skip }, () => {
  let tabele = 0;
  for (const p of fs.readdirSync(KATALOG).filter((x) => x.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(KATALOG, p), 'utf8');
    const ramka = html.match(/<div class="([^"]*)"[^>]*aria-label="Tabela: połączone systemy"[^>]*>([\s\S]*?)<\/div>/);
    if (!ramka) continue;
    tabele += 1;
    assert.match(ramka[1], /\bdoc-table-pola\b/, `${p}: tabela bez układu na telefon`);
    assert.match(ramka[2], /<table role="table"/, `${p}: tabela bez role="table"`);
    const naglowki = [...ramka[2].matchAll(/<th role="columnheader" scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    const wiersze = [...ramka[2].split('<tbody')[1].matchAll(/<tr role="row"[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1]);
    assert.ok(naglowki.length === 3 && wiersze.length > 0, `${p}: nagłówki ${naglowki.length}, wiersze ${wiersze.length}`);
    for (const w of wiersze) {
      assert.match(w, /^<th role="rowheader" scope="row"/, `${p}: wiersz bez nagłówka z nazwą systemu`);
      assert.deepEqual([...w.matchAll(/<td role="cell" data-pole="([^"]+)"/g)].map((m) => m[1]), naglowki.slice(1), `${p}: podpisy pól`);
    }
  }
  assert.ok(tabele > 0, 'brak opisu z tabelą systemów');
});
