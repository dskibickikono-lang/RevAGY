'use strict';
/* T-048: dynamiczna mapa witryny (integrations/sitemap.mjs), lustra Markdown (integrations/llms-txt.mjs)
   i kontrola treści plików maszynowych (tools/lib/tresc-maszynowe.cjs). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmp, zapisz, TOOLS, importuj } = require('./pomoc.cjs');
const { sprawdzMarkdownTresc, sprawdzJsonTresc, segmentyMarkdown } = require('../lib/tresc-maszynowe.cjs');
const { wszystkieNazwy } = require('../lib/tresc.cjs');

const imp = importuj;
const LISTA = JSON.parse(fs.readFileSync(path.join(TOOLS, 'nazwy-systemow.json'), 'utf8'));
const NAZWY = wszystkieNazwy(LISTA);
const FRAZY = JSON.parse(fs.readFileSync(path.join(TOOLS, 'zakazane-frazy.json'), 'utf8')).frazy;
const REJESTR = JSON.parse(fs.readFileSync(path.join(TOOLS, 'rejestr-twierdzen.json'), 'utf8'));

const strona = ({ canonical, data, robots = '', typ = 'WebPage' }) => `<!doctype html><html><head><title>T</title>${robots}`
  + (canonical ? `<link rel="canonical" href="${canonical}">` : '')
  + (data ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [{ '@type': typ, url: canonical, dateModified: data }] })}</script>` : '')
  + '</head><body><main><h1>T</h1></main></body></html>';

// ---------- sitemap ----------
test('sitemap: adres kanoniczny i dateModified ze stron, noindex pominięte, kolejność: główna, podstrony.json, reszta', async () => {
  const { sitemapZKatalogu } = await imp('integrations/sitemap.mjs');
  const dir = tmp('revagy-sitemap-');
  zapisz(dir, 'index.html', strona({ canonical: 'https://revagy.pl/', data: '2026-11-30' }));
  zapisz(dir, 'b.html', strona({ canonical: 'https://revagy.pl/b.html', data: '2026-11-21' }));
  zapisz(dir, 'a.html', strona({ canonical: 'https://revagy.pl/a.html', data: '2026-11-22', typ: 'ContactPage' }));
  zapisz(dir, 'z.html', strona({ canonical: 'https://revagy.pl/z.html', data: '2026-11-01', typ: 'Article' }));
  zapisz(dir, '404.html', strona({ robots: '<meta name="robots" content="noindex">' }));
  const xml = sitemapZKatalogu(dir, ['z.html', 'b.html']);
  assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map((m) => `${m[1]} ${m[2]}`), [
    'https://revagy.pl/ 2026-11-30', 'https://revagy.pl/z.html 2026-11-01', 'https://revagy.pl/b.html 2026-11-21', 'https://revagy.pl/a.html 2026-11-22',
  ]);
  assert.equal(sitemapZKatalogu(dir, ['z.html', 'b.html']), xml, 'deterministycznie');
});

test('sitemap: brak adresu kanonicznego, brak daty, zła data albo obcy adres zatrzymują build', async () => {
  const { sitemapZKatalogu } = await imp('integrations/sitemap.mjs');
  const przypadek = (html) => { const d = tmp('revagy-sitemap-'); zapisz(d, 'index.html', html); return () => sitemapZKatalogu(d, []); };
  assert.throws(przypadek(strona({ data: '2026-11-30' })), /adresu kanonicznego/);
  assert.throws(przypadek(strona({ canonical: 'https://revagy.pl/' })), /jednej daty dateModified/);
  assert.throws(przypadek(strona({ canonical: 'https://revagy.pl/', data: '2026-02-31' })), /istniejącą w kalendarzu/);
  assert.throws(przypadek(strona({ canonical: 'https://example.com/', data: '2026-11-30' })), /spoza/);
});

// ---------- lustra Markdown ----------
test('zbudujLustro: nagłówek z adresem, adresem lustra, encją i datą, potem treść; adres lustra strony głównej to index.html.md', async () => {
  const { zbudujLustro, adresLustra } = await imp('integrations/llms-txt.mjs');
  assert.equal(adresLustra('https://revagy.pl/'), 'https://revagy.pl/index.html.md');
  assert.equal(adresLustra('https://revagy.pl/kontakt.html'), 'https://revagy.pl/kontakt.html.md');
  const md = zbudujLustro({ adres: 'https://revagy.pl/kontakt.html', tytul: 'Kontakt — REVAGY', opis: 'Opis', tekst: '## Nagłówek\n\nTreść', aktualizacja: '2026-11-21' });
  assert.equal(md, '# Kontakt — REVAGY\n\n> Opis\n\n- Adres: https://revagy.pl/kontakt.html\n- Lustro Markdown: https://revagy.pl/kontakt.html.md\n'
    + '- Identyfikator encji: https://revagy.pl/#organizacja\n- Aktualizacja: 2026-11-21\n- Pełna treść witryny: https://revagy.pl/llms-full.txt\n\n---\n\n## Nagłówek\n\nTreść\n');
});

test('zbudujLlmsTxt: sekcje luster Markdown i plików dla agentów', async () => {
  const { zbudujLlmsTxt } = await imp('integrations/llms-txt.mjs');
  const { MARKA } = await imp('src/config/marka.mjs');
  const t = zbudujLlmsTxt([{ adres: 'https://revagy.pl/', tytul: 'Główna', opis: 'O', opcjonalna: false }], MARKA, [{ tytul: 'Fakty', sciezka: 'api-static/facts.json' }]);
  // #359: zdanie o negocjacji Accept: text/markdown przed listą luster
  assert.match(t, /^## Lustra Markdown\n\nKażdą stronę z listy można też pobrać jako Markdown pod jej zwykłym adresem z nagłówkiem `Accept: text\/markdown`\. Pliki llms i lustra mają CORS \(GET, HEAD\)\.\n\n- \[Główna\]\(https:\/\/revagy\.pl\/index\.html\.md\)$/m);
  assert.match(t, /^## Dla agentów i narzędzi\n\n- \[Fakty\]\(https:\/\/revagy\.pl\/api-static\/facts\.json\)$/m);
});

// ---------- kontrola treści plików maszynowych ----------
const md = (tresc) => `# T\n\n- Adres: https://revagy.pl/x.html\n- Aktualizacja: 2026-11-30\n\n---\n\n${tresc}\n`;
const mdTresc = (tresc, tryb = 'podstrona', plik = 'integracja-systemow.html') => sprawdzMarkdownTresc({ tekst: md(tresc), tryb, plikStrony: plik, nazwy: NAZWY, frazy: FRAZY, rejestr: REJESTR });

test('tresc-maszynowe (Markdown): poprawny tekst; nagłówek lustra i adresy odnośników poza kontrolą liczb', () => {
  assert.deepEqual(mdTresc('Audyt kosztuje 1 990 zł. [Zobacz](https://revagy.pl/a-2.html)\n\n| Droga | Czas |\n| --- | --- |\n| API | 14 dni roboczych |'), []);
  assert.deepEqual(segmentyMarkdown('**Wdrożenie:**\n\n- Do 3 integracji'), ['Wdrożenie:', 'Do 3 integracji']);
});

test('tresc-maszynowe (Markdown): nazwa systemu z odmianą, liczba bez wpisu, zakazana fraza i {{…}} są błędami', () => {
  const b = mdTresc('Dane z Symfonii w 48 godzin. Wkrótce {{x}}.');
  assert.ok(b.some((x) => /„Symfonii”/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /liczba „48”/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /zakazana fraza „Wkrótce”/i.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /niewypełnione miejsce \{\{x\}\}/.test(x)), b.join('\n'));
});

test('tresc-maszynowe (Markdown): dwukropek przed liczbą (etykieta kalkulatora) nie zrywa frazy rejestru; polityka bez D-033', () => {
  assert.deepEqual(mdTresc('Osoby wykonujące powtarzalne zadania: 8', 'glowna', 'index.html'), []);
  assert.deepEqual(mdTresc('- Attio — CRM, 3 lata', 'dokument-prawny', 'polityka-prywatnosci.html'), []);
});

test('tresc-maszynowe (JSON): nazwy, liczby i zaślepki w wartościach; pola techniczne poza kontrolą liczb', () => {
  const ok = { nip: '7441749535', telefon: '+48 504 037 538', url: 'https://revagy.pl/a-1.html', zmodyfikowano: '2026-11-30', rejestr: ['df-segment-od-50-do-250'], type: ['string', 'null'], tekst: 'Audyt kosztuje 1 990 zł.' };
  assert.deepEqual(sprawdzJsonTresc({ dane: ok, nazwy: NAZWY, frazy: FRAZY, rejestr: REJESTR }), []);
  const b = sprawdzJsonTresc({ dane: { uslugi: [{ opis: 'Łączymy HubSpot w 48 godzin.' }], uwaga: 'TODO' }, nazwy: NAZWY, frazy: FRAZY, rejestr: REJESTR });
  assert.ok(b.some((x) => /uslugi\[0\]\.opis: nazwa własna systemu „HubSpot”/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /liczba „48”/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /uwaga: niewypełnione miejsce „TODO”/.test(x)), b.join('\n'));
});

test('tresc-maszynowe (D-079): nazwa z białej listy strony przechodzi tylko jako pozycja listy w lustrze tej strony', () => {
  const dopuszczone = [{ nazwa: 'Comarch ERP', strony: ['finanse.html'] }, { nazwa: 'HubSpot', strony: ['sprzedaz.html'] }];
  const md = (tekst, plik) => sprawdzMarkdownTresc({ tekst, tryb: 'podstrona', plikStrony: plik, nazwy: NAZWY, frazy: FRAZY, rejestr: REJESTR, dopuszczone });
  assert.deepEqual(md('### Przykładowe systemy, z którymi integrujemy\n\n- HubSpot', 'sprzedaz.html'), []);
  assert.ok(md('- HubSpot', 'finanse.html').some((x) => /HubSpot/.test(x)), 'nazwa spoza białej listy tej strony');
  assert.ok(md('Łączymy HubSpot z systemem ERP.', 'sprzedaz.html').some((x) => /HubSpot/.test(x)), 'nazwa w zdaniu');
  const dop365 = [{ nazwa: 'Microsoft 365', strony: ['integracja-systemow.html'] }];
  const md365 = (tekst, plik) => sprawdzMarkdownTresc({ tekst, tryb: 'podstrona', plikStrony: plik, nazwy: NAZWY, frazy: FRAZY, rejestr: REJESTR, dopuszczone: dop365 });
  assert.deepEqual(md365('- Microsoft 365', 'integracja-systemow.html'), [], 'liczba w nazwie z listy nie jest twierdzeniem');
  assert.ok(md365('Działa 365 dni w roku.', 'integracja-systemow.html').some((x) => /liczba „365”/.test(x)), 'liczba w zdaniu nadal wymaga rejestru');
});

test('tresc-maszynowe (JSON, D-079): pole „systemy” przyjmuje tylko nazwy z białej listy i nie podlega kontroli liczb', () => {
  const dopuszczone = [{ nazwa: 'HubSpot', strony: ['sprzedaz.html'] }, { nazwa: 'Microsoft 365', strony: ['integracja-systemow.html'] }];
  const j = (dane) => sprawdzJsonTresc({ dane, nazwy: NAZWY, frazy: FRAZY, rejestr: REJESTR, dopuszczone });
  assert.deepEqual(j({ uslugi: [{ systemy: ['HubSpot', 'Microsoft 365'] }] }), []);
  assert.ok(j({ uslugi: [{ systemy: ['Optima'] }] }).some((x) => /nie jest nazwą z białej listy/.test(x)));
  assert.ok(j({ uslugi: [{ opis: 'HubSpot' }] }).some((x) => /nazwa własna systemu „HubSpot”/.test(x)), 'poza polem „systemy” nadal błąd');
});
