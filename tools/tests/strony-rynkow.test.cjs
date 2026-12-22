'use strict';
/* REVAGY International, etap 2 (D-103, karta T-20261221-200): kontrole stron z katalogów rynków.
   Testy negatywne reguł, które nie mogą osłabnąć (warunki przydziału z 22.12.2026):
   - zwolnienie z lustra .md i z plików maszynowych tylko dla wersji w budowie; opublikowana wymaga lustra,
   - strona w katalogu rynku bez wpisu w src/i18n/strony.mjs to błąd,
   - wersja w budowie bez noindex albo obecna w mapie, llms lub danych dla agentów to błąd,
   - liczba na stronie EN bez frazy EN albo z frazą EN dla innej strony to błąd; fraza PL nie pokrywa strony EN. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { sprawdzStronyRynkow, profilObcej } = require('../lib/wersje-jezykowe.cjs');
const { sprawdzLiczby, sprawdzRejestr } = require('../lib/tresc.cjs');

const r = require('../../src/config/rynki.mjs');
const wersja = (o = {}) => ({ plik: 'en/about.html', pl: 'o-revagy.html', rynek: 'en', status: 'w-budowie', widoczna: false, profil: 'podstrona', ...o });
const opis = (noindex) => ({ lang: 'en', canonical: 'https://revagy.pl/en/about.html', noindex, alternatywy: [], tekstMain: '' });
const czytajZ = (pliki) => (rel) => (rel in pliki ? pliki[rel] : null);

test('strony rynków: wersja w budowie z noindex, bez lustra i poza plikami maszynowymi przechodzi', () => {
  const errs = sprawdzStronyRynkow(['en/about.html', 'sitemap.xml'], new Map([['en/about.html', opis(true)]]),
    czytajZ({ 'sitemap.xml': '<loc>https://revagy.pl/o-revagy.html</loc>' }), r, [wersja()]);
  assert.deepEqual(errs, []);
});

test('strony rynków: wersja w budowie bez noindex to błąd', () => {
  const errs = sprawdzStronyRynkow(['en/about.html'], new Map([['en/about.html', opis(false)]]), czytajZ({}), r, [wersja()]);
  assert.ok(errs.some((e) => /bez meta robots noindex/.test(e)), errs.join('\n'));
});

test('strony rynków: wersja w budowie w mapie witryny, llms, facts albo MCP to błąd', () => {
  for (const [plik, tresc] of [
    ['sitemap.xml', '<loc>https://revagy.pl/en/about.html</loc>'],
    ['llms.txt', '- [About](https://revagy.pl/en/about.html)'],
    ['llms-full.txt', 'Adres: https://revagy.pl/en/about.html'],
    ['api-static/facts.json', '{"url":"https://revagy.pl/en/about.html"}'],
    ['.well-known/mcp.json', '{"strona":"/en/about.html"}'],
  ]) {
    const errs = sprawdzStronyRynkow(['en/about.html', plik], new Map([['en/about.html', opis(true)]]), czytajZ({ [plik]: tresc }), r, [wersja()]);
    assert.ok(errs.some((e) => e.includes(`występuje w ${plik}`)), `${plik}: ${errs.join('\n')}`);
  }
});

test('strony rynków: wersja w budowie z lustrem Markdown to błąd', () => {
  const errs = sprawdzStronyRynkow(['en/about.html', 'en/about.html.md'], new Map([['en/about.html', opis(true)]]), czytajZ({}), r, [wersja()]);
  assert.ok(errs.some((e) => /nie może mieć lustra Markdown/.test(e)), errs.join('\n'));
});

test('strony rynków: opublikowana wersja bez lustra Markdown to błąd (zwolnienie znika ze zmianą statusu)', () => {
  const opublikowana = wersja({ status: 'zatwierdzone', widoczna: true });
  const errs = sprawdzStronyRynkow(['en/about.html'], new Map([['en/about.html', opis(false)]]), czytajZ({}), r, [opublikowana]);
  assert.ok(errs.some((e) => /opublikowana wersja bez lustra Markdown/.test(e)), errs.join('\n'));
  assert.deepEqual(sprawdzStronyRynkow(['en/about.html', 'en/about.html.md'], new Map([['en/about.html', opis(false)]]), czytajZ({}), r, [opublikowana]), []);
});

test('strony rynków: strona w katalogu rynku bez wpisu w rejestrze to błąd, nie pominięcie', () => {
  const errs = sprawdzStronyRynkow(['en/about.html', 'en/nowa.html', 'de-de/kontakt.html'], new Map([['en/about.html', opis(true)]]), czytajZ({}), r, [wersja()]);
  assert.ok(errs.some((e) => e.startsWith('en/nowa.html:') && /bez wpisu/.test(e)), errs.join('\n'));
  assert.ok(errs.some((e) => e.startsWith('de-de/kontakt.html:') && /bez wpisu/.test(e)), errs.join('\n'));
});

test('strony rynków: wpis bez strony w dist/ to błąd', () => {
  const errs = sprawdzStronyRynkow([], new Map(), czytajZ({}), r, [wersja()]);
  assert.ok(errs.some((e) => /brak strony z src\/i18n\/strony.mjs/.test(e)), errs.join('\n'));
});

test('strony rynków: profil kontroli według polskiego odpowiednika', () => {
  assert.equal(profilObcej('kontakt.html'), 'kontakt');
  assert.equal(profilObcej('polityka-prywatnosci.html'), 'dokument-prawny');
  assert.equal(profilObcej('404.html'), '404');
  assert.equal(profilObcej('o-revagy.html'), 'podstrona');
  assert.equal(profilObcej('index.html'), 'podstrona');
});

// Rejestr twierdzeń z tłumaczeniem jednego wiersza.
const wiersz = (tlumaczenia) => ({ id: 'x', fraza: '100 z 100 leadów', strony: ['wdrozenia/a.html'], rodzaj: 'fakt', zrodlo: 'test', jakMierzone: null, status: 'potwierdzone', ...(tlumaczenia ? { tlumaczenia } : {}) });

test('liczby EN: fraza EN na wymienionej stronie pokrywa liczbę', () => {
  const w = [wiersz({ en: { fraza: '100 of 100 ad leads', strony: ['en/case-studies/a.html'] } })];
  assert.deepEqual(sprawdzLiczby(['We saw 100 of 100 ad leads.'], w, 'en/case-studies/a.html'), []);
});

test('liczby EN: liczba bez frazy EN w rejestrze to błąd', () => {
  const errs = sprawdzLiczby(['We saw 100 of 100 ad leads.'], [wiersz()], 'en/case-studies/a.html');
  assert.equal(errs.length, 2, errs.join('\n'));
});

test('liczby EN: fraza EN dozwolona tylko na innej stronie to błąd', () => {
  const w = [wiersz({ en: { fraza: '100 of 100 ad leads', strony: ['en/about.html'] } })];
  assert.equal(sprawdzLiczby(['We saw 100 of 100 ad leads.'], w, 'en/case-studies/a.html').length, 2);
});

test('liczby EN: fraza polska (także "*") nie pokrywa strony EN, a fraza EN nie pokrywa strony PL', () => {
  const plGwiazdka = { ...wiersz({ en: { fraza: '100 of 100 ad leads', strony: ['en/about.html'] } }), strony: ['*'], fraza: '100 of 100 ad leads' };
  assert.equal(sprawdzLiczby(['We saw 100 of 100 ad leads.'], [plGwiazdka], 'en/case-studies/a.html').length, 2);
  const tylkoEn = [wiersz({ en: { fraza: '100 z 100 leadów', strony: ['en/about.html'] } })];
  assert.equal(sprawdzLiczby(['Było 100 z 100 leadów.'], tylkoEn, 'wdrozenia/b.html').length, 2);
});

test('rejestr: tłumaczenie z nieznanym rynkiem, pustą frazą albo stroną spoza katalogu rynku to błąd', () => {
  const b1 = sprawdzRejestr({ twierdzenia: [wiersz({ xx: { fraza: 'a', strony: ['xx/a.html'] } })] }).bledy;
  assert.ok(b1.some((e) => /nieznany rynek/.test(e)), b1.join('\n'));
  const b2 = sprawdzRejestr({ twierdzenia: [wiersz({ en: { fraza: '', strony: ['en/a.html'] } })] }).bledy;
  assert.ok(b2.some((e) => /fraza" musi być/.test(e)), b2.join('\n'));
  const b3 = sprawdzRejestr({ twierdzenia: [wiersz({ en: { fraza: 'a', strony: ['o-revagy.html'] } })] }).bledy;
  assert.ok(b3.some((e) => /nie jest stroną z katalogu en\//.test(e)), b3.join('\n'));
  assert.deepEqual(sprawdzRejestr({ twierdzenia: [wiersz({ en: { fraza: 'a', strony: ['en/a.html'] } })] }).bledy, []);
});

test('rejestr w repo: frazy EN tylko przy istniejących wierszach i tylko na stronach /en/', () => {
  const rej = require('../rejestr-twierdzen.json');
  assert.deepEqual(sprawdzRejestr(rej).bledy, []);
  const zTlum = rej.twierdzenia.filter((t) => t.tlumaczenia);
  assert.ok(zTlum.length > 0);
  for (const t of zTlum) for (const s of t.tlumaczenia.en.strony) assert.match(s, /^en\/[a-z0-9/-]+\.html$/);
  // 100/100 (16–19.10) i 227/227 (7 dni do 3.12) to różne okresy: osobne wiersze, osobne frazy.
  const sto = rej.twierdzenia.find((t) => t.id === 'rv-wlot-100-72h').tlumaczenia.en.fraza;
  const d227 = rej.twierdzenia.find((t) => t.id === 'rv-wlot-227-wynik').tlumaczenia.en.fraza;
  assert.ok(!/227/.test(sto) && !/100 of 100/.test(d227));
});
