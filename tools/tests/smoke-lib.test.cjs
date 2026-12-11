'use strict';
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { tmp, zapisz, TOOLS, indexBazowy } = require('./pomoc.cjs');
const {
  porownajWysokosci, roznicaStylow, sprawdzMenuHref, proporcje16x9, ocenRamkeFilmu, nazwaZrzutu, adresKanoniczny,
  zmierzWysokosciWPrzegladarce, zbierzStyleWPrzegladarce,
} = require('../lib/smoke.cjs');
const { wczytajPodstrony, wczytajGeometrie, wczytajStroneGlowna } = require('../lib/dane.cjs');
const { wczytajBaze } = require('../lib/baza.cjs');

const W = (pary) => pary.map(([klucz, wysokosc]) => ({ klucz, wysokosc }));

test('geometria: równe wysokości przechodzą', () => {
  const a = W([['header', 72], ['#faq', 900.5], ['footer', 400]]);
  assert.deepEqual(porownajWysokosci(a, a), { problemy: [], pominiete: [] });
});

test('geometria: zmieniona wysokość sekcji jest błędem, chyba że sekcja jest w geometria.sekcje', () => {
  const a = W([['header', 72], ['#faq', 900.5], ['footer', 400]]);
  const b = W([['header', 72], ['#faq', 924.5], ['footer', 400]]);
  const r = porownajWysokosci(a, b);
  assert.equal(r.problemy.length, 1);
  assert.match(r.problemy[0], /#faq: 900\.5 px w bazie, 924\.5 px teraz \(różnica 24 px\)/);
  assert.deepEqual(porownajWysokosci(a, b, ['#faq']), { problemy: [], pominiete: ['#faq'] });
});

test('geometria: inna lista sekcji jest błędem', () => {
  const r = porownajWysokosci(W([['#a', 1]]), W([['#a', 1], ['#b', 2]]));
  assert.match(r.problemy[0], /inna lista sekcji/);
});

test('geometria: nowa sekcja zadeklarowana w geometria.sekcje nie jest błędem, niezadeklarowana jest', () => {
  const baza = W([['#a', 1], ['#c', 3]]);
  const teraz = W([['#a', 1], ['#b', 2], ['#c', 3]]);
  assert.deepEqual(porownajWysokosci(baza, teraz, ['#b']), { problemy: [], pominiete: [] });
  assert.match(porownajWysokosci(baza, teraz).problemy[0], /inna lista sekcji/);
});

test('style: podzbiór wzorców przechodzi, nowy kolor i rozmiar są wykazane', () => {
  const wzorce = [{ kolory: ['rgb(0, 0, 0)'], kroje: ['Onest'], rozmiary: ['16px'] }, { kolory: ['rgb(255, 91, 20)'], kroje: [], rozmiary: ['14px'] }];
  assert.deepEqual(roznicaStylow(wzorce, { kolory: ['rgb(255, 91, 20)'], kroje: ['Onest'], rozmiary: ['14px'] }), { kolory: [], kroje: [], rozmiary: [] });
  assert.deepEqual(roznicaStylow(wzorce, { kolory: ['rgb(1, 2, 3)'], kroje: ['Arial'], rozmiary: ['13px'] }), { kolory: ['rgb(1, 2, 3)'], kroje: ['Arial'], rozmiary: ['13px'] });
});

test('menu: kanoniczne odnośniki /#sekcja do istniejących sekcji (T-053, D-064)', () => {
  const ids = ['proces', 'pakiety', 'faq', 'kalkulator'];
  assert.deepEqual(sprawdzMenuHref(['/#proces', '/#faq', '/kontakt.html', '/'], ids), []);
  assert.match(sprawdzMenuHref(['#proces'], ids).join(' '), /„#proces” zamiast \/#sekcja/);
  assert.match(sprawdzMenuHref(['./#proces'], ids).join(' '), /„\.\/#proces” zamiast \/#sekcja/);
  assert.match(sprawdzMenuHref(['/#nie-ma'], ids).join(' '), /której nie ma/);
  assert.match(sprawdzMenuHref(['/kontakt.html'], ids).join(' '), /żadnego odnośnika/);
});

test('film: proporcje 16:9 z tolerancją 1 px', () => {
  assert.ok(proporcje16x9(1280, 720));
  assert.ok(proporcje16x9(358, 201.375));
  assert.ok(proporcje16x9(358, 202));
  assert.ok(!proporcje16x9(358, 210));
  assert.ok(!proporcje16x9(0, 0));
});

test('zrzuty i adresy', () => {
  assert.equal(nazwaZrzutu('/', 1280), 'index-1280.png');
  assert.equal(nazwaZrzutu('integracja-systemow.html', 390), 'integracja-systemow-390.png');
  // wąskie widoki telefonu (393 i 375 px) dla podstron, np. finanse.html
  assert.equal(nazwaZrzutu('finanse.html', 393), 'finanse-393.png');
  assert.equal(nazwaZrzutu('finanse.html', 375), 'finanse-375.png');
  assert.equal(adresKanoniczny('wdrozenia.html'), 'https://revagy.pl/wdrozenia.html');
});

test('funkcje przeglądarkowe są samowystarczalne (bez odwołań do zakresu modułu)', () => {
  for (const f of [zmierzWysokosciWPrzegladarce, zbierzStyleWPrzegladarce]) {
    assert.doesNotThrow(() => new Function(`return (${f.toString()})`)());
    assert.doesNotMatch(f.toString(), /require\(|module\./);
  }
});

test('podstrony.json: format i błędy', () => {
  const dir = tmp();
  assert.deepEqual(wczytajPodstrony(path.join(dir, 'brak.json')), []);
  // Rejestr repozytorium wczytuje się; "film" to nazwa (tekst) albo null.
  for (const s of wczytajPodstrony(path.join(TOOLS, 'podstrony.json'))) assert.ok(s.film === null || typeof s.film === 'string', JSON.stringify(s));
  // Format z obiektem w polu "film" (jak w dawnych fragmentach) jest błędem.
  assert.throws(() => wczytajPodstrony(zapisz(dir, 'obiekt.json', { strony: [{ plik: 'a.html', film: { nazwa: 'a' } }] })), /film musi być nazwą/);
  const ok = zapisz(dir, 'ok.json', { strony: [{ plik: 'integracja-systemow.html', film: 'integracja-systemow', skrypty: ['assets/js/app.js'] }] });
  assert.equal(wczytajPodstrony(ok).length, 1);
  for (const zle of [{}, { strony: [{ plik: '../x.html' }] }, { strony: [{ plik: 'index.html' }] }, { strony: [{ plik: 'a.html' }, { plik: 'a.html' }] }, { strony: [{ plik: 'a.html', film: 'a.mp4' }] }]) {
    assert.throws(() => wczytajPodstrony(zapisz(dir, 'zly.json', zle)));
  }
});

test('plik geometrii: sekcje', () => {
  const repo = tmp();
  assert.deepEqual(wczytajGeometrie(repo), []);
  zapisz(repo, 'tools/etapy/strona-glowna.json', { sekcje: [{ selektor: '#faq', opis: 'Dłuższe odpowiedzi.' }, { selektor: 'header', opis: 'Dłuższy przycisk.' }] });
  assert.deepEqual(wczytajGeometrie(repo), ['#faq', 'header']);
  for (const zle of ['#faq', ['#faq'], [{ selektor: '#faq' }], [{ selektor: '', opis: 'x' }], [{ selektor: '#faq', opis: ' ' }]]) {
    zapisz(repo, 'tools/etapy/strona-glowna.json', { sekcje: zle });
    assert.throws(() => wczytajGeometrie(repo), undefined, JSON.stringify(zle));
  }
});

test('plik strony głównej: pole "wyglad" (deklaracja zmiany wyglądu, D-068)', () => {
  const repo = tmp();
  assert.deepEqual(wczytajStroneGlowna(repo), { wyglad: '', sekcje: [] });
  zapisz(repo, 'tools/etapy/strona-glowna.json', { wyglad: '  Nowy przycisk w hero. ', sekcje: [] });
  assert.equal(wczytajStroneGlowna(repo).wyglad, 'Nowy przycisk w hero.');
  zapisz(repo, 'tools/etapy/strona-glowna.json', { wyglad: 1 });
  assert.throws(() => wczytajStroneGlowna(repo), /"wyglad" musi być tekstem/);
  // Plik w repozytorium się wczytuje, a "wyglad" jest tekstem. Treść nie jest sprawdzana: PR zmieniający wygląd
  // głównej wpisuje tu zdanie (docs/jak-pracujemy.md), a zrzuty względem bazy pilnuje tools/zrzuty-glownej.cjs.
  assert.equal(typeof wczytajStroneGlowna(path.join(__dirname, '..', '..')).wyglad, 'string');
});

test('zrzuty-glownej i zbuduj-baze: zły sposób wywołania to kod 2', () => {
  const { uruchom } = require('./pomoc.cjs');
  assert.equal(uruchom([path.join(TOOLS, 'zrzuty-glownej.cjs')]).kod, 2);
  assert.equal(uruchom([path.join(TOOLS, 'zrzuty-glownej.cjs'), '--baza=/tmp']).kod, 2);
  assert.equal(uruchom([path.join(TOOLS, 'zbuduj-baze.cjs')]).kod, 2);
  assert.equal(uruchom([path.join(TOOLS, 'zbuduj-baze.cjs'), 'origin/main']).kod, 2);
});

test('plik strony głównej w repozytorium: sekcje to klucze pomiaru testu dymnego', { skip: pominBezBuildu(!indexBazowy(), 'brak zbudowanego index.html') }, () => {
  const repo = path.join(__dirname, '..', '..');
  const sekcje = wczytajGeometrie(repo);
  const { parse, find } = require('../lib/html.cjs');
  const doc = parse(indexBazowy().html);
  const body = find(doc, (e) => e.name === 'body');
  const main = find(doc, (e) => e.name === 'main');
  const el = (n) => n && n.name;
  // te same klucze co zmierzWysokosciWPrzegladarce: body > header, main > section (#id albo nth-of-type), body > footer
  const klucze = [];
  if (body.children.some((c) => el(c) === 'header')) klucze.push('header');
  main.children.filter((c) => el(c) === 'section').forEach((s, i) => klucze.push(s.attrs.id ? `#${s.attrs.id}` : `main > section:nth-of-type(${i + 1})`));
  if (body.children.some((c) => el(c) === 'footer')) klucze.push('footer');
  const obce = sekcje.filter((x) => !klucze.includes(x));
  assert.deepEqual(obce, [], `selektory spoza kluczy pomiaru: ${obce.join(', ')}; dostępne: ${klucze.join(', ')}`);
});

test('baza: REVAGY_BAZA_PLIK → REVAGY_BAZA_DIST → null; wskazane, a niedostępne źródło to błąd (T-03)', () => {
  const repo = tmp();
  assert.equal(wczytajBaze({ repoRoot: repo, env: {} }), null);
  zapisz(repo, 'tools/baseline/index.html', 'stara migawka');
  assert.equal(wczytajBaze({ repoRoot: repo, env: { REVAGY_BAZA_REF: 'HEAD', GITHUB_BASE_REF: 'main' } }), null, 'migawka i refy git nie są już źródłem bazy');
  const plik = zapisz(repo, 'inna.html', 'z pliku');
  assert.equal(wczytajBaze({ repoRoot: repo, env: { REVAGY_BAZA_PLIK: plik } }).html, 'z pliku');
  zapisz(repo, 'baza/index.html', 'z buildu');
  assert.equal(wczytajBaze({ repoRoot: repo, env: { REVAGY_BAZA_DIST: path.join(repo, 'baza') } }).html, 'z buildu');
  assert.equal(wczytajBaze({ repoRoot: repo, env: { REVAGY_BAZA_PLIK: plik, REVAGY_BAZA_DIST: path.join(repo, 'baza') } }).html, 'z pliku');
  assert.throws(() => wczytajBaze({ repoRoot: repo, env: { REVAGY_BAZA_PLIK: path.join(repo, 'nie-ma.html') } }), /REVAGY_BAZA_PLIK/);
  assert.throws(() => wczytajBaze({ repoRoot: repo, env: { REVAGY_BAZA_DIST: path.join(repo, 'nie-ma') } }), /REVAGY_BAZA_DIST/);
});

test('film: ocena ramki dla strony z filmem i bez filmu ("film": null)', () => {
  const ramka = { w: 1280, h: 720, film: false };
  assert.deepEqual(ocenRamkeFilmu('integracja-systemow', ramka), { nazwa: 'jest ramka .film', ok: true, detail: '', dalej: true });
  assert.deepEqual(ocenRamkeFilmu('integracja-systemow', null), { nazwa: 'jest ramka .film', ok: false, detail: 'brak .film', dalej: false });
  const bez = ocenRamkeFilmu(null, null);
  assert.equal(bez.ok, true);
  assert.equal(bez.dalej, false);
  const zbedna = ocenRamkeFilmu(null, ramka);
  assert.equal(zbedna.ok, false);
  assert.equal(zbedna.dalej, false);
});

/* ---------- krok 5 (T-20261205-013): podstrona = jeden wiersz w tools/podstrony.json ---------- */
test('podstrony: skrypty domyślne, lista zgodna ze źródłami, brak wiersza = czytelny błąd', () => {
  const dane = require('../lib/dane.cjs');
  const repo = path.join(__dirname, '..', '..');
  const lista = dane.wczytajPodstrony(path.join(repo, 'tools', 'podstrony.json'));
  for (const s of lista) assert.deepEqual(s.skrypty, dane.SKRYPTY_PODSTRONY, s.plik);
  assert.deepEqual(dane.podstronyWZrodlach(repo), lista.map((s) => s.plik).sort());
  const { readPodstronyScripts } = require('../validate-dist.cjs');
  assert.deepEqual(readPodstronyScripts().errors, []);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'podstrony-'));
  try {
    fs.mkdirSync(path.join(dir, 'src', 'pages'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'pages', 'nowa-usluga.astro'), '<PodstronaLayout plik="nowa-usluga.html" film="nowa-usluga"></PodstronaLayout>');
    fs.writeFileSync(path.join(dir, 'src', 'pages', 'inna.astro'), '<BaseLayout></BaseLayout>');
    fs.writeFileSync(path.join(dir, 'p.json'), JSON.stringify({ strony: [] }));
    const r = readPodstronyScripts(path.join(dir, 'p.json'), dir);
    assert.equal(r.errors.length, 1);
    assert.match(r.errors[0], /nowa-usluga\.html: strona używa układu PodstronaLayout.*tools\/podstrony\.json/);
    fs.writeFileSync(path.join(dir, 'p.json'), JSON.stringify({ strony: [{ plik: 'nowa-usluga.html', film: 'nowa-usluga' }] }));
    const ok = readPodstronyScripts(path.join(dir, 'p.json'), dir);
    assert.deepEqual(ok.errors, []);
    assert.deepEqual(ok.map['nowa-usluga.html'], dane.SKRYPTY_PODSTRONY);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

/* ---------- zrzuty strony głównej: szum rasteryzacji a prawdziwa zmiana (T-20261205-015) ---------- */
test('zrzuty-glownej: różnica liczy się tylko wtedy, gdy powtarza się we wszystkich próbach', async () => {
  const { porownajSzerokosc, PROBY } = require('../zrzuty-glownej.cjs');
  const atrapa = (kolejne) => {
    let i = 0;
    return { zrzut: async () => ({ png: Buffer.from('x'), bledy: [], ujecia: 2, stabilny: true }), porownaj: async () => ({ rozne: kolejne[Math.min(i++, kolejne.length - 1)] }) };
  };
  const szum = await porownajSzerokosc(null, 'a', 'b', {}, PROBY, atrapa([4, 0]));
  assert.equal(szum.r.rozne, 0);
  assert.deepEqual(szum.historia, [4, 0]);
  const zmiana = await porownajSzerokosc(null, 'a', 'b', {}, PROBY, atrapa([358, 361, 358]));
  assert.equal(zmiana.r.rozne, 358);
  assert.equal(zmiana.historia.length, PROBY);
  const bez = await porownajSzerokosc(null, 'a', 'b', {}, PROBY, atrapa([0]));
  assert.deepEqual(bez.historia, [0]);
});
