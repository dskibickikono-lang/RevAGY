'use strict';
/* REVAGY International (D-103, karta T-20261221-200): rynki i wersje językowe.
   src/config/rynki.mjs (adresy, lang, hreflang, noindex wersji w budowie), tools/lib/wersje-jezykowe.cjs (kontrola
   dist/), tools/check-tlumaczenia.cjs (świeżość tłumaczeń) i xhtml:link w mapie witryny. Najważniejsze: bez
   zatwierdzonych tłumaczeń polskie strony nie dostają nic nowego. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmp, zapisz, importuj } = require('./pomoc.cjs');
const { opisStrony, sprawdzWersjeJezykowe } = require('../lib/wersje-jezykowe.cjs');
const { sprawdzTlumaczenia, zapisz: zapiszSkroty, skrot } = require('../check-tlumaczenia.cjs');

const rynki = () => importuj('src/config/rynki.mjs');

// Rejestr z wersjami i rynkami podmienionymi w teście (publiczny = rynek gotowy do indeksowania).
async function rejestr(strony, publiczne = ['en']) {
  const r = await rynki();
  const wpisy = r.wpisyRejestru({ strony });
  const zRynkiem = wpisy.map((s) => ({
    ...s,
    wersje: s.wersje.map((w) => ({ ...w, rynek: { ...w.rynek, publiczny: publiczne.includes(w.rynek.kod) } })),
  }));
  return { r, wpisy: zRynkiem };
}

test('rynki: polski bez prefiksu, obce w katalogach; adres, lang i x-default', async () => {
  const r = await rynki();
  assert.equal(r.rynekPliku('kontakt.html').kod, 'pl');
  assert.equal(r.rynekPliku('wiedza/finanse.html').kod, 'pl');
  assert.equal(r.rynekPliku('en/kontakt.html').lang, 'en');
  assert.equal(r.rynekPliku('de-at/kontakt.html').lang, 'de-AT');
  assert.equal(r.adresPliku('index.html'), 'https://revagy.pl/');
  assert.equal(r.adresPliku('en/index.html'), 'https://revagy.pl/en/');
  assert.equal(r.adresPliku('nl-nl/wdrozenia/x.html'), 'https://revagy.pl/nl-nl/wdrozenia/x.html');
  assert.deepEqual(r.RYNKI_OBCE.map((x) => x.prefiks), ['en', 'de-de', 'de-at', 'cs-cz', 'nl-nl']);
  assert.equal(r.KOD_X_DEFAULT, 'en');
  // Publikacja pilotażu EN (D-103, decyzja właściciela 23.12.2026): publiczny tylko rynek en; pozostałe ukryte.
  assert.deepEqual(r.RYNKI_OBCE.filter((x) => x.publiczny).map((x) => x.kod), ['en'], 'publiczny tylko en');
  // W rejestrze tylko wersje en: zatwierdzone mają pełny hreflang (pl, en, x-default = en) i bez noindex;
  // strona 404 zostaje w budowie (noindex, bez hreflang).
  const wersje = r.wpisyRejestru().flatMap((s) => s.wersje);
  assert.ok(wersje.length > 0);
  assert.ok(wersje.every((w) => w.rynek.kod === 'en'), 'tylko en');
  for (const w of wersje) {
    if (w.plik === 'en/404.html') {
      assert.equal(w.status, 'w-budowie', '404 w budowie');
      assert.deepEqual(r.alternatywy(w.plik), [], `${w.plik}: bez hreflang`);
      assert.equal(r.robotsRynku(w.plik), 'noindex', `${w.plik}: noindex`);
      continue;
    }
    assert.equal(w.status, 'zatwierdzone', `${w.plik}: zatwierdzona`);
    assert.deepEqual(r.alternatywy(w.plik).map((a) => a.hreflang), ['pl', 'en', 'x-default'], `${w.plik}: hreflang`);
    assert.equal(r.alternatywy(w.plik).at(-1).href, r.adresPliku(w.plik), `${w.plik}: x-default = wersja en`);
    assert.equal(r.robotsRynku(w.plik), undefined, `${w.plik}: bez noindex`);
  }
});

test('rynki: bez widocznego tłumaczenia polska strona nie dostaje hreflang ani noindex', async () => {
  const r = await rynki();
  // dla-firm.html nie ma wersji językowej w rejestrze.
  assert.deepEqual(r.alternatywy('dla-firm.html'), []);
  assert.equal(r.robotsRynku('dla-firm.html'), undefined);
  const { wpisy } = await rejestr([{ pl: 'marketing-revops.html', wersje: { en: { plik: 'marketing-revops.html', status: 'w-budowie' } } }]);
  assert.deepEqual(r.alternatywy('marketing-revops.html', wpisy), []);
  assert.equal(r.robotsRynku('en/marketing-revops.html', wpisy), 'noindex');
  assert.deepEqual(r.alternatywy('en/marketing-revops.html', wpisy), []);
});

test('rynki: zatwierdzona wersja na publicznym rynku = pełny, ten sam zestaw hreflang na obu stronach + x-default', async () => {
  const { r, wpisy } = await rejestr([{ pl: 'kontakt.html', wersje: {
    en: { plik: 'contact.html', status: 'zatwierdzone' },
    'de-de': { plik: 'kontakt.html', status: 'zatwierdzone' },
  } }], ['en', 'de-de']);
  const pl = r.alternatywy('kontakt.html', wpisy);
  assert.deepEqual(pl.map((a) => a.hreflang), ['pl', 'en', 'de-DE', 'de', 'x-default']);
  assert.equal(pl.at(-1).href, 'https://revagy.pl/en/contact.html');
  assert.deepEqual(r.alternatywy('en/contact.html', wpisy), pl);
  assert.equal(r.robotsRynku('en/contact.html', wpisy), undefined);
});

test('rynki: x-default = polski, gdy strona nie ma widocznej wersji angielskiej', async () => {
  const { r, wpisy } = await rejestr([{ pl: 'kontakt.html', wersje: { 'cs-cz': { plik: 'kontakt.html', status: 'zatwierdzone' } } }], ['cs-cz']);
  assert.equal(r.alternatywy('kontakt.html', wpisy).at(-1).href, 'https://revagy.pl/kontakt.html');
});

test('rynki: rejestr odrzuca nieznany rynek, zły status i powtórzony plik; strona rynku bez wpisu zatrzymuje build', async () => {
  const r = await rynki();
  assert.throws(() => r.wpisyRejestru({ strony: [{ pl: 'a.html', wersje: { fr: { plik: 'a.html', status: 'zatwierdzone' } } }] }), /nieznany kod rynku/);
  assert.throws(() => r.wpisyRejestru({ strony: [{ pl: 'a.html', wersje: { en: { plik: 'a.html', status: 'gotowe' } } }] }), /status/);
  assert.throws(() => r.wpisyRejestru({ strony: [{ pl: 'a.html' }, { pl: 'a.html' }] }), /dwa razy/);
  assert.throws(() => r.wpisyRejestru({ strony: [{ pl: 'en/a.html' }] }), /obcego rynku/);
  assert.throws(() => r.robotsRynku('en/bez-wpisu.html'), /nie ma wpisu w src\/i18n\/strony\.mjs/);
});

// ——— kontrola dist/ ———
const strona = ({ lang = 'pl', adres, noindex = false, alt = [], main = 'Treść' }) => `<!doctype html><html lang="${lang}"><head>`
  + `<link rel="canonical" href="${adres}">` + (noindex ? '<meta name="robots" content="noindex">' : '')
  + alt.map(([h, a]) => `<link rel="alternate" hreflang="${h}" href="${a}">`).join('')
  + `</head><body><main><h1>${main}</h1></main></body></html>`;
const PL = 'https://revagy.pl/kontakt.html';
const EN = 'https://revagy.pl/en/kontakt.html';
const ALT = [['pl', PL], ['en', EN], ['x-default', EN]];
const dist = (strony) => new Map(Object.entries(strony).map(([rel, o]) => [rel, opisStrony(strona(o))]));

test('kontrola dist: poprawny klaster i strony bez hreflang przechodzą', () => {
  assert.deepEqual(sprawdzWersjeJezykowe(dist({
    'kontakt.html': { adres: PL, alt: ALT },
    'en/kontakt.html': { lang: 'en', adres: EN, alt: ALT },
    'index.html': { adres: 'https://revagy.pl/' },
  })), []);
});

test('kontrola dist: brak wzajemności, brak samej strony, x-default, noindex i nieznany kod to błędy', () => {
  const bledy = sprawdzWersjeJezykowe(dist({
    'kontakt.html': { adres: PL, alt: [['pl', PL], ['en', EN]] },
    'en/kontakt.html': { lang: 'en', adres: EN, noindex: true, alt: ALT },
    'a.html': { adres: 'https://revagy.pl/a.html', alt: [['fr', 'https://revagy.pl/a.html'], ['x-default', 'https://revagy.pl/zzz.html']] },
  })).join('\n');
  assert.match(bledy, /kontakt\.html: oczekiwano dokładnie jednego hreflang="x-default"/);
  assert.match(bledy, /kontakt\.html: hreflang="en" wskazuje stronę z noindex/);
  assert.match(bledy, /en\/kontakt\.html: strona z noindex nie może mieć odnośników hreflang/);
  assert.match(bledy, /a\.html: nieznany kod hreflang „fr”/);
  assert.match(bledy, /a\.html: hreflang="x-default" wskazuje adres spoza dist\//);
  const bezSiebie = sprawdzWersjeJezykowe(dist({
    'kontakt.html': { adres: PL, alt: [['en', EN], ['x-default', EN]] },
    'en/kontakt.html': { lang: 'en', adres: EN, alt: ALT },
  })).join('\n');
  assert.match(bezSiebie, /kontakt\.html: hreflang nie wskazuje samej strony/);
  assert.match(bezSiebie, /brak wzajemności/);
});

test('kontrola dist: wariant de-at identyczny z de-de to błąd, z różnicą przechodzi', () => {
  const DE = 'https://revagy.pl/de-de/kontakt.html';
  const AT = 'https://revagy.pl/de-at/kontakt.html';
  const kopia = sprawdzWersjeJezykowe(dist({
    'de-de/kontakt.html': { lang: 'de-DE', adres: DE, noindex: true, main: 'Kontakt' },
    'de-at/kontakt.html': { lang: 'de-AT', adres: AT, noindex: true, main: 'Kontakt' },
  }));
  assert.match(kopia.join('\n'), /de-at\/kontakt\.html: treść <main> identyczna z de-de\/kontakt\.html/);
  assert.deepEqual(sprawdzWersjeJezykowe(dist({
    'de-de/kontakt.html': { lang: 'de-DE', adres: DE, noindex: true, main: 'Kontakt, Impressum' },
    'de-at/kontakt.html': { lang: 'de-AT', adres: AT, noindex: true, main: 'Kontakt, Offenlegung' },
  })), []);
});

// ——— świeżość tłumaczeń ———
test('tłumaczenia: zmiana polskiego źródła = ostrzeżenie (nie błąd); --zapisz odświeża skrót', () => {
  const dir = tmp('revagy-tlumaczenia-');
  zapisz(dir, 'src/pages/kontakt.astro', 'Treść PL\n');
  const dane = { strony: [{ pl: 'kontakt.html', wersje: { en: { plik: 'contact.html', status: 'zatwierdzone', zrodla: { 'src/pages/kontakt.astro': skrot('src/pages/kontakt.astro', dir) } } } }] };
  assert.deepEqual(sprawdzTlumaczenia(dane, dir), { bledy: [], ostrzezenia: [] });
  fs.writeFileSync(path.join(dir, 'src/pages/kontakt.astro'), 'Treść PL po zmianie\n');
  const po = sprawdzTlumaczenia(dane, dir);
  assert.deepEqual(po.bledy, []);
  assert.match(po.ostrzezenia[0], /kontakt\.html → en \(zatwierdzone\): polskie źródło zmienione, tłumaczenie do ponownego sprawdzenia: src\/pages\/kontakt\.astro/);
  assert.deepEqual(sprawdzTlumaczenia(zapiszSkroty(dane, 'en', 'kontakt.html', dir), dir).ostrzezenia, []);
  // CRLF i LF dają ten sam skrót (Windows i Linux).
  fs.writeFileSync(path.join(dir, 'a.txt'), 'x\r\ny\r\n');
  fs.writeFileSync(path.join(dir, 'b.txt'), 'x\ny\n');
  assert.equal(skrot('a.txt', dir), skrot('b.txt', dir));
});

test('tłumaczenia: zatwierdzona wersja bez skrótów i brak pliku źródłowego to błędy', () => {
  const dir = tmp('revagy-tlumaczenia-');
  const { bledy } = sprawdzTlumaczenia({ strony: [{ pl: 'a.html', wersje: {
    en: { plik: 'a.html', status: 'zatwierdzone' },
    'cs-cz': { plik: 'a.html', status: 'w-budowie', zrodla: { 'src/brak.astro': 'x' } },
  } }] }, dir);
  assert.match(bledy.join('\n'), /a\.html → en: zatwierdzona wersja bez skrótów/);
  assert.match(bledy.join('\n'), /a\.html → cs-cz: brak pliku źródłowego src\/brak\.astro/);
});

// ——— mapa witryny ———
test('sitemap: xhtml:link tylko przy hreflang; bez wersji plik jak dotąd', async () => {
  const { zbudujSitemap, wpisStrony } = await importuj('integrations/sitemap.mjs');
  const ld = (adres) => `<script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'WebPage', url: adres, dateModified: '2026-12-21' }] })}</script>`;
  const bez = wpisStrony('kontakt.html', `<html><head><link rel="canonical" href="${PL}">${ld(PL)}</head></html>`);
  assert.deepEqual(bez, { adres: PL, lastmod: '2026-12-21' });
  assert.equal(zbudujSitemap([bez]).split('\n')[1], '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
  const z = wpisStrony('kontakt.html', `<html><head><link rel="canonical" href="${PL}">${ALT.map(([h, a]) => `<link rel="alternate" hreflang="${h}" href="${a}">`).join('')}${ld(PL)}</head></html>`);
  const xml = zbudujSitemap([z]);
  assert.match(xml, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
  assert.match(xml, /<loc>https:\/\/revagy\.pl\/kontakt\.html<\/loc><lastmod>2026-12-21<\/lastmod><xhtml:link rel="alternate" hreflang="pl" href="https:\/\/revagy\.pl\/kontakt\.html"\/><xhtml:link rel="alternate" hreflang="en" href="https:\/\/revagy\.pl\/en\/kontakt\.html"\/><xhtml:link rel="alternate" hreflang="x-default"/);
});

// ——— brak regresji PL ———
test('porównanie dist PL: zmiana, dodanie i usunięcie poza katalogami rynków to różnica; katalogi rynków pominięte', () => {
  const { porownaj } = require('../porownaj-dist-pl.cjs');
  const baza = tmp('revagy-dist-baza-');
  const nowy = tmp('revagy-dist-nowy-');
  for (const d of [baza, nowy]) { zapisz(d, 'index.html', 'A'); zapisz(d, 'sitemap.xml', 'S'); }
  zapisz(nowy, 'en/index.html', 'EN');
  assert.deepEqual(porownaj(baza, nowy), { zmienione: [], dodane: [], usuniete: [], porownane: 2 });
  zapisz(nowy, 'sitemap.xml', 'S2');
  zapisz(nowy, 'nowy.html', 'N');
  zapisz(baza, 'stary.html', 'O');
  assert.deepEqual(porownaj(baza, nowy), { zmienione: ['sitemap.xml'], dodane: ['nowy.html'], usuniete: ['stary.html'], porownane: 3 });
  assert.deepEqual(porownaj(baza, nowy, { dozwolone: ['sitemap.xml', 'nowy.html', 'stary.html'] }).zmienione, []);
});

test('tłumaczenia: rejestr src/i18n/strony.mjs = moduł z danymi JSON; --zapisz zachowuje nagłówek', () => {
  const { czytajRejestr, main } = require('../check-tlumaczenia.cjs');
  const { dane } = czytajRejestr();
  // Publikacja pilotażu EN: wszystkie wersje zatwierdzone poza stroną 404 (zostaje w budowie, noindex).
  assert.ok(dane.strony.every((s) => Object.values(s.wersje).every((w) => w.status === (s.pl === '404.html' ? 'w-budowie' : 'zatwierdzone'))), 'publikacja EN: zatwierdzone poza 404');
  const dir = tmp('revagy-tlumaczenia-');
  zapisz(dir, 'src/pages/a.astro', 'A\n');
  zapisz(dir, 'src/i18n/strony.mjs', `// nagłówek\nexport default ${JSON.stringify({ strony: [{ pl: 'a.html', wersje: { en: { plik: 'a.html', status: 'w-budowie', zrodla: { 'src/pages/a.astro': '' } } } }] })};\n`);
  assert.equal(main(['--zapisz', 'en', 'a.html'], dir), 0);
  const po = fs.readFileSync(path.join(dir, 'src/i18n/strony.mjs'), 'utf8');
  assert.match(po, /^\/\/ nagłówek\nexport default \{/);
  assert.equal(czytajRejestr(dir).dane.strony[0].wersje.en.zrodla['src/pages/a.astro'], skrot('src/pages/a.astro', dir));
  assert.equal(main([], dir), 0);
});
