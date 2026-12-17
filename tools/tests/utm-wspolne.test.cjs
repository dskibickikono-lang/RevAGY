'use strict';
// #115: lista pól pierwszego wejścia (UTM, referrer, landing_path) i ich czyszczenie są w dwóch skryptach strony:
// kontakt.js (formularz) i wejscie.js (zapis na podstronach). Oba muszą zapisywać i czytać to samo, inaczej formularz
// zgubi źródło wejścia. Wspólny moduł wymagałby trzeciego skryptu przed kontakt.js na każdej stronie, więc pilnuje tego test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const js = (plik) => fs.readFileSync(path.join(__dirname, '../../public/assets/js', plik), 'utf8');
const definicja = (zrodlo, nazwa) => {
  const m = zrodlo.match(new RegExp(`const ${nazwa} = ([^;]+);`));
  assert.ok(m, `brak definicji ${nazwa}`);
  return m[1].replace(/\s+/g, ' ').trim();
};

test('kontakt.js i wejscie.js: te same pola, to samo czyszczenie i ten sam klucz pierwszego wejścia (#115)', () => {
  const kontakt = js('kontakt.js');
  const wejscie = js('wejscie.js');
  for (const nazwa of ['touchNames', 'singleLine', 'cleanTouch']) {
    assert.equal(definicja(wejscie, nazwa), definicja(kontakt, nazwa), `${nazwa} różni się między skryptami`);
  }
  assert.match(kontakt, /sessionStorage\.(getItem|setItem)\('fg_first_touch'/);
  assert.match(wejscie, /const KEY = 'fg_first_touch';/);
});
