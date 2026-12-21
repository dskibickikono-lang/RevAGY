'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { wyodrebnij } = require('../synchronizuj-profil.cjs');
const profil = require('../../src/data/profil.json');
const znacznik = String.fromCharCode(96).repeat(3);
const blok = dane => [znacznik + 'revagy-public-v1', JSON.stringify(dane), znacznik].join('\r\n');

test('eksport pobiera tylko zatwierdzony blok i ignoruje otaczające notatki', () => {
  const dokument = ['Prywatne dane', blok(profil), 'Prywatne źródła'].join('\r\n');
  assert.deepEqual(JSON.parse(wyodrebnij(dokument)), profil);
});

test('eksport odrzuca wieloznaczne źródła, prywatne pola, adresy i niezatwierdzone liczby', () => {
  assert.throws(() => wyodrebnij('brak bloku'));
  assert.throws(() => wyodrebnij(blok(profil) + '\n' + blok(profil)));
  assert.throws(() => wyodrebnij(blok({ ...profil, wyniki: { ...profil.wyniki, klient: 'dane' } })));
  assert.throws(() => wyodrebnij(blok({ ...profil, kompetencje: ['a@example.org'] })));
  assert.throws(() => wyodrebnij(blok({ ...profil, historia: '987654 wdrożeń' })));
});
