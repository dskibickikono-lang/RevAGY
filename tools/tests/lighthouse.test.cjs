'use strict';
/* tools/lighthouse.cjs bez sieci i bez Chrome: konfiguracja, mediana, progi, lokalny serwer
   (HTTP do logiki żądań, HTTPS pod nazwą hosta z certyfikatem z openssl) oraz pełny przebieg
   z atrapą polecenia Lighthouse (skrypt Node zapisujący raport JSON). Testy TLS wymagają openssl. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const zlib = require('node:zlib');
const { tmp, zapisz, uruchom, TOOLS } = require('./pomoc.cjs');
const lh = require('../lighthouse.cjs');

const SKRYPT = path.join(TOOLS, 'lighthouse.cjs');
const maOpenssl = spawnSync('openssl', ['version']).status === 0;
const BEZ_OPENSSL = !maOpenssl && 'brak programu openssl na hoście (w CI jest): pomijam testy lokalnego TLS';

const dobra = () => ({
  opis: 'test',
  wersja: '13.6.0',
  host: 'revagy.pl',
  przebiegi: 3,
  strony: [{ plik: 'finanse.html', progi: { performance: 90, accessibility: 95, seo: 100 } }],
});

/* ---------- konfiguracja ---------- */

test('lighthouse: konfiguracja z repozytorium jest poprawna', () => {
  const k = lh.wczytajKonfiguracje(path.join(TOOLS, 'lighthouse.json'));
  assert.match(k.wersja, /^\d+\.\d+\.\d+$/);
  assert.ok(k.strony.length >= 1);
});

test('lighthouse: każda podstrona z tools/podstrony.json i strony stałe są mierzone, bez dubli (#334)', () => {
  const k = lh.wczytajKonfiguracje(path.join(TOOLS, 'lighthouse.json'));
  const pliki = k.strony.map((s) => s.plik);
  assert.equal(new Set(pliki).size, pliki.length, 'strona wpisana dwa razy');
  const lista = require('../lib/dane.cjs').wczytajPodstrony(path.join(TOOLS, 'podstrony.json')).map((s) => s.plik);
  assert.ok(lista.length >= 1, 'tools/podstrony.json bez listy podstron');
  for (const plik of [...lista, 'index.html', 'kontakt.html', 'polityka-prywatnosci.html']) {
    assert.ok(pliki.includes(plik), `${plik} bez pomiaru Lighthouse (tools/lighthouse.json → strony)`);
  }
  // Blog mierzy zestaw „wiedza” (próbka w PR, pełny nocą); w „strony” go nie dublujemy.
  assert.ok(!pliki.some((p) => p === 'wiedza.html' || p.startsWith('wiedza/')), 'strony bloga należą do pola „wiedza”');
});

test('lighthouse: poprawna konfiguracja nie ma błędów', () => {
  assert.deepEqual(lh.sprawdzKonfiguracje(dobra()), []);
});

test('lighthouse: pole „wiedza” — progi jak dla strony, nic poza progi', () => {
  assert.deepEqual(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi: { performance: 90, accessibility: 95, seo: 100 } } }), []);
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi: {} } }).some((b) => /wiedza\.progi musi być niepustym/.test(b)));
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi: { szybkosc: 1 } } }).some((b) => /wiedza\.progi: nieznana kategoria/.test(b)));
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi: { seo: 100 }, strony: [] } }).some((b) => /wiedza: nieznane pole „strony”/.test(b)));
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: [] }).some((b) => /„wiedza” musi być obiektem/.test(b)));
  // Repozytorium: blog ma progi 90/95/100 (plan 004).
  const k = lh.wczytajKonfiguracje(path.join(TOOLS, 'lighthouse.json'));
  assert.deepEqual(k.wiedza.progi, { performance: 90, accessibility: 95, seo: 100 });
});

test('lighthouse: strony bloga wykrywane w dist/ bez noindex; bez bloga lista z konfiguracji bez zmian', () => {
  const dist = tmp();
  try {
    const k = { ...dobra(), wiedza: { progi: { performance: 90, accessibility: 95, seo: 100 } } };
    zapisz(dist, 'finanse.html', '<html></html>');
    assert.deepEqual(lh.stronyDoPomiaru(k, dist), k.strony, 'bez bloga w dist/ (same szkice)');
    zapisz(dist, 'wiedza.html', '<html><head></head></html>');
    zapisz(dist, 'wiedza/wpis-b.html', '<html></html>');
    zapisz(dist, 'wiedza/a-hub.html', '<html><head><meta name="robots" content="noindex"></head></html>');
    zapisz(dist, 'wiedza/jak-powstaja-materialy.html', '<html></html>');
    zapisz(dist, 'wiedza/wpis-b.html.md', '# x');
    zapisz(dist, 'wiedza/rss.xml', '<rss/>');
    assert.deepEqual(lh.stronyBloga(dist), ['wiedza.html', 'wiedza/jak-powstaja-materialy.html', 'wiedza/wpis-b.html']);
    const strony = lh.stronyDoPomiaru(k, dist);
    assert.deepEqual(strony.map((s) => s.plik), ['finanse.html', 'wiedza.html', 'wiedza/jak-powstaja-materialy.html', 'wiedza/wpis-b.html']);
    assert.deepEqual(strony[1].progi, k.wiedza.progi);
    // Strona bloga wpisana ręcznie w „strony” zachowuje własne progi i nie jest mierzona dwa razy.
    const zRecznym = { ...k, strony: [...k.strony, { plik: 'wiedza.html', progi: { seo: 100 } }] };
    assert.deepEqual(lh.stronyDoPomiaru(zRecznym, dist).map((s) => s.plik), ['finanse.html', 'wiedza.html', 'wiedza/jak-powstaja-materialy.html', 'wiedza/wpis-b.html']);
    assert.deepEqual(lh.stronyDoPomiaru(zRecznym, dist)[1].progi, { seo: 100 });
    // Bez pola „wiedza” blog nie jest mierzony.
    assert.deepEqual(lh.stronyDoPomiaru(dobra(), dist), dobra().strony);
  } finally {
    fs.rmSync(dist, { recursive: true, force: true });
  }
});

test('lighthouse: wiedza.probka — lista stron bloga bez powtórzeń; repozytorium ma próbkę (#356)', () => {
  const progi = { performance: 90, accessibility: 95, seo: 100 };
  assert.deepEqual(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi, probka: ['wiedza.html', 'wiedza/wpis.html'] } }), []);
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi, probka: [] } }).some((b) => /wiedza\.probka musi być niepustą listą/.test(b)));
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi, probka: ['finanse.html'] } }).some((b) => /wiedza\.probka\[0\] musi być stroną bloga/.test(b)));
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi, probka: ['wiedza/../x.html'] } }).some((b) => /wiedza\.probka\[0\] musi być stroną bloga/.test(b)));
  assert.ok(lh.sprawdzKonfiguracje({ ...dobra(), wiedza: { progi, probka: ['wiedza.html', 'wiedza.html'] } }).some((b) => /wiedza\.probka\[1\] „wiedza\.html” jest na liście drugi raz/.test(b)));
  const k = lh.wczytajKonfiguracje(path.join(TOOLS, 'lighthouse.json'));
  assert.ok(k.wiedza.probka.includes('wiedza.html'), 'próbka zawiera listę wpisów');
  assert.ok(k.wiedza.probka.length >= 3 && k.wiedza.probka.length <= 8, 'próbka ma być mała, ale nie symboliczna');
});

test('lighthouse: zestaw probka — z bloga tylko próbka i wpisy zmienione w PR; brak strony próbki to błąd (#356)', () => {
  const dist = tmp();
  try {
    const progi = { performance: 90, accessibility: 95, seo: 100 };
    const k = { ...dobra(), wiedza: { progi, probka: ['wiedza.html', 'wiedza/hub.html'] } };
    zapisz(dist, 'finanse.html', '<html></html>');
    zapisz(dist, 'wiedza.html', '<html></html>');
    for (const f of ['hub', 'wpis-a', 'wpis-b', 'wpis-c']) zapisz(dist, `wiedza/${f}.html`, '<html></html>');
    zapisz(dist, 'wiedza/szkic.html', '<html><head><meta name="robots" content="noindex"></head></html>');
    const pliki = (o) => lh.stronyDoPomiaru(k, dist, o).map((s) => s.plik);
    assert.deepEqual(pliki(), ['finanse.html', 'wiedza.html', 'wiedza/hub.html', 'wiedza/wpis-a.html', 'wiedza/wpis-b.html', 'wiedza/wpis-c.html'], 'domyślnie pełny');
    assert.deepEqual(pliki({ zestaw: 'probka' }), ['finanse.html', 'wiedza.html', 'wiedza/hub.html']);
    const zmienione = ['src/content/wiedza/wpis-c.md', 'src/content/wiedza/szkic.md', 'src/content/wiedza/usuniety.md', 'src/pages/finanse.astro', 'src/content/wiedza/wpis-a.mdx'];
    assert.deepEqual(pliki({ zestaw: 'probka', zmienione }), ['finanse.html', 'wiedza.html', 'wiedza/hub.html', 'wiedza/wpis-a.html', 'wiedza/wpis-c.html'],
      'zmieniony wpis dochodzi; szkic (noindex) i usunięty wpis nie');
    assert.deepEqual(lh.stronyDoPomiaru(k, dist, { zestaw: 'probka' })[2].progi, progi);
    assert.throws(() => lh.stronyDoPomiaru({ ...k, wiedza: { progi, probka: ['wiedza/nie-ma.html'] } }, dist, { zestaw: 'probka' }), /wiedza\.probka nie ma wśród .*wiedza\/nie-ma\.html/);
    assert.throws(() => lh.stronyDoPomiaru({ ...k, wiedza: { progi } }, dist, { zestaw: 'probka' }), /wymaga pola wiedza\.probka/);
    assert.throws(() => lh.stronyDoPomiaru(k, dist, { zestaw: 'czesc' }), /nieznany zestaw „czesc”/);
  } finally {
    fs.rmSync(dist, { recursive: true, force: true });
  }
});

test('lighthouse: wpisy zmienione — tylko src/content/wiedza/<id>.md(x), bez powtórzeń', () => {
  assert.deepEqual(lh.wpisyZmienione(['src/content/wiedza/a.md', 'src/content/wiedza/a.md', ' src/content/wiedza/b.mdx ', 'src/content/wiedza/obrazy/c.md', 'src/content/inne/d.md', 'README.md']),
    ['wiedza/a.html', 'wiedza/b.html']);
});

test('lighthouse: grupy N/M dzielą listę bez powtórzeń i bez braków (#356)', () => {
  assert.deepEqual(lh.parsujGrupe(undefined), { n: 1, m: 1 });
  assert.deepEqual(lh.parsujGrupe('2/3'), { n: 2, m: 3 });
  for (const zla of ['0/2', '3/2', '1/0', '1', 'a/b', '1/2/3']) assert.throws(() => lh.parsujGrupe(zla), /zła grupa/, zla);
  const strony = Array.from({ length: 14 }, (_, i) => ({ plik: `s${i}.html` }));
  for (const m of [1, 2, 3, 5]) {
    const grupy = Array.from({ length: m }, (_, i) => lh.stronyGrupy(strony, { n: i + 1, m }).map((s) => s.plik));
    assert.deepEqual(grupy.flat().sort(), strony.map((s) => s.plik).sort(), `m=${m}`);
    assert.ok(Math.max(...grupy.map((g) => g.length)) - Math.min(...grupy.map((g) => g.length)) <= 1, `równe grupy m=${m}`);
  }
  assert.deepEqual(lh.stronyGrupy(strony.slice(0, 3), { n: 2, m: 2 }).map((s) => s.plik), ['s1.html']);
});

test('lighthouse: błędne pola konfiguracji dają czytelne błędy', () => {
  const przypadki = [
    [(k) => { k.wersja = 'latest'; }, /„wersja” musi być dokładną wersją/],
    [(k) => { k.wersja = '^13.6.0'; }, /„wersja” musi być dokładną wersją/],
    [(k) => { delete k.host; }, /„host” musi być zwykłą nazwą hosta/],
    [(k) => { k.host = 'https://revagy.pl'; }, /„host” musi być zwykłą nazwą hosta/],
    [(k) => { k.host = 'revagy.pl:443'; }, /„host” musi być zwykłą nazwą hosta/],
    [(k) => { k.host = 'Revagy.PL'; }, /„host” musi być zwykłą nazwą hosta/],
    [(k) => { k.host = '127.0.0.1'; }, /„host” musi być zwykłą nazwą hosta/],
    [(k) => { k.host = 'revagy.pl/finanse'; }, /„host” musi być zwykłą nazwą hosta/],
    [(k) => { k.przebiegi = 0; }, /„przebiegi” musi być liczbą całkowitą/],
    [(k) => { k.przebiegi = 2.5; }, /„przebiegi” musi być liczbą całkowitą/],
    [(k) => { k.strony = []; }, /„strony” musi być niepustą listą/],
    [(k) => { k.progi = {}; }, /nieznane pole „progi”/],
    [(k) => { k.opis = 5; }, /„opis” musi być tekstem/],
    [(k) => { k.strony[0].plik = '../etc/passwd.html'; }, /strony\[0\]\.plik musi być względną ścieżką/],
    [(k) => { k.strony[0].plik = '/finanse.html'; }, /strony\[0\]\.plik musi być względną ścieżką/],
    [(k) => { k.strony[0].plik = 'finanse.css'; }, /strony\[0\]\.plik musi być względną ścieżką/],
    [(k) => { k.strony.push({ ...k.strony[0] }); }, /strony\[1\]\.plik „finanse\.html” jest na liście drugi raz/],
    [(k) => { k.strony[0].progi = {}; }, /strony\[0\]\.progi musi być niepustym obiektem/],
    [(k) => { k.strony[0].progi.pwa = 90; }, /nieznana kategoria „pwa”/],
    [(k) => { k.strony[0].progi.seo = 101; }, /strony\[0\]\.progi\.seo musi być liczbą całkowitą od 0 do 100/],
    [(k) => { k.strony[0].progi.performance = '90'; }, /progi\.performance musi być liczbą całkowitą/],
    [(k) => { k.strony[0].adres = 'x'; }, /strony\[0\]: nieznane pole „adres”/],
  ];
  for (const [zmien, wzor] of przypadki) {
    const k = dobra();
    zmien(k);
    const bledy = lh.sprawdzKonfiguracje(k);
    assert.ok(bledy.some((b) => wzor.test(b)), `${wzor}: ${JSON.stringify(bledy)}`);
  }
  assert.deepEqual(lh.sprawdzKonfiguracje([]), ['konfiguracja musi być obiektem JSON']);
});

test('lighthouse: zły JSON konfiguracji to błąd uruchomienia z nazwą pliku', () => {
  const dir = tmp('revagy-lh-konfig-');
  const p = zapisz(dir, 'lh.json', '{ "wersja": ');
  assert.throws(() => lh.wczytajKonfiguracje(p), /nie jest poprawnym JSON/);
});

/* ---------- mediana i progi ---------- */

test('lighthouse: mediana', () => {
  assert.equal(lh.mediana([90]), 90);
  assert.equal(lh.mediana([95, 80, 90]), 90);
  assert.equal(lh.mediana([100, 70, 90, 80]), 85);
  assert.equal(lh.mediana([88, 88, 92]), 88);
  assert.throws(() => lh.mediana([]));
});

function raport({ performance, accessibility, seo, bp = 1 }, audyty = {}) {
  const audits = {
    'errors-in-console': { title: 'Brak błędów w konsoli', score: 1, scoreDisplayMode: 'binary' },
    'color-contrast': { title: 'Kontrast kolorów', score: 1, scoreDisplayMode: 'binary' },
    'image-alt': { title: 'Obrazy mają alt', score: 1, scoreDisplayMode: 'binary' },
    'aria-allowed-attr': { title: 'Atrybuty ARIA', score: null, scoreDisplayMode: 'notApplicable' },
    'meta-description': { title: 'Opis meta', score: 1, scoreDisplayMode: 'binary' },
    'structured-data': { title: 'Dane strukturalne', score: null, scoreDisplayMode: 'manual' },
  };
  for (const [id, score] of Object.entries(audyty)) audits[id] = { ...audits[id], score };
  return {
    lighthouseVersion: '13.6.0',
    categories: {
      performance: { score: performance, auditRefs: [] },
      accessibility: { score: accessibility, auditRefs: [{ id: 'color-contrast', weight: 7 }, { id: 'image-alt', weight: 10 }, { id: 'aria-allowed-attr', weight: 10 }] },
      'best-practices': { score: bp, auditRefs: [{ id: 'errors-in-console', weight: 1 }] },
      seo: { score: seo, auditRefs: [{ id: 'meta-description', weight: 1 }, { id: 'structured-data', weight: 0 }] },
    },
    audits,
  };
}

test('lighthouse: wyniki kategorii są zaokrąglane do 0–100, brak wyniku to błąd', () => {
  assert.deepEqual(lh.wynikiKategorii(raport({ performance: 0.894, accessibility: 0.955, seo: 1 })), { performance: 89, accessibility: 96, 'best-practices': 100, seo: 100 });
  assert.throws(() => lh.wynikiKategorii(raport({ performance: null, accessibility: 1, seo: 1 })), /kategorii performance/);
  const zBledem = { ...raport({ performance: 1, accessibility: 1, seo: 1 }), runtimeError: { code: 'NO_FCP', message: 'brak FCP' } };
  assert.throws(() => lh.wynikiKategorii(zBledem), /NO_FCP/);
});

test('lighthouse: ocena progów na medianie każdej kategorii osobno', () => {
  const strona = dobra().strony[0];
  const ok = lh.ocenStrone(strona, [
    raport({ performance: 0.85, accessibility: 0.96, seo: 1 }),
    raport({ performance: 0.93, accessibility: 0.95, seo: 1 }),
    raport({ performance: 0.91, accessibility: 0.99, seo: 0.9 }),
  ]);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.kategorie.performance, { wyniki: [85, 93, 91], mediana: 91, prog: 90, ok: true });
  assert.equal(ok.kategorie.seo.mediana, 100);

  const nie = lh.ocenStrone(strona, [
    raport({ performance: 0.95, accessibility: 0.9, seo: 1 }, { 'color-contrast': 0 }),
    raport({ performance: 0.95, accessibility: 0.94, seo: 1 }, { 'color-contrast': 0, 'image-alt': 0 }),
    raport({ performance: 0.95, accessibility: 0.97, seo: 1 }),
  ]);
  assert.equal(nie.ok, false);
  assert.equal(nie.kategorie.accessibility.mediana, 94);
  assert.equal(nie.kategorie.accessibility.ok, false);
  assert.equal(nie.kategorie.performance.ok, true);
  // Audyty z przebiegu medianowego (2.), bez audytów „notApplicable” i „manual”.
  assert.equal(nie.audyty.accessibility.przebieg, 2);
  assert.deepEqual(nie.audyty.accessibility.lista.map((a) => a.id), ['color-contrast', 'image-alt']);
  assert.equal(nie.audyty.accessibility.lista[0].tytul, 'Kontrast kolorów');
  assert.deepEqual(nie.audyty.seo.lista, []);
});

test('lighthouse: best-practices (#357) z progiem zatrzymuje i pokazuje audyty, bez progu nie', () => {
  const zle = [0.8, 0.8, 0.8].map((bp) => raport({ performance: 1, accessibility: 1, seo: 1, bp }, { 'errors-in-console': 0 }));
  const zProgiem = lh.ocenStrone({ plik: 'a.html', progi: { 'best-practices': 90 } }, zle);
  assert.equal(zProgiem.ok, false);
  assert.equal(zProgiem.kategorie['best-practices'].mediana, 80);
  assert.deepEqual(zProgiem.audyty['best-practices'].lista.map((a) => a.id), ['errors-in-console']);
  assert.equal(lh.ocenStrone({ plik: 'a.html', progi: { seo: 90 } }, zle).ok, true);
  assert.throws(() => lh.wynikiKategorii(raport({ performance: 1, accessibility: 1, seo: 1, bp: null })), /kategorii best-practices/);
});

test('lighthouse: awaria przeglądarki (#335) rozpoznana, wynik strony i limit czasu nie', () => {
  const bezRaportu = (err) => lh.awariaPrzegladarki({ kod: 1, err, out: '' }, null);
  assert.equal(bezRaportu('Runtime error encountered: Protocol error (Target.attachToTarget): Session with given id not found.'), true);
  assert.equal(bezRaportu('Error: Target closed'), true);
  assert.equal(bezRaportu('Unable to connect to Chrome'), true);
  assert.equal(bezRaportu('Chrome się nie uruchomił'), false);
  assert.equal(lh.awariaPrzegladarki({ kod: null, err: 'Session with given id not found\n[przekroczony limit 300 s]' }, null), false);
  const zBledem = (code) => lh.awariaPrzegladarki({ kod: 0, err: '' }, { lhr: { runtimeError: { code, message: '' } } });
  assert.equal(zBledem('PROTOCOL_TIMEOUT'), true);
  assert.equal(zBledem('NO_FCP'), false);
  // Raport z wynikami to wynik strony; raport częściowy bez wyników z komunikatem awarii to awaria.
  assert.equal(lh.awariaPrzegladarki({ kod: 0, err: 'Session with given id not found' }, { lhr: raport({ performance: 1, accessibility: 1, seo: 1 }) }), false);
  assert.equal(lh.awariaPrzegladarki({ kod: 1, err: 'Session with given id not found' }, { lhr: { categories: {} } }), true);
  assert.equal(lh.awariaPrzegladarki({ kod: 1, err: 'inny błąd' }, { lhr: { categories: {} } }), false);
  assert.equal(lh.PONOWIENIA_AWARII, 2);
});

test('lighthouse: kategoria bez progu nie zatrzymuje, przy parzystej liczbie przebiegów audyty z ostatniego', () => {
  const r = lh.ocenStrone({ plik: 'a.html', progi: { seo: 90 } }, [
    raport({ performance: 0.1, accessibility: 0.8, seo: 0.9 }, { 'meta-description': 0 }),
    raport({ performance: 0.2, accessibility: 0.9, seo: 1 }),
  ]);
  assert.equal(r.ok, true);
  assert.equal(r.kategorie.performance.prog, null);
  assert.equal(r.kategorie.seo.mediana, 95);
  assert.equal(r.audyty.seo.przebieg, 2);
  assert.equal(r.audyty.accessibility.przebieg, 2);
});

test('lighthouse: polecenie domyślne i podmienione', () => {
  const lokalny = () => ({ wersja: '13.6.0', cli: '/nm/lighthouse/cli/index.js' });
  assert.deepEqual(lh.polecenieLighthouse('13.6.0', { env: {}, zainstalowany: lokalny }), [process.execPath, '/nm/lighthouse/cli/index.js']);
  assert.throws(() => lh.polecenieLighthouse('13.7.0', { env: {}, zainstalowany: lokalny }), /wersję 13\.6\.0.*wymaga 13\.7\.0/);
  assert.throws(() => lh.polecenieLighthouse('13.6.0', { env: {}, zainstalowany: () => null }), /npm ci/);
  // Polecenie podmienione nie zagląda do node_modules.
  assert.deepEqual(lh.polecenieLighthouse('9.9.9', { env: { LIGHTHOUSE_POLECENIE: 'x' }, zainstalowany: () => null }), ['x']);
  assert.deepEqual(lh.polecenieLighthouse('13.6.0', { env: { LIGHTHOUSE_POLECENIE: 'node  /x/atrapa.cjs' } }), ['node', '/x/atrapa.cjs']);
  assert.deepEqual(lh.polecenieLighthouse('13.6.0', { opcja: '["node","/a b/atrapa.cjs"]', env: { LIGHTHOUSE_POLECENIE: 'inne' } }), ['node', '/a b/atrapa.cjs']);
  assert.throws(() => lh.polecenieLighthouse('13.6.0', { opcja: '[1]', env: {} }), /tablica JSON/);
  const a = lh.argumentyLighthouse('https://revagy.pl:1/finanse.html', '/w/finanse-1', 'revagy.pl');
  assert.equal(a[0], 'https://revagy.pl:1/finanse.html');
  assert.ok(a.includes('--only-categories=performance,accessibility,best-practices,seo'));
  assert.ok(a.includes('--chrome-flags=--headless=new --no-sandbox --ignore-certificate-errors --host-resolver-rules="MAP revagy.pl 127.0.0.1"'));
  assert.ok(a.includes('--output=json') && a.includes('--output=html'));
});

/* ---------- serwer ---------- */

function pobierz(adres, { gzip = false, sciezka } = {}) {
  const u = new URL(adres);
  return new Promise((resolve, reject) => {
    http.get({
      host: u.hostname, port: u.port, path: sciezka || u.pathname,
      headers: gzip ? { 'Accept-Encoding': 'gzip, deflate, br' } : {},
    }, (res) => {
      const c = [];
      res.on('data', (d) => c.push(d));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(c) }));
    }).on('error', reject);
  });
}

function distTestowy() {
  const root = tmp('revagy-lh-dist-');
  const dist = path.join(root, 'dist');
  zapisz(dist, 'finanse.html', `<!doctype html><title>Finanse</title>${'<p>tekst</p>'.repeat(200)}`);
  zapisz(dist, '404.html', '<!doctype html><title>Nie ma</title>');
  zapisz(dist, 'index.html', '<!doctype html><title>Start</title>');
  zapisz(dist, 'assets/css/styles.css', 'body{color:red}'.repeat(50));
  zapisz(dist, 'assets/js/app.js', 'console.log(1);');
  zapisz(dist, 'site.webmanifest', '{"name":"REVAGY"}');
  zapisz(dist, 'assets/img/a.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
  zapisz(dist, 'assets/video/a.webm', Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  zapisz(dist, 'assets/fonts/a.woff2', Buffer.from('wOF2'));
  zapisz(root, 'tajne.txt', 'poza katalogiem');
  return { root, dist };
}

test('lighthouse: serwer podaje typy MIME, gzip dla tekstu, 404 i nie wychodzi poza katalog', async () => {
  const { dist } = distTestowy();
  const s = await lh.startSerwer(dist);
  try {
    assert.match(s.adres, /^http:\/\/127\.0\.0\.1:\d+$/);

    const html = await pobierz(`${s.adres}/finanse.html`, { gzip: true });
    assert.equal(html.status, 200);
    assert.equal(html.headers['content-type'], 'text/html; charset=utf-8');
    assert.equal(html.headers['content-encoding'], 'gzip');
    assert.equal(html.headers['cache-control'], 'no-cache');
    assert.match(zlib.gunzipSync(html.body).toString('utf8'), /<title>Finanse<\/title>/);
    assert.equal(Number(html.headers['content-length']), html.body.length);

    const bez = await pobierz(`${s.adres}/finanse.html`);
    assert.equal(bez.headers['content-encoding'], undefined);
    assert.match(bez.body.toString('utf8'), /<title>Finanse<\/title>/);

    const oczekiwane = {
      '/assets/css/styles.css': ['text/css; charset=utf-8', true],
      '/assets/js/app.js': ['application/javascript; charset=utf-8', true],
      '/site.webmanifest': ['application/manifest+json', true],
      '/assets/img/a.svg': ['image/svg+xml', true],
      '/assets/video/a.webm': ['video/webm', false],
      '/assets/fonts/a.woff2': ['font/woff2', false],
    };
    for (const [p, [typ, gz]] of Object.entries(oczekiwane)) {
      const r = await pobierz(`${s.adres}${p}`, { gzip: true });
      assert.equal(r.status, 200, p);
      assert.equal(r.headers['content-type'], typ, p);
      assert.equal(r.headers['content-encoding'], gz ? 'gzip' : undefined, p);
    }

    const start = await pobierz(`${s.adres}/`);
    assert.match(start.body.toString('utf8'), /<title>Start<\/title>/);

    const brak = await pobierz(`${s.adres}/nie-ma.html`);
    assert.equal(brak.status, 404);
    assert.match(brak.body.toString('utf8'), /Nie ma/);

    for (const zla of ['/../tajne.txt', '/%2e%2e/tajne.txt', '/assets/..%2f..%2ftajne.txt', '/..%5c..%5ctajne.txt']) {
      const r = await pobierz(s.adres, { sciezka: zla });
      assert.ok([403, 404].includes(r.status), `${zla}: ${r.status}`);
      assert.doesNotMatch(r.body.toString('utf8'), /poza katalogiem/, zla);
    }
    assert.equal((await pobierz(s.adres, { sciezka: '/%E0%A4%A' })).status, 400);
  } finally {
    await s.close();
  }
});

test('lighthouse: serwer odrzuca dowiązanie wskazujące poza katalog', async (t) => {
  const { root, dist } = distTestowy();
  try { fs.symlinkSync(path.join(root, 'tajne.txt'), path.join(dist, 'link.txt')); } catch { t.skip('brak dowiązań'); return; }
  const s = await lh.startSerwer(dist);
  try {
    const r = await pobierz(`${s.adres}/link.txt`);
    assert.equal(r.status, 403);
  } finally { await s.close(); }
});

test('lighthouse: serwer HTTPS pod nazwą hosta z certyfikatem samopodpisanym dla tego hosta', { skip: BEZ_OPENSSL }, async () => {
  const { dist } = distTestowy();
  const tls = lh.utworzCertyfikat('revagy.pl');
  const s = await lh.startSerwer(dist, { tls, host: 'revagy.pl' });
  try {
    assert.match(s.adres, /^https:\/\/revagy\.pl:\d+$/);
    const r = await new Promise((resolve, reject) => {
      https.get({
        host: '127.0.0.1', port: s.port, path: '/finanse.html', servername: 'revagy.pl', ca: tls.cert, // weryfikacja względem własnego certyfikatu testowego, nie wyłączona (CodeQL nr 2)
       
        headers: { Host: `revagy.pl:${s.port}`, 'Accept-Encoding': 'gzip' },
      }, (res) => {
        const san = res.socket.getPeerCertificate().subjectaltname || '';
        const c = [];
        res.on('data', (d) => c.push(d));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(c), san }));
      }).on('error', reject);
    });
    assert.equal(r.status, 200);
    assert.match(r.san, /DNS:revagy\.pl/);
    assert.equal(r.headers['content-encoding'], 'gzip');
    assert.match(zlib.gunzipSync(r.body).toString('utf8'), /<title>Finanse<\/title>/);
  } finally { await s.close(); }
});

/* ---------- pełny przebieg z atrapą ---------- */

// Atrapa Lighthouse: sprawdza adres https://revagy.pl:<port>/… i flagi Chrome z mapowaniem hosta,
// łączy się z 127.0.0.1:<port> po TLS z nagłówkiem Host, bez weryfikacji certyfikatu, i wymaga gzip
// (dowód, że serwer działa w trakcie przebiegu),
// zapisuje <output-path>.report.json i .report.html z wynikami z ATRAPA_WYNIKI dla kolejnego przebiegu.
const ATRAPA = `'use strict';
const fs = require('node:fs');
const https = require('node:https');
const args = process.argv.slice(2);
fs.appendFileSync(process.env.ATRAPA_LOG, JSON.stringify(args) + '\\n');
if (process.env.ATRAPA_TRYB === 'blad') { console.error('Chrome się nie uruchomił'); process.exit(1); }
const adres = args.find((a) => !a.startsWith('--'));
const baza = args.find((a) => a.startsWith('--output-path=')).slice('--output-path='.length);
// #335: awaria przeglądarki raz na przebieg (znacznik obok raportu) albo zawsze; częściowy raport ma zniknąć.
const AWARIA = 'Protocol error (Target.attachToTarget): Session with given id not found.';
if (process.env.ATRAPA_TRYB === 'awaria-zawsze') { console.error(AWARIA); process.exit(1); }
if (process.env.ATRAPA_TRYB === 'awaria-raz' && !fs.existsSync(baza + '-awaria')) {
  fs.writeFileSync(baza + '-awaria', '1');
  fs.writeFileSync(baza + '.report.json', '{"categories":{}}');
  console.error(AWARIA);
  process.exit(1);
}
const n = Number(baza.match(/-(\\d+)$/)[1]);
const u = new URL(adres);
const flagi = '--chrome-flags=--headless=new --no-sandbox --ignore-certificate-errors --host-resolver-rules="MAP revagy.pl 127.0.0.1"';
if (u.protocol !== 'https:' || u.hostname !== 'revagy.pl' || !u.port) { console.error('zły adres ' + adres); process.exit(5); }
if (!args.includes(flagi)) { console.error('brak flag Chrome z mapowaniem hosta'); process.exit(6); }
const w = JSON.parse(process.env.ATRAPA_WYNIKI)[n - 1];
https.get({
  host: '127.0.0.1', port: u.port, path: u.pathname, servername: u.hostname, rejectUnauthorized: false,
  headers: { Host: u.host, 'Accept-Encoding': 'gzip' },
}, (res) => {
  res.resume();
  res.on('end', () => {
    if (res.statusCode !== 200 || res.headers['content-encoding'] !== 'gzip') { console.error('zła odpowiedź ' + res.statusCode); process.exit(3); }
    const lhr = {
      lighthouseVersion: '13.6.0', requestedUrl: adres,
      categories: {
        performance: { score: w.performance, auditRefs: [] },
        accessibility: { score: w.accessibility, auditRefs: [{ id: 'color-contrast', weight: 7 }] },
        'best-practices': { score: w['best-practices'] === undefined ? 1 : w['best-practices'], auditRefs: [] },
        seo: { score: w.seo, auditRefs: [{ id: 'meta-description', weight: 1 }] },
      },
      audits: {
        'color-contrast': { title: 'Kontrast kolorów', score: w.accessibility < 1 ? 0 : 1, scoreDisplayMode: 'binary' },
        'meta-description': { title: 'Opis meta', score: 1, scoreDisplayMode: 'binary' },
      },
    };
    fs.writeFileSync(baza + '.report.json', JSON.stringify(lhr));
    fs.writeFileSync(baza + '.report.html', '<!doctype html><title>raport</title>');
  });
}).on('error', (e) => { console.error(e.message); process.exit(4); });
`;

function przygotuj(wyniki, { tryb } = {}) {
  const { root, dist } = distTestowy();
  const atrapa = zapisz(root, 'atrapa.cjs', ATRAPA);
  const konfig = zapisz(root, 'lh.json', dobra());
  const wynikiDir = path.join(root, 'wyniki');
  const log = path.join(root, 'log.txt');
  const summary = path.join(root, 'summary.md');
  const env = {
    LIGHTHOUSE_POLECENIE: JSON.stringify([process.execPath, atrapa]),
    ATRAPA_LOG: log,
    ATRAPA_WYNIKI: JSON.stringify(wyniki),
    GITHUB_STEP_SUMMARY: summary,
    ...(tryb ? { ATRAPA_TRYB: tryb } : {}),
  };
  const run = (extra = []) => uruchom([SKRYPT, dist, `--wyniki=${wynikiDir}`, `--konfig=${konfig}`, ...extra], { env });
  return { root, dist, wynikiDir, log, summary, konfig, run };
}

const wywolania = (log) => fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));

test('lighthouse: przebieg z atrapą, progi spełnione — kod 0, raporty, wynik.json, wynik.md i podsumowanie joba', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([
    { performance: 0.91, accessibility: 1, seo: 1 },
    { performance: 0.97, accessibility: 1, seo: 1 },
    { performance: 0.88, accessibility: 1, seo: 1 },
  ]);
  const r = p.run();
  assert.equal(r.kod, 0, r.out + r.err);
  assert.match(r.out, /OK: wszystkie progi spełnione/);

  const w = wywolania(p.log);
  assert.equal(w.length, 3);
  assert.match(w[0][0], /^https:\/\/revagy\.pl:\d+\/finanse\.html$/);
  assert.ok(w[0].includes('--chrome-flags=--headless=new --no-sandbox --ignore-certificate-errors --host-resolver-rules="MAP revagy.pl 127.0.0.1"'));
  assert.ok(w[0].includes('--quiet'));

  for (let n = 1; n <= 3; n++) {
    assert.ok(fs.existsSync(path.join(p.wynikiDir, `finanse-${n}.report.json`)));
    assert.ok(fs.existsSync(path.join(p.wynikiDir, `finanse-${n}.report.html`)));
  }
  const wynik = JSON.parse(fs.readFileSync(path.join(p.wynikiDir, 'wynik.json'), 'utf8'));
  assert.equal(wynik.kod, 0);
  assert.equal(wynik.ok, true);
  assert.equal(wynik.wersja, '13.6.0');
  assert.deepEqual(wynik.strony[0].kategorie.performance, { wyniki: [91, 97, 88], mediana: 91, prog: 90, ok: true });
  const md = fs.readFileSync(path.join(p.wynikiDir, 'wynik.md'), 'utf8');
  assert.match(md, /\| `finanse\.html` \| 91 \/ 90 \| 100 \/ 95 \| 100 \(bez progu\) \| 100 \/ 100 \| OK \|/);
  assert.match(md, /pod nazwą hosta produkcji \(`revagy\.pl`\).*Nie jest to pomiar produkcji/);
  assert.equal(fs.readFileSync(p.summary, 'utf8').trim(), md.trim());
});

test('lighthouse: przebieg z atrapą, próg niespełniony — kod 1 i lista audytów do poprawy', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([
    { performance: 0.95, accessibility: 0.9, seo: 1 },
    { performance: 0.95, accessibility: 0.93, seo: 1 },
    { performance: 0.95, accessibility: 0.99, seo: 1 },
  ]);
  const r = p.run();
  assert.equal(r.kod, 1, r.out + r.err);
  assert.match(r.err, /PRÓG NIESPEŁNIONY/);
  assert.match(r.out, /Dostępność\s+mediana\s+93\s+próg\s+95/);
  assert.match(r.out, /niezaliczony audyt Dostępność: color-contrast \(Kontrast kolorów\)/);
  const wynik = JSON.parse(fs.readFileSync(path.join(p.wynikiDir, 'wynik.json'), 'utf8'));
  assert.equal(wynik.kod, 1);
  assert.equal(wynik.strony[0].kategorie.accessibility.ok, false);
  assert.deepEqual(wynik.strony[0].audyty.accessibility.lista, [{ id: 'color-contrast', tytul: 'Kontrast kolorów' }]);
  const md = fs.readFileSync(path.join(p.wynikiDir, 'wynik.md'), 'utf8');
  assert.match(md, /PONIŻEJ PROGU/);
  assert.match(md, /- `color-contrast`: Kontrast kolorów/);
});

test('lighthouse: przebieg z atrapą — opcje --grupa i --zestaw w wyniku; zła opcja to kod 2 (#356)', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([
    { performance: 0.95, accessibility: 1, seo: 1 },
    { performance: 0.95, accessibility: 1, seo: 1 },
    { performance: 0.95, accessibility: 1, seo: 1 },
  ]);
  const pusta = p.run(['--grupa=2/2']);
  assert.equal(pusta.kod, 0, pusta.out + pusta.err);
  assert.equal(fs.existsSync(p.log), false, 'jedyna strona należy do grupy 1/2');
  const g1 = p.run(['--grupa=1/2', '--zestaw=pelny']);
  assert.equal(g1.kod, 0, g1.out + g1.err);
  assert.equal(wywolania(p.log).length, 3);
  const wynik = JSON.parse(fs.readFileSync(path.join(p.wynikiDir, 'wynik.json'), 'utf8'));
  assert.equal(wynik.grupa, '1/2');
  assert.equal(wynik.zestaw, 'pelny');
  assert.match(fs.readFileSync(path.join(p.wynikiDir, 'wynik.md'), 'utf8'), /Zestaw stron: pełny, grupa 1\/2\./);
  const zla = p.run(['--grupa=3/2']);
  assert.equal(zla.kod, 2);
  assert.match(zla.err, /zła grupa „3\/2”/);
  const brak = p.run(['--zmienione=/nie/ma/takiego/pliku']);
  assert.equal(brak.kod, 2);
  assert.match(brak.err, /listy zmienionych plików/);
});

test('lighthouse: Lighthouse bez raportu — kod 2, opis błędu i wynik.json z błędem', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([], { tryb: 'blad' });
  const r = p.run();
  assert.equal(r.kod, 2, r.out + r.err);
  assert.match(r.err, /BŁĄD URUCHOMIENIA: Lighthouse nie zwrócił raportu dla finanse\.html \(przebieg 1, kod 1\)/);
  assert.match(r.err, /Chrome się nie uruchomił/);
  const wynik = JSON.parse(fs.readFileSync(path.join(p.wynikiDir, 'wynik.json'), 'utf8'));
  assert.equal(wynik.kod, 2);
  assert.match(wynik.blad, /nie zwrócił raportu/);
  assert.match(fs.readFileSync(p.summary, 'utf8'), /Błąd uruchomienia/);
});

test('lighthouse: awaria przeglądarki (#335) — przebieg ponowiony, wynik z ponowienia', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([
    { performance: 0.91, accessibility: 1, seo: 1 },
    { performance: 0.91, accessibility: 1, seo: 1 },
    { performance: 0.91, accessibility: 1, seo: 1 },
  ], { tryb: 'awaria-raz' });
  const r = p.run();
  assert.equal(r.kod, 0, r.out + r.err);
  assert.match(r.out, /finanse\.html: przebieg 1, awaria przeglądarki, ponowienie 1 z 2/);
  // 3 przebiegi, każdy raz padł i raz się udał.
  assert.equal(wywolania(p.log).length, 6);
  assert.equal(JSON.parse(fs.readFileSync(path.join(p.wynikiDir, 'wynik.json'), 'utf8')).ponowienia, 3);
});

test('lighthouse: awaria przeglądarki (#335) za każdym razem — 2 ponowienia, potem kod 2', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([], { tryb: 'awaria-zawsze' });
  const r = p.run();
  assert.equal(r.kod, 2, r.out + r.err);
  assert.equal(wywolania(p.log).length, 3);
  assert.match(r.err, /nie zwrócił raportu dla finanse\.html \(przebieg 1, kod 1\)/);
  assert.match(r.err, /Session with given id not found/);
});

test('lighthouse: brak strony w dist, zła konfiguracja i brak argumentu — kod 2, bez uruchamiania Lighthouse', () => {
  const p = przygotuj([]);
  fs.rmSync(path.join(p.dist, 'finanse.html'));
  const r = p.run();
  assert.equal(r.kod, 2, r.out + r.err);
  assert.match(r.err, /brak plików w .*: finanse\.html/);
  assert.equal(fs.existsSync(p.log), false);

  zapisz(p.root, 'lh.json', { ...dobra(), przebiegi: 0 });
  const zla = p.run();
  assert.equal(zla.kod, 2);
  assert.match(zla.err, /błędna konfiguracja .*\n\s+- „przebiegi” musi być liczbą całkowitą/);
  assert.match(fs.readFileSync(path.join(p.wynikiDir, 'wynik.json'), 'utf8'), /"kod": 2/);

  const bez = uruchom([SKRYPT]);
  assert.equal(bez.kod, 2);
  assert.match(bez.err, /Użycie/);
});

test('lighthouse: nieistniejące polecenie Lighthouse — kod 2', { skip: BEZ_OPENSSL }, () => {
  const p = przygotuj([]);
  const r = uruchom([SKRYPT, p.dist, `--wyniki=${p.wynikiDir}`, `--konfig=${p.konfig}`, '--polecenie=/nie/ma/takiego-polecenia']);
  assert.equal(r.kod, 2, r.out + r.err);
  assert.match(r.err, /nie da się uruchomić \(spawn \/nie\/ma\/takiego-polecenia ENOENT\)/);
});

test('lighthouse: brak programu openssl — kod 2 z czytelnym komunikatem, bez uruchamiania Lighthouse', () => {
  const p = przygotuj([]);
  const pusty = tmp('revagy-lh-path-');
  const r = uruchom([SKRYPT, p.dist, `--wyniki=${p.wynikiDir}`, `--konfig=${p.konfig}`], {
    env: { PATH: pusty, LIGHTHOUSE_POLECENIE: JSON.stringify([process.execPath, path.join(p.root, 'atrapa.cjs')]), ATRAPA_LOG: p.log },
  });
  assert.equal(r.kod, 2, r.out + r.err);
  assert.match(r.err, /brak programu openssl/);
  assert.equal(fs.existsSync(p.log), false);
});

test('lighthouse: wersja w lockfile = wersja w tools/lighthouse.json (#105)', () => {
  const root = path.join(TOOLS, '..');
  const konfig = JSON.parse(fs.readFileSync(path.join(TOOLS, 'lighthouse.json'), 'utf8'));
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  assert.equal(pkg.devDependencies.lighthouse, konfig.wersja, 'package.json: lighthouse przypięty dokładnie do wersji z konfiguracji');
  assert.equal(lock.packages['node_modules/lighthouse'].version, konfig.wersja, 'package-lock.json: ta sama wersja');
});
