'use strict';
// Przypadki z alertów CodeQL (#351, #352, karta T-20261219-351): ucieczki Markdown, usuwanie znaczników do stabilnego
// wyniku, komentarze i końce <script> w walidatorze, wielkość liter własnych zmiennych CSS.
const test = require('node:test');
const assert = require('node:assert/strict');
const { importuj, escRe } = require('./pomoc.cjs');
const { adresyWzgledne } = require('../validate-dist.cjs');
const { parseCss } = require('../lib/css.cjs');

test('llms-txt: „\\” w komórce tabeli i w tekście odnośnika ma ucieczkę przed „|” i nawiasami (nr 4, nr 5)', async () => {
  const { tekstZHtml } = await importuj('integrations/llms-txt.mjs');
  const md = tekstZHtml('<main><table><thead><tr><th>A\\</th><th>B</th></tr></thead><tbody><tr><td>x|y</td><td>z</td></tr></tbody></table>'
    + '<p><a href="/finanse.html">tekst \\[x]</a></p></main>', 'https://revagy.pl/');
  assert.match(md, /\| A\\\\ \| B \|/);
  assert.match(md, /x\\\|y/);
  assert.match(md, /\[tekst \\\\\\\[x\\\]\]\(https:\/\/revagy\.pl\/finanse\.html\)/);
});

test('tresc.mjs: nazwa tabeli z nagłówka bez znaczników także przy zagnieżdżeniu (nr 16, test regresji)', async () => {
  const { przetworzTresc } = await importuj('src/components/wiedza/tresc.mjs');
  const html = przetworzTresc('<h2>Koszty <scr<x>ipt>x</h2><table><tbody><tr><td>1</td></tr></tbody></table>');
  const podpis = /<caption class="sr" id="tabela-1">([^]*?)<\/caption>/.exec(html);
  assert.ok(podpis, html);
  assert.doesNotMatch(podpis[1], /</);
});

test('validate-dist: komentarz „--!>” i „</script >” nie ukrywają ani nie zmyślają adresów względnych (nr 14, nr 18)', () => {
  assert.deepEqual(adresyWzgledne('<!-- <a href="a.html"> --!><a href="b.html">'), [{ attr: 'href', val: 'b.html' }]);
  assert.deepEqual(adresyWzgledne('<SCRIPT>var s = \'<img src="x.png">\';</script ><a href="c.html">'), [{ attr: 'href', val: 'c.html' }]);
  assert.deepEqual(adresyWzgledne('<script>var s = \'<img src="y.png">\';</script\t\n bar><a href="d.html">'), [{ attr: 'href', val: 'd.html' }]);
});

test('css.cjs: nazwa własnej zmiennej zachowuje wielkość liter, zwykła własność małymi literami (nr 1)', () => {
  const { deklaracje } = parseCss(':root { --Duza: 1px; COLOR: red; }');
  assert.deepEqual(deklaracje.map((d) => d.prop), ['--Duza', 'color']);
});

test('pomoc: escRe ucieka „\\” i znaki wyrażeń (nr 7–nr 10)', () => {
  const s = 'a.b\\c[d](e)/f';
  assert.ok(new RegExp(`^${escRe(s)}$`).test(s));
  assert.ok(!new RegExp(escRe('a.b')).test('axb'));
});
