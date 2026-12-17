'use strict';
// #117: ścieżki plików wymienione w README.md muszą istnieć, żeby opis repozytorium nie rozjeżdżał się z kodem.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const ROOT = path.join(__dirname, '../..');

test('README.md: każda ścieżka w `…` (src/, public/, tools/, deploy/, integrations/, docs/, kono-state/, .github/) istnieje', () => {
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const sciezki = [...new Set([...readme.matchAll(/`([^`\s]+)`/g)].map((m) => m[1])
    .filter((p) => /^(src|public|tools|deploy|integrations|docs|kono-state|\.github)\//.test(p) && !/[<*]/.test(p)))];
  assert.ok(sciezki.length > 30, `za mało ścieżek w README (${sciezki.length})`);
  const brak = sciezki.filter((p) => !fs.existsSync(path.join(ROOT, p)));
  assert.deepEqual(brak, [], `README.md wymienia nieistniejące ścieżki: ${brak.join(', ')}`);
});
