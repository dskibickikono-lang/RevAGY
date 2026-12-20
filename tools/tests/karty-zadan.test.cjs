'use strict';
/* Karty zadań kono-state/tasks/ (#338): każda karta ma pole `id:` w nagłówku, identyfikatory są unikalne,
   a nazwa pliku zaczyna się od identyfikatora (odnośniki z PR, commitów i pamięci prowadzą do jednej karty). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO } = require('./pomoc.cjs');

const KATALOG = path.join(REPO, 'kono-state', 'tasks');

/** Pole `id:` z nagłówka karty (blok --- … --- na początku pliku) albo null. */
function idKarty(tekst) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(tekst);
  if (!m) return null;
  const id = /^id:\s*(\S+)\s*$/m.exec(m[1]);
  return id ? id[1] : null;
}

const karty = fs.existsSync(KATALOG)
  ? fs.readdirSync(KATALOG).filter((f) => /^T-.*\.md$/.test(f)).sort()
  : [];

test('karty zadań: odczyt id z nagłówka', () => {
  assert.equal(idKarty('---\nid: T-20261220-060\ntitle: x\n---\n# T'), 'T-20261220-060');
  assert.equal(idKarty('# bez nagłówka\nid: T-1'), null);
  assert.equal(idKarty('---\ntitle: x\n---\nid: T-1'), null);
});

test('karty zadań: każda karta ma id, id jest unikalne, nazwa pliku zaczyna się od id (#338)', { skip: !karty.length && 'brak kono-state/tasks/' }, () => {
  const widziane = new Map();
  const bledy = [];
  for (const plik of karty) {
    const id = idKarty(fs.readFileSync(path.join(KATALOG, plik), 'utf8'));
    if (!id) { bledy.push(`${plik}: brak pola id: w nagłówku`); continue; }
    if (!plik.startsWith(`${id}-`) && plik !== `${id}.md`) bledy.push(`${plik}: nazwa pliku nie zaczyna się od id ${id}`);
    if (widziane.has(id)) bledy.push(`${plik}: id ${id} ma już karta ${widziane.get(id)} (nowy numer według kono-state/tasks/README.md)`);
    else widziane.set(id, plik);
  }
  assert.deepEqual(bledy, []);
});
