'use strict';
/* Lista wdrożeń na /wdrozenia.html (#668): nagłówek z filtrem działów i karty nie mają animacji wejścia (klasa `reveal`),
   bo start z opacity: 0 pokazywał pustą listę, a fokus z klawiatury trafiał w niewidoczny odnośnik działu.
   Test na zbudowanym dist/; bez builda pomijany. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO, pominBezBuildu } = require('./pomoc.cjs');

const PLIK = path.join(REPO, 'dist', 'wdrozenia.html');
const skip = pominBezBuildu(!fs.existsSync(PLIK), 'brak zbudowanego dist/ (npm run build)');

test('lista wdrożeń (#668): sekcja #lista bez animacji wejścia', { skip }, () => {
  const html = fs.readFileSync(PLIK, 'utf8');
  const sekcja = html.match(/<section[^>]*\bid="lista"[\s\S]*?<\/section>/);
  assert.ok(sekcja, 'brak sekcji #lista na /wdrozenia.html');
  assert.match(sekcja[0], /<article[^>]*class="[^"]*\bdowod\b/, 'brak kart wdrożeń w #lista');
  const ukryte = sekcja[0].match(/<[a-z0-9]+[^>]*class="[^"]*\breveal\b[^"]*"[^>]*>/g) || [];
  assert.deepEqual(ukryte, [], 'elementy #lista z klasą reveal startują jako niewidoczne');
});
