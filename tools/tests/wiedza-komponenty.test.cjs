'use strict';
/* Komponenty treści bloga (T-20261204-010): src/components/wiedza/tresc.mjs.
   przetworzTresc — tabele z Markdown w przewijanym regionie z nazwą (#123), scope="col", listy .ticks;
   rozwinOferte — miejsca {{oferta.<pole>}} z src/data/oferta.mjs (#107), brak pola albo null = błąd. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..', '..');
const imp = () => import(pathToFileURL(path.join(ROOT, 'src', 'components', 'wiedza', 'tresc.mjs')).href);

const TABELA = '<table>\n<thead>\n<tr>\n<th>Krok</th>\n<th style="text-align:right">Dziś</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>a</td>\n<td>b</td>\n</tr>\n</tbody>\n</table>';

test('przetworzTresc: tabela w regionie z tabindex, role i podpisem z ostatniego nagłówka (#123)', async () => {
  const { przetworzTresc } = await imp();
  const html = przetworzTresc(`<h2 id="kroki">Co oddać <em>automatowi</em></h2>\n<p>x</p>\n${TABELA}`);
  assert.match(html, /<div class="doc-table" tabindex="0" role="region" aria-labelledby="tabela-1"><table><caption class="sr" id="tabela-1">Tabela: Co oddać automatowi<\/caption>/);
  assert.match(html, /<th scope="col">Krok<\/th>/);
  assert.match(html, /<th scope="col" style="text-align:right">Dziś<\/th>/);
  assert.equal((html.match(/<td>/g) || []).length, 2, 'komórki bez zmian');
});

test('przetworzTresc: kilka tabel — kolejne id, nazwa z bieżącego nagłówka, bez nagłówka „Tabela N”, własny podpis zostaje', async () => {
  const { przetworzTresc } = await imp();
  const html = przetworzTresc(`${TABELA}<h3>Koszty</h3>${TABELA}<table><caption>Własny podpis</caption><tr><td>1</td></tr></table>`);
  assert.match(html, /id="tabela-1">Tabela 1<\/caption>/);
  assert.match(html, /aria-labelledby="tabela-2"><table><caption class="sr" id="tabela-2">Tabela: Koszty<\/caption>/);
  assert.match(html, /aria-labelledby="tabela-3"><table><caption id="tabela-3">Własny podpis<\/caption>/);
  assert.equal((html.match(/role="region"/g) || []).length, 3);
});

test('przetworzTresc: listy punktowane .ticks, listy numerowane i reszta HTML bez zmian', async () => {
  const { przetworzTresc } = await imp();
  assert.equal(przetworzTresc('<ul>\n<li>a</li>\n</ul><ol>\n<li>b</li>\n</ol><blockquote><p>c</p></blockquote>'),
    '<ul class="ticks">\n<li>a</li>\n</ul><ol>\n<li>b</li>\n</ol><blockquote><p>c</p></blockquote>');
  assert.equal(przetworzTresc(''), '');
  assert.throws(() => przetworzTresc(null), /oczekiwano tekstu HTML/);
});

test('rozwinOferte: wartości z oferta.mjs (#107); brak pola, null i nieznane miejsce zatrzymują build', async () => {
  const { rozwinOferte } = await imp();
  const oferta = { cenaAudytu: '1 990 zł netto', cenaPilota: null };
  assert.equal(rozwinOferte('Audyt {{oferta.cenaAudytu}}, cena stała.', oferta), 'Audyt 1 990 zł netto, cena stała.');
  assert.equal(rozwinOferte('Audyt {{ oferta.cenaAudytu }}.', oferta), 'Audyt 1 990 zł netto.');
  assert.equal(rozwinOferte('Bez miejsc.', oferta), 'Bez miejsc.');
  assert.throws(() => rozwinOferte('{{oferta.brak}}', oferta), /pola „brak” nie ma w src\/data\/oferta\.mjs/);
  assert.throws(() => rozwinOferte('{{oferta.cenaPilota}}', oferta), /nie ma wartości \(null\)/);
  assert.throws(() => rozwinOferte('{{cena}}', oferta), /nierozpoznane miejsce/);
  // Domyślnie prawdziwa oferta: pola dodane w PR #139.
  assert.match(rozwinOferte('{{oferta.cenaAudytu}} / {{oferta.terminPierwszejAutomatyzacji}}'), /^1 990 zł netto \/ 14 dni roboczych/);
});
