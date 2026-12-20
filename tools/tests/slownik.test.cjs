'use strict';
/* Słownik pojęć /wiedza/slownik.html (#330, karta T-20261220-080).
   1. Dane src/lib/wiedza/slownik.mjs: zatwierdzona lista 30 haseł, unikalne kotwice, bez cyfr i bez nazw systemów (D-033).
   2. odnosnikHasla: wpis tylko opublikowany, inaczej adres zapasowy; brak zapasu = błąd buildu.
   3. schema.mjs: WebPage.mainEntity → DefinedTermSet, każde hasło DefinedTerm z kotwicą na stronie. */
const { importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '..', '..');

test('słownik: 30 haseł w 5 grupach, unikalne kotwice, bez cyfr i bez nazw systemów', async () => {
  const { GRUPY_SLOWNIKA, HASLA, SLOWNIK } = await importuj('src/lib/wiedza/slownik.mjs');
  const { ZAREZERWOWANE } = await importuj('src/lib/wiedza/kolekcja.mjs');
  assert.ok(ZAREZERWOWANE.includes(SLOWNIK), 'slug słownika zarezerwowany dla wpisów');
  assert.equal(GRUPY_SLOWNIKA.length, 5);
  assert.equal(HASLA.length, 30);
  const kotwice = [...GRUPY_SLOWNIKA.map((g) => g.id), ...HASLA.map((h) => h.id)];
  assert.equal(new Set(kotwice).size, kotwice.length, 'kotwice grup i haseł się nie powtarzają');
  const nazwy = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/nazwy-systemow.json'), 'utf8')).nazwy;
  for (const h of HASLA) {
    assert.match(h.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, h.id);
    assert.doesNotMatch(`${h.nazwa} ${h.opis}`, /\d/, `${h.id}: cyfra w treści`);
    const zdania = h.opis.split(/(?<=\.)\s+/).length;
    assert.ok(zdania >= 1 && zdania <= 3, `${h.id}: ${zdania} zdań`);
    for (const n of nazwy) assert.ok(!new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'u').test(`${h.nazwa} ${h.opis}`), `${h.id}: nazwa systemu „${n}”`);
    assert.match(h.href, /^\/(?:wiedza\/)?[a-z0-9-]+\.html$/, `${h.id}: adres`);
    if (h.zapas) assert.doesNotMatch(h.zapas, /^\/wiedza\//, `${h.id}: zapas to strona usługi, nie wpis`);
  }
});

test('słownik: odnośnik do wpisu tylko po publikacji, inaczej adres zapasowy', async () => {
  const { odnosnikHasla } = await importuj('src/lib/wiedza/slownik.mjs');
  const wpis = { id: 'x', href: '/wiedza/wpis.html', zapas: '/sprzedaz.html' };
  assert.equal(odnosnikHasla(wpis, new Set(['wpis'])), '/wiedza/wpis.html');
  assert.equal(odnosnikHasla(wpis, new Map()), '/sprzedaz.html');
  assert.equal(odnosnikHasla({ id: 'u', href: '/sprzedaz.html' }, new Set()), '/sprzedaz.html');
  assert.throws(() => odnosnikHasla({ id: 'b', href: '/wiedza/brak.html' }, new Set()), /nie ma adresu zapasowego/);
});

test('słownik: dane strukturalne WebPage → DefinedTermSet z hasłami DefinedTerm', async () => {
  const { grafStronyWiedzy } = await importuj('src/lib/wiedza/schema.mjs');
  const adres = 'https://revagy.pl/wiedza/slownik.html';
  const wejscie = {
    adres, typ: 'WebPage', okruszek: 'Słownik pojęć', posrednie: [{ nazwa: 'Wiedza', href: '/wiedza.html' }],
    tytul: 'Słownik | REVAGY', opis: 'Opis.', aktualizacja: '2026-12-20',
    slownik: { nazwa: 'Słownik pojęć REVAGY', hasla: [{ id: 'crm', nazwa: 'CRM', opis: 'System sprzedaży.' }] },
  };
  const g = grafStronyWiedzy(wejscie);
  const strona = g['@graph'].find((n) => n['@type'] === 'WebPage');
  const zbior = g['@graph'].find((n) => n['@type'] === 'DefinedTermSet');
  assert.equal(strona.mainEntity['@id'], `${adres}#slownik`);
  assert.equal(zbior['@id'], `${adres}#slownik`);
  assert.deepEqual(zbior.hasDefinedTerm, [{
    '@type': 'DefinedTerm', name: 'CRM', description: 'System sprzedaży.', url: `${adres}#crm`,
    inDefinedTermSet: { '@id': `${adres}#slownik` },
  }]);
  assert.throws(() => grafStronyWiedzy({ ...wejscie, typ: 'CollectionPage' }), /DefinedTermSet tylko/);
});
