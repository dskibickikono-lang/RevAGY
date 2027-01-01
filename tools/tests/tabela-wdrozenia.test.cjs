'use strict';
/* Opis wdrożenia (#684): tabela połączonych systemów na telefonie jest przewijana w bok, więc tuż przed nią stoi
   wskazówka. Opis bez tabeli jej nie ma, a lustro Markdown pomija ją (data-llms-ignore).
   Test na zbudowanym dist/; bez builda pomijany. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO, pominBezBuildu } = require('./pomoc.cjs');

const KATALOG = path.join(REPO, 'dist', 'wdrozenia');
const skip = pominBezBuildu(!fs.existsSync(KATALOG), 'brak zbudowanego dist/ (npm run build)');
const WSKAZOWKA = /<p class="doc-table-hint"[^>]*>Przewiń tabelę w bok, aby zobaczyć wszystkie kolumny\.<\/p>\s*<div class="doc-table\b/;

test('opis wdrożenia (#684): wskazówka o przewijaniu dokładnie tam, gdzie jest tabela systemów', { skip }, () => {
  const strony = fs.readdirSync(KATALOG).filter((p) => p.endsWith('.html'));
  let zTabela = 0;
  for (const p of strony) {
    const html = fs.readFileSync(path.join(KATALOG, p), 'utf8');
    if (html.includes('aria-label="Tabela: połączone systemy"')) {
      zTabela += 1;
      assert.match(html, WSKAZOWKA, `${p}: brak wskazówki bezpośrednio przed tabelą`);
    } else {
      assert.ok(!html.includes('doc-table-hint'), `${p}: wskazówka bez tabeli`);
    }
    const lustro = path.join(KATALOG, `${p}.md`);
    if (fs.existsSync(lustro)) assert.ok(!fs.readFileSync(lustro, 'utf8').includes('Przewiń tabelę w bok'), `${p}.md: wskazówka w lustrze Markdown`);
  }
  assert.ok(zTabela > 0 && zTabela < strony.length, `opisy z tabelą: ${zTabela} z ${strony.length}`);
});
