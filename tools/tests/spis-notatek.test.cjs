'use strict';
/* Spis kono-state/notes/README.md zawiera każdą notatkę i katalog, a każda pozycja spisu istnieje (#377). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const KATALOG = path.join(__dirname, '..', '..', 'kono-state', 'notes');

test('spis notatek zgodny z zawartością kono-state/notes', () => {
  const pozycje = fs.readdirSync(KATALOG, { withFileTypes: true })
    .filter((e) => e.name !== 'README.md' && !e.name.startsWith('.'))
    .map((e) => (e.isDirectory() ? `${e.name}/` : e.name));
  // Pierwsza kolumna tabel: `nazwa` albo kilka nazw po przecinku.
  const spis = fs.readFileSync(path.join(KATALOG, 'README.md'), 'utf8').split('\n')
    .filter((w) => w.startsWith('| `'))
    .flatMap((w) => [...w.split('|')[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]));
  assert.deepEqual([...spis].sort(), pozycje.sort());
});
