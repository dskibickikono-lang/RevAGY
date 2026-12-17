'use strict';
// #86: polityka prywatności obiecuje, że Microsoft Clarity maskuje wpisywane treści. Formularz kontaktowy ma
// data-clarity-mask="true", więc maskowanie nie zależy wyłącznie od ustawień projektu w panelu Clarity.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const src = (rel) => fs.readFileSync(path.join(__dirname, '../../src', rel), 'utf8');

test('formularz kontaktowy jest maskowany dla Clarity w kodzie strony', () => {
  assert.match(src('components/FormularzKontaktowy.astro'), /<form id="kontakt-form"[^>]* data-clarity-mask="true"/);
});

test('polityka prywatności nadal opisuje maskowanie w Clarity', () => {
  assert.match(src('pages/polityka-prywatnosci.astro'), /maskowaniem wpisywanych treści/);
});

test('dist: formularz na stronie głównej i na /kontakt ma data-clarity-mask', { skip: !fs.existsSync(path.join(__dirname, '../../dist/kontakt.html')) && 'brak dist/' }, () => {
  for (const plik of ['index.html', 'kontakt.html']) {
    const html = fs.readFileSync(path.join(__dirname, '../../dist', plik), 'utf8');
    if (!html.includes('id="kontakt-form"')) continue; // build bez klucza Turnstile nie ma formularza
    assert.match(html, /<form id="kontakt-form"[^>]* data-clarity-mask="true"/, plik);
  }
});
