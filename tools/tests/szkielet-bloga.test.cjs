'use strict';
/* Szkielet bloga /wiedza/ (T-20261204-005, PR 1b).
   1. Reguły kolekcji (src/lib/wiedza/kolekcja.mjs) i klastry (src/lib/wiedza/klastry.mjs) na danych testowych.
   2. Build ze szkicami (REVAGY_SZKICE=1, osobny katalog tymczasowy): listing, huby, wpisy i strona o redakcji powstają,
      noindex tam, gdzie wynika ze stanu kolekcji (szkic; listing i redakcja bez opublikowanych wpisów; hub poniżej
      progu), okruszki 2–4-poziomowe 1:1 z BreadcrumbList, adresy od /, jeden blok JSON-LD.
   3. Produkcyjny dist/ (jeśli zbudowany): żadnej strony /wiedza* i żadnego szkicu, dopóki wszystkie wpisy są szkicami.
   Kontrole szczegółowe treści i wyglądu (strażnicy) dokłada karta 009. */
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { sprawdzOkruszkiSsr } = require('../lib/smoke.cjs');
const { adresyWzgledne } = require('../validate-dist.cjs');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

const wpis = (id, d = {}) => ({
  id,
  body: 'Słowo '.repeat(10),
  data: {
    tytul: `Tytuł ${id}`, opis: 'x'.repeat(120), lead: 'Lead.', klaster: 'finanse', usluga: '/finanse.html',
    powiazane: [], datePublished: '2026-12-01', dateModified: '2026-12-02', fraza: 'f', intencja: 'informacyjna',
    teza: { liczba: '1', opis: 'o' }, temaPrawny: false, filar: false, szkic: false, ...d,
  },
});
const trzy = (d = {}) => [
  wpis('a', { powiazane: ['b', 'c'], ...d }),
  wpis('b', { powiazane: ['a', 'c'] }),
  wpis('c', { powiazane: ['a', 'b'] }),
];

test('poradnikiUslugi: wpisy klastra usługi, najpierw z tą usługą i filar, bez szkiców, najwyżej 3 (T-20261204-011)', async () => {
  const { poradnikiUslugi } = await imp('src/lib/wiedza/kolekcja.mjs');
  const integracje = { klaster: 'integracje-i-agenci-ai' };
  const lista = [
    wpis('agent', { ...integracje, usluga: '/agenci-ai.html', datePublished: '2026-12-05' }),
    wpis('stary', { ...integracje, usluga: '/integracja-systemow.html', datePublished: '2026-11-01' }),
    wpis('nowy', { ...integracje, usluga: '/integracja-systemow.html', datePublished: '2026-12-03' }),
    wpis('filar', { ...integracje, usluga: '/agenci-ai.html', datePublished: '2026-10-01', filar: true }),
    wpis('szkic', { ...integracje, usluga: '/integracja-systemow.html', szkic: true, datePublished: '2026-12-06' }),
    wpis('finanse'),
  ];
  assert.deepEqual(poradnikiUslugi(lista, '/integracja-systemow.html').map((w) => w.id), ['nowy', 'stary', 'filar']);
  assert.deepEqual(poradnikiUslugi(lista, '/agenci-ai.html').map((w) => w.id), ['filar', 'agent', 'nowy']);
  assert.deepEqual(poradnikiUslugi(lista, '/finanse.html').map((w) => w.id), ['finanse']);
  assert.deepEqual(poradnikiUslugi(lista, '/sprzedaz.html'), []);
});

test('klastry: 7 klastrów (P-1 = A), unikalne slugi, usługi z menu, opisy hubów 110–160 znaków', async () => {
  const k = await imp('src/lib/wiedza/klastry.mjs');
  const { GRUPY } = await imp('src/config/nawigacja.mjs');
  const zMenu = new Set(GRUPY.flatMap((g) => g.linki.map((l) => l.href)));
  assert.equal(k.KLASTRY.length, 7);
  assert.equal(new Set(k.SLUGI_KLASTROW).size, 7);
  assert.ok(k.SLUGI_KLASTROW.includes('automatyzacja-procesow'));
  assert.deepEqual(k.klasterPoSlugu('automatyzacja-procesow').uslugi, ['/dla-firm.html']);
  for (const x of k.KLASTRY) {
    for (const u of x.uslugi) assert.ok(zMenu.has(u), `${x.slug}: usługa ${u} spoza menu`);
    const o = k.opisHuba(x);
    assert.ok(o && o.length >= 110 && o.length <= 160, `${x.slug}: opis huba ma ${o && o.length} znaków`);
    assert.ok(k.tytulHuba(x).length <= 60, `${x.slug}: tytuł huba za długi`);
    assert.ok(x.wstep.trim() && x.przycisk.trim() && x.temat.trim());
    assert.doesNotMatch(`${x.wstep} ${o}`, /\d/, `${x.slug}: liczba w tekście huba (rejestr twierdzeń)`);
  }
  assert.equal(k.naglowekHuba(k.klasterPoSlugu('dane-i-bezpieczenstwo')), 'Dane i bezpieczeństwo: RODO, dostęp do danych');
  assert.equal(k.naglowekHuba(k.klasterPoSlugu('finanse')), 'Finanse: faktury, KSeF, windykacja');
});

test('kolekcja: poprawny zestaw bez błędów; stan bloga, indeksowanie hubu od 3 opublikowanych wpisów', async () => {
  const { sprawdzWpisy, stanBloga } = await imp('src/lib/wiedza/kolekcja.mjs');
  assert.deepEqual(sprawdzWpisy(trzy()), []);
  const s = stanBloga(trzy());
  assert.equal(s.wlaczony, true);
  assert.equal(s.indeksowany, true);
  assert.equal(s.klastry.find((k) => k.slug === 'finanse').indeksowany, true);
  const dwa = stanBloga([wpis('a', { powiazane: ['b', 'c'] }), wpis('b', { powiazane: ['a', 'c'] }), wpis('c', { powiazane: ['a', 'b'], klaster: 'sprzedaz', usluga: '/sprzedaz.html' })]);
  assert.equal(dwa.klastry.find((k) => k.slug === 'finanse').indeksowany, false);
  assert.equal(dwa.aktualizacja, '2026-12-02');
});

test('kolekcja: same szkice — produkcja bez stron bloga, podgląd ze szkicami z noindex', async () => {
  const { stanBloga, trybSzkicow } = await imp('src/lib/wiedza/kolekcja.mjs');
  const szkice = trzy().map((w) => ({ ...w, data: { ...w.data, szkic: true } }));
  assert.equal(stanBloga(szkice).wlaczony, false);
  const podglad = stanBloga(szkice, { szkice: true });
  assert.equal(podglad.wlaczony, true);
  assert.equal(podglad.indeksowany, false);
  assert.equal(trybSzkicow({ REVAGY_SZKICE: '1' }), true);
  assert.equal(trybSzkicow({}), false);
  assert.equal(trybSzkicow({}, true), true);
});

test('kolekcja: błędne wpisy zatrzymują build', async () => {
  const { sprawdzWpisy, stanBloga } = await imp('src/lib/wiedza/kolekcja.mjs');
  const bledy = (lista, opcje) => sprawdzWpisy(lista, opcje).join('\n');
  assert.match(bledy([wpis('Ząb', { powiazane: ['b', 'c'] }), ...trzy().slice(1)]), /slug musi mieć/);
  assert.match(bledy([wpis('finanse', { powiazane: ['b', 'c'] }), ...trzy().slice(1)]), /zajęty przez inną stronę bloga/);
  assert.match(bledy(trzy({ dateModified: '2026-11-30' })), /dateModified .* wcześniejsza/);
  assert.match(bledy(trzy({ datePublished: '2026-02-31' })), /datePublished/);
  assert.match(bledy(trzy({ usluga: '/sprzedaz.html' })), /nie należy do klastra/);
  assert.match(bledy(trzy({ powiazane: ['b', 'x'] })), /nieistniejący wpis „x”/);
  assert.match(bledy(trzy({ powiazane: ['a', 'b'] })), /wskazuje sam wpis/);
  assert.match(bledy(trzy({ powiazane: ['b', 'b'] })), /powtórzony wpis/);
  assert.match(bledy(trzy({ temaPrawny: true })), /temat prawny wymaga pola „zrodla”/);
  assert.match(bledy(trzy({ tytul: 'T'.repeat(55) })), /<title> .* znaków/);
  const filary = trzy().map((w) => ({ ...w, data: { ...w.data, filar: true } }));
  assert.match(bledy(filary), /drugi tekst filarowy/);
  const zeSzkicem = trzy();
  zeSzkicem[1].data.szkic = true;
  assert.match(bledy(zeSzkicem), /opublikowany wpis wskazuje w „powiazane” szkic „b”/);
  assert.throws(() => stanBloga(trzy({ powiazane: ['b', 'x'] })), /Kolekcja „wiedza”: 1 błąd/);
});

test('kolekcja: czas czytania (słowa / 200, w górę) i odmiana „artykuł”', async () => {
  const { czasCzytania, liczbaSlow, artykuly } = await imp('src/lib/wiedza/kolekcja.mjs');
  assert.equal(liczbaSlow('Faktura kosztowa w KSeF, 14 dni roboczych.'), 7);
  assert.equal(czasCzytania(''), 1);
  assert.equal(czasCzytania('słowo '.repeat(201)), 2);
  assert.deepEqual([1, 2, 4, 5, 12, 22, 25].map(artykuly), ['1 artykuł', '2 artykuły', '4 artykuły', '5 artykułów', '12 artykułów', '22 artykuły', '25 artykułów']);
});

// ---------- Build ze szkicami ----------
const maAstro = fs.existsSync(path.join(ROOT, 'node_modules', 'astro', 'package.json'));
let podglad = null;
function zbudujPodglad() {
  if (podglad) return podglad;
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-szkice-'));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', out], {
    cwd: ROOT, env: { ...process.env, REVAGY_SZKICE: '1' }, encoding: 'utf8', timeout: 240000,
  });
  podglad = { out, status: r.status, log: `${r.stdout}\n${r.stderr}` };
  return podglad;
}

// Oczekiwany noindex w podglądzie ze stanu kolekcji (te same reguły co stanBloga): działa przy samych szkicach
// i po pierwszym opublikowanym wpisie (zgłoszenie koordynatora 05.12.2026: test nie może zakładać samych szkiców).
function stanTresci() {
  const katalog = path.join(ROOT, 'src', 'content', 'wiedza');
  return fs.readdirSync(katalog).filter((f) => f.endsWith('.md')).map((f) => {
    const txt = fs.readFileSync(path.join(katalog, f), 'utf8');
    const naglowek = txt.slice(0, txt.indexOf('\n---', 4) + 1);
    return {
      plik: `wiedza/${f.replace(/\.md$/, '.html')}`,
      szkic: /\nszkic:\s*true\s*\n/.test(naglowek),
      klaster: ((naglowek.match(/\nklaster:\s*(\S+)/) || [])[1]) || '',
    };
  });
}

test('build ze szkicami: strony bloga z noindex wg stanu kolekcji, okruszki 1:1 z BreadcrumbList, adresy od /', { skip: pominBezBuildu(!maAstro, 'brak node_modules/astro'), timeout: 300000 }, async () => {
  const { out, status, log } = zbudujPodglad();
  try {
    assert.equal(status, 0, log.slice(-3000));
    const { KLASTRY } = await imp('src/lib/wiedza/klastry.mjs');
    const { PROG_HUBA } = await imp('src/lib/wiedza/kolekcja.mjs');
    // Tylko strony HTML (po pierwszym opublikowanym wpisie w katalogu są też lustra .md i rss.xml).
    const pliki = ['wiedza.html', ...fs.readdirSync(path.join(out, 'wiedza')).filter((f) => f.endsWith('.html')).map((f) => `wiedza/${f}`)].sort();
    const tresc = stanTresci();
    const wpisy = tresc.map((t) => t.plik);
    const opublikowane = tresc.filter((t) => !t.szkic);
    const noindex = new Set([
      ...tresc.filter((t) => t.szkic).map((t) => t.plik),
      ...(opublikowane.length ? [] : ['wiedza.html', 'wiedza/jak-powstaja-materialy.html', 'wiedza/zespol-revagy.html']),
      ...KLASTRY.filter((k) => opublikowane.filter((t) => t.klaster === k.slug).length < PROG_HUBA).map((k) => `wiedza/${k.slug}.html`),
    ]);
    for (const w of wpisy) assert.ok(pliki.includes(w), `brak strony ${w}`);
    assert.ok(pliki.includes('wiedza/jak-powstaja-materialy.html'), 'brak strony o redakcji');
    assert.ok(pliki.includes('wiedza/zespol-revagy.html'), 'brak strony zespołu');
    const huby = pliki.filter((p) => KLASTRY.some((k) => p === `wiedza/${k.slug}.html`));
    assert.ok(huby.length >= 1, 'brak hubu');
    const poziomy = { 'wiedza.html': 2, 'wiedza/jak-powstaja-materialy.html': 3, 'wiedza/zespol-revagy.html': 3 };
    for (const h of huby) poziomy[h] = 3;
    for (const w of wpisy) poziomy[w] = 4;
    for (const plik of pliki) {
      const html = fs.readFileSync(path.join(out, plik), 'utf8');
      if (noindex.has(plik)) assert.match(html, /<meta name="robots" content="noindex">/, `${plik}: strona bez noindex, a powinna go mieć`);
      else assert.doesNotMatch(html, /<meta name="robots"/, `${plik}: noindex na stronie, która powinna być indeksowana`);
      assert.match(html, new RegExp(`<link rel="canonical" href="https://revagy\\.pl/${plik.replace(/[.]/g, '\\.')}">`), `${plik}: adres kanoniczny`);
      assert.equal((html.match(/<script type="application\/ld\+json">/g) || []).length, 1, `${plik}: jeden blok JSON-LD`);
      assert.equal((html.match(/<h1\b/g) || []).length, 1, `${plik}: jeden h1`);
      assert.deepEqual(adresyWzgledne(html), [], `${plik}: adresy względne`);
      assert.deepEqual(sprawdzOkruszkiSsr(html, { plik }), [], `${plik}: okruszki`);
      const okruszki = html.slice(html.indexOf('<nav class="okruszki'), html.indexOf('</nav>', html.indexOf('<nav class="okruszki')));
      assert.equal((okruszki.match(/<li>/g) || []).length, poziomy[plik], `${plik}: liczba poziomów okruszków`);
    }
    // Wpis: odnośniki do huba, listingu (okruszki), usługi i 2–3 powiązanych wpisów; pytania = FAQPage.
    const filar = fs.readFileSync(path.join(out, 'wiedza/szkic-szablonu-filar.html'), 'utf8');
    assert.match(filar, /Dotyczy usługi: <a href="\/finanse\.html">Finanse<\/a>/);
    assert.equal((filar.slice(filar.indexOf('id="czytaj-dalej"')).match(/class="card card-mist wpis-karta"/g) || []).length, 2);
    assert.match(filar, /"@type":"FAQPage"/);
    assert.match(filar, /"datePublished":"2026-12-05"/);
    const prawny = fs.readFileSync(path.join(out, 'wiedza/szkic-szablonu-integracje.html'), 'utf8');
    assert.match(prawny, /<h2 id="zrodla">Źródła<\/h2>/);
    // W mapie witryny są dokładnie strony bloga bez noindex.
    const mapa = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
    const wMapie = [...mapa.matchAll(/<loc>https:\/\/revagy\.pl\/(wiedza[^<]*)<\/loc>/g)].map((m) => m[1]).sort();
    assert.deepEqual(wMapie, pliki.filter((p) => !noindex.has(p)));
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('produkcyjny dist/: bez stron bloga, dopóki wszystkie wpisy są szkicami', { skip: pominBezBuildu(!fs.existsSync(path.join(DIST, 'index.html')), 'brak builda') }, async () => {
  const { stanBloga } = await imp('src/lib/wiedza/kolekcja.mjs');
  const matter = (txt) => /\nszkic:\s*true\s*\n/.test(txt.slice(0, txt.indexOf('\n---', 4) + 1));
  const katalog = path.join(ROOT, 'src', 'content', 'wiedza');
  const wszystkieSzkice = fs.readdirSync(katalog).filter((f) => f.endsWith('.md')).every((f) => matter(fs.readFileSync(path.join(katalog, f), 'utf8')));
  if (!wszystkieSzkice) return; // od pierwszego opublikowanego wpisu kontrolę przejmują validate-dist i karta 009
  assert.equal(typeof stanBloga, 'function');
  assert.equal(fs.existsSync(path.join(DIST, 'wiedza.html')), false, 'dist/wiedza.html przy samych szkicach');
  assert.equal(fs.existsSync(path.join(DIST, 'wiedza')), false, 'dist/wiedza/ przy samych szkicach');
});
