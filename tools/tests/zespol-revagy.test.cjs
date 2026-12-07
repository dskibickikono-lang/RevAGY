'use strict';
/* Strona „Zespół REVAGY” (/wiedza/zespol-revagy.html) jako autor bloga (D-062, D-065, D-072 — propozycja).
   1. schema.mjs: BlogPosting.author = Organization z tym samym @id, name i url strony zespołu (bez `zespol` autor bez zmian);
      AboutPage zespołu: about i mainEntity → organizacja.
   2. Zbudowane strony (dist): podpis „Zespół REVAGY” linkuje do strony zespołu we wszystkich wpisach, „Kto pisze” na
      stronie o redakcji też, author.url w danych strukturalnych, brak „bezpłatnego audytu”, placeholdery „do uzupełnienia”,
      zdanie ujawnienia D-055, brak logotypów i zdjęć osób. Bez builda testy dist są pomijane (w CI: błąd). */
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const ORG = 'https://revagy.pl/#organizacja';
const ADRES = 'https://revagy.pl/wiedza/zespol-revagy.html';
const wezel = (g, typ) => g['@graph'].find((n) => n['@type'] === typ);
const ld = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

const WPIS = {
  adres: 'https://revagy.pl/wiedza/ksef-faktury-kosztowe.html', typ: 'WebPage', okruszek: 'KSeF i faktury kosztowe',
  posrednie: [{ nazwa: 'Wiedza', href: '/wiedza.html' }, { nazwa: 'Finanse', href: '/wiedza/finanse.html' }],
  tytul: 'KSeF | REVAGY', opis: 'Opis.', aktualizacja: '2026-12-10', opublikowano: '2026-12-08',
  artykul: { naglowek: 'KSeF i faktury kosztowe', sekcja: 'Finanse', usluga: '/finanse.html', slowa: 100, redakcja: '/wiedza/jak-powstaja-materialy.html' },
};

test('schema: author z url strony zespołu — Organization z tym samym @id (D-062), publisher bez zmian', async () => {
  const { grafStronyWiedzy } = await imp('src/lib/wiedza/schema.mjs');
  const bp = wezel(grafStronyWiedzy({ ...WPIS, artykul: { ...WPIS.artykul, zespol: '/wiedza/zespol-revagy.html' } }), 'BlogPosting');
  assert.deepEqual(bp.author, { '@type': 'Organization', '@id': ORG, name: 'REVAGY', url: ADRES });
  assert.deepEqual(bp.publisher, { '@id': ORG });
  // Bez strony zespołu autor zostaje samym odwołaniem.
  assert.deepEqual(wezel(grafStronyWiedzy(WPIS), 'BlogPosting').author, { '@id': ORG });
});

test('schema: AboutPage zespołu — about i mainEntity → organizacja; strona o redakcji bez mainEntity', async () => {
  const { grafStronyWiedzy } = await imp('src/lib/wiedza/schema.mjs');
  const baza = { adres: ADRES, typ: 'AboutPage', okruszek: 'Zespół REVAGY', posrednie: [{ nazwa: 'Wiedza', href: '/wiedza.html' }], tytul: 'T', opis: 'O', aktualizacja: '2026-12-07' };
  const zespol = wezel(grafStronyWiedzy({ ...baza, opisujeMarke: true }), 'AboutPage');
  assert.deepEqual(zespol.about, { '@id': ORG });
  assert.deepEqual(zespol.mainEntity, { '@id': ORG });
  assert.equal(wezel(grafStronyWiedzy(baza), 'AboutPage').mainEntity, undefined);
});

test('dane: pola do uzupełnienia są puste (null), liczby wpisuje właściciel', async () => {
  const { ZESPOL } = await imp('src/data/zespol.mjs');
  assert.equal(ZESPOL.lacznaLiczbaWdrozen, null);
  assert.equal(ZESPOL.liczbaBranz, null);
  assert.deepEqual(ZESPOL.zrzuty, []);
});

const maDist = fs.existsSync(path.join(DIST, 'wiedza', 'zespol-revagy.html'));
const brak = pominBezBuildu(!maDist, 'brak dist/wiedza/zespol-revagy.html (npm run build)');
const czytaj = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
const wpisy = () => (maDist ? fs.readdirSync(path.join(DIST, 'wiedza')).filter((f) => f.endsWith('.html')).map((f) => `wiedza/${f}`)
  .filter((p) => /"@type":"BlogPosting"/.test(czytaj(p))) : []);

test('dist: każdy wpis ma widoczny podpis „Zespół REVAGY” z linkiem do strony zespołu i author.url', { skip: brak }, () => {
  const lista = wpisy();
  assert.ok(lista.length >= 1, 'brak wpisów w dist');
  for (const plik of lista) {
    const html = czytaj(plik);
    assert.match(html, /<p class="meta-wpisu[^"]*"[^>]*><a href="\/wiedza\/zespol-revagy\.html" rel="author">Zespół REVAGY<\/a>/, `${plik}: podpis bez linku do strony zespołu`);
    const bp = wezel(ld(html), 'BlogPosting');
    assert.equal(bp.author['@id'], ORG, `${plik}: author.@id`);
    assert.equal(bp.author.url, ADRES, `${plik}: author.url`);
    assert.equal(bp.author.name, 'REVAGY', `${plik}: author.name`);
  }
});

test('dist: „Kto pisze” na stronie o redakcji linkuje do strony zespołu', { skip: brak }, () => {
  const html = czytaj('wiedza/jak-powstaja-materialy.html');
  const sekcja = html.match(/<h2 id="autor">Kto pisze<\/h2>([\s\S]*?)<h2 /)[1];
  assert.match(sekcja, /<a href="\/wiedza\/zespol-revagy\.html">Zespół REVAGY<\/a>/);
});

test('dist: strona zespołu — AboutPage → Organization, jednoosobowa firma bez nazwisk, kontakt z konfiguracji', { skip: brak }, () => {
  const html = czytaj('wiedza/zespol-revagy.html');
  const g = ld(html);
  const about = wezel(g, 'AboutPage');
  assert.equal(about.url, ADRES);
  assert.deepEqual(about.mainEntity, { '@id': ORG });
  assert.deepEqual(about.about, { '@id': ORG });
  const main = html.match(/<main[\s\S]*<\/main>/)[0];
  assert.match(main, /jednoosobową działalnością/);
  assert.match(main, /narzędzia AI/);
  assert.match(main, /kontakt@revagy\.pl/);
  assert.doesNotMatch(main, /Skibicki|Głód|Tsyhanyk|Voitenko|Końpa/, 'strona nie podaje nazwisk');
  assert.doesNotMatch(main, /ludzie, którzy|nasz zespół ekspertów/i, 'D-014: bez sugestii wieloosobowego zespołu');
  assert.doesNotMatch(main, /<img\b/, 'bez zdjęć osób, logotypów i makiet zrzutów');
  assert.match(html, /<link rel="canonical" href="https:\/\/revagy\.pl\/wiedza\/zespol-revagy\.html">/);
  assert.match(czytaj('sitemap.xml'), /<loc>https:\/\/revagy\.pl\/wiedza\/zespol-revagy\.html<\/loc>/);
});

test('dist: placeholdery oznaczone „do uzupełnienia” (liczba wdrożeń, branże, zrzuty z D-034), bez wymyślonych liczb', { skip: brak }, () => {
  const main = czytaj('wiedza/zespol-revagy.html').match(/<main[\s\S]*<\/main>/)[0];
  assert.match(main, /Do uzupełnienia przez właściciela:<\/strong> łączna liczba wdrożeń REVAGY/);
  assert.match(main, /Do uzupełnienia przez właściciela:<\/strong> liczba branż/);
  assert.match(main, /do uzupełnienia \(wymaga zgody klienta, D-034\)/);
  assert.doesNotMatch(main, /\b\d+\s+(?:wdrożeń|branż)\b/, 'żadnej wymyślonej liczby wdrożeń ani branż');
});

test('dist: klienci z nazwy tylko z dowody.mjs, przy Grupie KONO zdanie ujawnienia D-055', { skip: brak }, async () => {
  const { DOWODY } = await imp('src/data/dowody.mjs');
  const main = czytaj('wiedza/zespol-revagy.html').match(/<main[\s\S]*<\/main>/)[0];
  for (const n of ['HR KADRA Sp. z o.o.', 'HR KONO', 'KONO Sp. z o.o.']) assert.ok(main.includes(n), `brak nazwy ${n}`);
  assert.match(main, /\(Grupa KONO\)/);
  const zdanie = DOWODY.zdanieUjawnienia.trim();
  assert.equal((main.match(/class="autor dowod-ujawnienie"/g) || []).length, 1, 'zdanie ujawnienia raz na stronę');
  assert.ok(main.includes(zdanie), 'zdanie ujawnienia D-055 zgodne z dowody.mjs');
});

test('dist: nigdzie „bezpłatny audyt” (strona, lustro Markdown, llms-full, JSON-LD)', { skip: brak }, () => {
  for (const rel of ['wiedza/zespol-revagy.html', 'wiedza/zespol-revagy.html.md', 'wiedza/jak-powstaja-materialy.html']) {
    if (!fs.existsSync(path.join(DIST, rel))) continue;
    assert.doesNotMatch(czytaj(rel), /bezpłatn\S* audyt|darmow\S* audyt/i, rel);
  }
});
