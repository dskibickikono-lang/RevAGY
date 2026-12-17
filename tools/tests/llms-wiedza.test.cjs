'use strict';
/* T-20261204-007: blog /wiedza/ w llms.txt, llms-full.txt i lustrach Markdown (integrations/llms-txt.mjs).
   Sekcja „Wiedza” z listingiem i wpisami, wiersz kanału RSS, lustra stron z podkatalogu, brak zmian bez bloga. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { tmp, zapisz, REPO } = require('./pomoc.cjs');

const imp = (rel) => import(pathToFileURL(path.join(REPO, rel)).href);
const llms = () => imp('integrations/llms-txt.mjs');

const S = (plik, tytul, reszta = {}) => ({ adres: `https://revagy.pl/${plik === 'index.html' ? '' : plik}`, plik, tytul, opis: `Opis ${tytul}`, opcjonalna: false, wiedza: plik === 'wiedza.html' || plik.startsWith('wiedza/'), ...reszta });

test('jestWiedza: listing i strony z /wiedza/, nic więcej', async () => {
  const { jestWiedza } = await llms();
  assert.equal(jestWiedza('wiedza.html'), true);
  assert.equal(jestWiedza('wiedza/finanse.html'), true);
  assert.equal(jestWiedza('finanse.html'), false);
  assert.equal(jestWiedza('wiedzaxyz.html'), false);
  assert.equal(jestWiedza('index.html'), false);
});

test('zbudujLlmsTxt: sekcja „Wiedza” po „Strony”, strony bloga poza „Strony”, wiersz RSS tylko z opcją rss', async () => {
  const { zbudujLlmsTxt } = await llms();
  const strony = [S('index.html', 'Główna'), S('finanse.html', 'Finanse'), S('wiedza.html', 'Wiedza'), S('wiedza/obieg-faktur.html', 'Obieg faktur'),
    S('polityka-prywatnosci.html', 'Polityka', { opcjonalna: true })];
  const t = zbudujLlmsTxt(strony, undefined, [], { rss: true });
  const sekcja = (nazwa) => (t.split(`## ${nazwa}\n\n`)[1] || '').split('\n\n')[0];
  assert.equal(sekcja('Strony'), '- [Główna](https://revagy.pl/): Opis Główna\n- [Finanse](https://revagy.pl/finanse.html): Opis Finanse');
  assert.equal(sekcja('Wiedza'), '- [Wiedza](https://revagy.pl/wiedza.html): Opis Wiedza\n'
    + '- [Obieg faktur](https://revagy.pl/wiedza/obieg-faktur.html): Opis Obieg faktur\n'
    + '- [Kanał RSS z najnowszymi artykułami](https://revagy.pl/wiedza/rss.xml)');
  assert.ok(t.indexOf('## Strony') < t.indexOf('## Wiedza') && t.indexOf('## Wiedza') < t.indexOf('## Lustra Markdown'));
  assert.match(t, /- \[Obieg faktur\]\(https:\/\/revagy\.pl\/wiedza\/obieg-faktur\.html\.md\)/, 'lustro wpisu w sekcji luster');
  assert.ok(!zbudujLlmsTxt(strony).includes('rss.xml'), 'bez opcji rss nie ma wiersza kanału');
});

test('zbudujLlmsTxt: bez stron bloga plik jest taki jak przed blogiem (brak sekcji „Wiedza”)', async () => {
  const { zbudujLlmsTxt } = await llms();
  const strony = [S('index.html', 'Główna'), S('polityka-prywatnosci.html', 'Polityka', { opcjonalna: true })];
  const t = zbudujLlmsTxt(strony, undefined, [], { rss: true });
  assert.ok(!t.includes('## Wiedza'));
  assert.ok(!t.includes('rss.xml'));
  assert.equal(t, zbudujLlmsTxt(strony.map((s) => { const r = { ...s }; delete r.wiedza; return r; })), 'pole wiedza nie zmienia wyniku bez bloga');
});

const html = ({ adres, tytul, noindex = false, tresc }) => `<!doctype html><html lang="pl"><head><title>${tytul}</title>`
  + `<meta name="description" content="Opis ${tytul}">${noindex ? '<meta name="robots" content="noindex">' : ''}`
  + `<link rel="canonical" href="${adres}"></head><body><nav><a href="/">Menu</a></nav><main id="start">${tresc}</main><footer>Stopka</footer></body></html>`;

test('integracja llms-txt: lustra stron z /wiedza/ w podkatalogu, sekcja „Wiedza” i RSS, noindex pominięty', async () => {
  const m = await llms();
  const dir = tmp('revagy-llms-wiedza-');
  const strony = [
    ['index.html', 'https://revagy.pl/', 'Główna', '<h1>Główna</h1><p>Tekst.</p>'],
    ['wiedza.html', 'https://revagy.pl/wiedza.html', 'Wiedza | REVAGY', '<h1>Wiedza</h1><p>Lista.</p>'],
    ['wiedza/obieg-faktur.html', 'https://revagy.pl/wiedza/obieg-faktur.html', 'Obieg faktur | REVAGY', '<h1>Obieg faktur</h1><p>Treść <a href="/wiedza/finanse.html">huba</a>.</p>'],
  ];
  for (const [plik, adres, tytul, tresc] of strony) zapisz(dir, plik, html({ adres, tytul, tresc }));
  zapisz(dir, 'wiedza/finanse.html', html({ adres: 'https://revagy.pl/wiedza/finanse.html', tytul: 'Hub', noindex: true, tresc: '<h1>Hub</h1>' }));
  zapisz(dir, 'wiedza/rss.xml', '<rss/>');
  zapisz(dir, 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset>\n${strony.map(([, a]) => `<url><loc>${a}</loc><lastmod>2026-12-05</lastmod></url>`).join('\n')}\n</urlset>\n`);
  await m.default().hooks['astro:build:done']({ dir: pathToFileURL(`${dir}/`), logger: { info() {} } });
  const lustro = fs.readFileSync(path.join(dir, 'wiedza/obieg-faktur.html.md'), 'utf8');
  assert.match(lustro, /^# Obieg faktur \| REVAGY\n/);
  assert.match(lustro, /- Lustro Markdown: https:\/\/revagy\.pl\/wiedza\/obieg-faktur\.html\.md/);
  assert.match(lustro, /\[huba\]\(https:\/\/revagy\.pl\/wiedza\/finanse\.html\)/, 'odnośnik od / zamieniony na pełny adres');
  assert.ok(!lustro.includes('Menu') && !lustro.includes('Stopka'), 'tylko treść <main>');
  assert.equal(fs.existsSync(path.join(dir, 'wiedza/finanse.html.md')), false, 'hub z noindex bez lustra');
  const txt = fs.readFileSync(path.join(dir, 'llms.txt'), 'utf8');
  assert.match(txt, /## Wiedza\n\n- \[Wiedza \| REVAGY\]\(https:\/\/revagy\.pl\/wiedza\.html\)/);
  assert.match(txt, /- \[Kanał RSS z najnowszymi artykułami\]\(https:\/\/revagy\.pl\/wiedza\/rss\.xml\)/);
  const full = fs.readFileSync(path.join(dir, 'llms-full.txt'), 'utf8');
  assert.match(full, /## Obieg faktur \| REVAGY\n\nAdres: https:\/\/revagy\.pl\/wiedza\/obieg-faktur\.html\nAktualizacja: 2026-12-05/);
});
