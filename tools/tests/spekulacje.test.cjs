'use strict';
/* public/speculationrules.json (#344): przeglądarka pobiera z wyprzedzeniem tylko podstrony HTML bez parametrów.
   Wzorce sprawdza ten sam mechanizm co w przeglądarce (URLPattern). Zły wzorzec nie daje błędu, tylko po cichu
   wyłącza regułę, np. „/*\?*” pasuje też do adresów bez parametrów. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO } = require('./pomoc.cjs');

const reguly = JSON.parse(fs.readFileSync(path.join(REPO, 'public/speculationrules.json'), 'utf8'));
const BAZA = 'https://revagy.pl/dla-firm.html';

/** Warunek „where” reguły dokumentowej dla adresu odnośnika. */
function pasuje(w, adres) {
  if (w.and) return w.and.every((x) => pasuje(x, adres));
  if (w.or) return w.or.some((x) => pasuje(x, adres));
  if (w.not) return !pasuje(w.not, adres);
  return new globalThis.URLPattern(w.href_matches, BAZA).test(adres);
}

test('speculationrules.json: samo pobranie po najechaniu, bez uruchamiania strony (analityka i zgody)', () => {
  assert.deepEqual(Object.keys(reguly), ['prefetch'], 'bez prerender');
  assert.deepEqual(reguly.prefetch.map((r) => [r.source, r.eagerness]), [['document', 'moderate']]);
});

test('speculationrules.json: podstrony tak; parametry, API, pliki i obce adresy nie', () => {
  const { where } = reguly.prefetch[0];
  const wynik = (adres) => pasuje(where, new URL(adres, BAZA).href);
  for (const a of ['/', '/#kontakt', '/en/', '/en/contact.html', '/finanse.html', '/finanse.html#pytania', '/wiedza/ai-a-rodo.html']) assert.equal(wynik(a), true, a);
  for (const a of ['/?utm_source=x', '/kontakt.html?pakiet=start#kontakt', '/api/kontakt', '/llms.txt', '/index.html.md', '/wiedza/rss.xml',
    'https://example.com/a.html', 'https://stats.revagy.pl/index.html', 'mailto:kontakt@revagy.pl']) assert.equal(wynik(a), false, a);
});
