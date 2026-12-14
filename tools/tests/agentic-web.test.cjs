'use strict';
/* Pliki dla agentów AI i narzędzi (T-048): integrations/agentic-web.mjs.
   Testy działają bez builda: buildery dostają dane testowe, a zgodność ze stronami sprawdzamy na źródłach
   (src/pages/*.astro, public/assets/js/app.js, src/data/*.mjs, tools/rejestr-twierdzen.json).
   1. Sitemapa: najnowszy <lastmod>, adresy luster Markdown.
   2. Podstrony z gotowego HTML (dane strukturalne WebPage i Service).
   3. Fakty: dane firmy z MARKA, warunki oferty z pokryciem w rejestrze twierdzeń, kalkulator jak na stronie.
   4. Oferta: usługi z podstron, pakiety jak na stronie głównej, tor produkcja i logistyka.
   5. Wdrożenia: wyłącznie src/data/dowody.mjs, ujawnienie D-055.
   6. Karta agenta, manifest MCP, OpenAPI 3.1 (schematy zgodne z wygenerowanymi plikami).
   7. Cały zestaw: determinizm, brak nazw własnych systemów i zakazanych fraz, każda liczba z pokryciem.
   8. Integracja Astro na katalogu-fiksturze: zapis plików, tryb 0644, kontrola cytatów. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { sprawdzLiczby, frazaRe, spacje } = require('../lib/tresc.cjs');

const ROOT = path.join(__dirname, '..', '..');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const wczytaj = () => imp('integrations/agentic-web.mjs');
const czytaj = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const json = (rel) => JSON.parse(czytaj(rel));

const REJESTR = json('tools/rejestr-twierdzen.json');
const NAZWY = json('tools/nazwy-systemow.json').nazwy;
const FRAZY = json('tools/zakazane-frazy.json').frazy;
const POTWIERDZONE = REJESTR.twierdzenia.filter((t) => t.status === 'potwierdzone');
// Rejestr bez zawężenia do stron: fraza potwierdzona gdziekolwiek na stronie.
const POTWIERDZONE_WSZEDZIE = POTWIERDZONE.map((t) => ({ ...t, strony: ['*'] }));

const norm = (s) => spacje(String(s)).replace(/\s+/g, ' ').trim();
// Wpis bloga (wiedza/<slug>.html) ma źródło w src/content/wiedza/<slug>.md (karta T-20261204-012), podstrona w src/pages.
// Twarda spacja zapisana w źródle jako \u00a0 (np. propy sceny dowodu w OpisWdrozenia) = zwykła spacja.
const zrodloStrony = (plik) => norm(czytaj(plik.startsWith('wiedza/')
  ? `src/content/${plik.replace(/\.html$/, '')}.md`
  : `src/pages/${plik.replace(/\.html$/, '')}.astro`).replace(/\\u00a0/g, ' '));

const ZMODYFIKOWANO = '2026-11-22';
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://revagy.pl/</loc><lastmod>2026-11-21</lastmod></url>
  <url><loc>https://revagy.pl/integracja-systemow.html</loc><lastmod>2026-11-22</lastmod></url>
  <url><loc>https://revagy.pl/produkcja-i-logistyka.html</loc><lastmod>2026-11-20</lastmod></url>
</urlset>
`;
const PODSTRONY = [
  {
    plik: 'integracja-systemow.html',
    adres: 'https://revagy.pl/integracja-systemow.html',
    tytul: 'Integracja systemów firmy bez przepisywania danych | REVAGY',
    opis: 'Łączymy systemy, na których już pracujesz.',
    okruszek: 'Integracja systemów bez przepisywania danych',
    aktualizacja: '2026-11-21',
    usluga: { nazwa: 'Integracja systemów bez przepisywania danych', opis: 'Łączenie systemów, na których firma już pracuje.' },
  },
  {
    plik: 'produkcja-i-logistyka.html',
    adres: 'https://revagy.pl/produkcja-i-logistyka.html',
    tytul: 'Automatyzacja w produkcji i logistyce: pilot | REVAGY',
    opis: 'Płatny pilot na jednej linii albo zmianie.',
    okruszek: 'Produkcja i logistyka',
    aktualizacja: '2026-11-21',
    usluga: { nazwa: 'Pilot automatyzacji raportowania i przepływu danych w produkcji i logistyce', opis: 'Płatny pilot na jednej linii albo jednej zmianie.' },
  },
];

async function zestaw(zmiany = {}) {
  const m = await wczytaj();
  const lustra = m.lustraMarkdown(m.adresyZSitemapy(SITEMAP));
  return { m, lustra, pliki: m.zbudujWszystko({ zmodyfikowano: ZMODYFIKOWANO, podstrony: PODSTRONY, lustra, ...zmiany }) };
}

// Wszystkie teksty i liczby z obiektu, z pominięciem pól metadanych (daty, identyfikatory decyzji i rejestru).
const POLA_METADANYCH = new Set(['zmodyfikowano', 'decyzje', 'rejestr', 'aktualizacja', 'version', 'x-zmodyfikowano']);
function liscie(obj, wynik = { teksty: [], liczby: [] }, klucz = '') {
  if (POLA_METADANYCH.has(klucz)) return wynik;
  if (typeof obj === 'string') wynik.teksty.push(obj);
  else if (typeof obj === 'number') wynik.liczby.push(obj);
  else if (Array.isArray(obj)) obj.forEach((x) => liscie(x, wynik, klucz));
  else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) liscie(v, wynik, k);
  return wynik;
}
const LICZBA_RE = /(?<![\p{L}\p{N}])\d+(?: \d{3}(?!\d))*(?:[.,]\d+)?/gu;
const naLiczbe = (s) => Number(s.replace(/ /g, '').replace(',', '.'));

// Mini-walidator JSON Schema (podzbiór 2020-12 używany w openapi.json).
function waliduj(schemat, wartosc, korzen, sciezka = '$') {
  const bledy = [];
  if (schemat.$ref) {
    const nazwa = schemat.$ref.replace('#/components/schemas/', '');
    const cel = korzen.components.schemas[nazwa];
    if (!cel) return [`${sciezka}: nierozwiązany $ref ${schemat.$ref}`];
    return waliduj(cel, wartosc, korzen, sciezka);
  }
  if (schemat.oneOf) {
    const pasujace = schemat.oneOf.filter((s) => waliduj(s, wartosc, korzen, sciezka).length === 0);
    if (pasujace.length !== 1) bledy.push(`${sciezka}: oneOf pasuje ${pasujace.length} razy`);
    return bledy;
  }
  const typ = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
  if (schemat.type) {
    const typy = [].concat(schemat.type);
    const t = typ(wartosc);
    if (!(typy.includes(t) || (t === 'integer' && typy.includes('number')))) return [`${sciezka}: typ ${t}, oczekiwano ${typy.join('|')}`];
  }
  if (schemat.const !== undefined && wartosc !== schemat.const) bledy.push(`${sciezka}: oczekiwano ${JSON.stringify(schemat.const)}`);
  if (schemat.enum && !schemat.enum.includes(wartosc)) bledy.push(`${sciezka}: ${JSON.stringify(wartosc)} spoza enum`);
  if (typeof wartosc === 'string' && schemat.minLength && wartosc.length < schemat.minLength) bledy.push(`${sciezka}: za krótki`);
  if (typeof wartosc === 'string' && schemat.pattern && !new RegExp(schemat.pattern, 'u').test(wartosc)) bledy.push(`${sciezka}: nie pasuje do ${schemat.pattern}`);
  if (Array.isArray(wartosc)) {
    if (schemat.minItems && wartosc.length < schemat.minItems) bledy.push(`${sciezka}: za mało elementów`);
    if (schemat.items) wartosc.forEach((x, i) => bledy.push(...waliduj(schemat.items, x, korzen, `${sciezka}[${i}]`)));
  }
  if (wartosc && typeof wartosc === 'object' && !Array.isArray(wartosc)) {
    for (const r of schemat.required || []) if (!(r in wartosc)) bledy.push(`${sciezka}: brak pola ${r}`);
    for (const [k, v] of Object.entries(wartosc)) {
      if (schemat.properties && schemat.properties[k]) bledy.push(...waliduj(schemat.properties[k], v, korzen, `${sciezka}.${k}`));
      else if (schemat.additionalProperties === false) bledy.push(`${sciezka}: nadmiarowe pole ${k}`);
    }
  }
  return bledy;
}

// ——— 1. Sitemapa ———

test('agentic-web: najnowszy <lastmod> z sitemapy; brak albo zły format daty to błąd', async () => {
  const m = await wczytaj();
  assert.equal(m.najnowszyLastmod(SITEMAP), '2026-11-22');
  assert.throws(() => m.najnowszyLastmod('<urlset><url><loc>https://revagy.pl/</loc></url></urlset>'), /lastmod/);
  assert.throws(() => m.najnowszyLastmod('<urlset><url><loc>x</loc><lastmod>22.11.2026</lastmod></url></urlset>'), /RRRR-MM-DD/);
  // także data z czasem (format W3C) — liczy się dzień
  assert.equal(m.najnowszyLastmod('<lastmod>2026-11-23T10:00:00+00:00</lastmod><lastmod>2026-11-22</lastmod>'), '2026-11-23');
});

test('agentic-web: lustra Markdown z adresów sitemapy (strona główna → index.html.md, katalog → index.html.md)', async () => {
  const m = await wczytaj();
  const adresy = m.adresyZSitemapy(SITEMAP);
  assert.deepEqual(adresy, ['https://revagy.pl/', 'https://revagy.pl/integracja-systemow.html', 'https://revagy.pl/produkcja-i-logistyka.html']);
  const lustra = m.lustraMarkdown(adresy);
  assert.deepEqual(lustra[0], {
    strona: 'index.html',
    adres: 'https://revagy.pl/',
    lustro: 'https://revagy.pl/index.html.md',
    plik: 'index.html.md',
    uri: 'revagy://page/index.html',
  });
  assert.equal(lustra[1].lustro, 'https://revagy.pl/integracja-systemow.html.md');
  assert.equal(lustra[1].uri, 'revagy://page/integracja-systemow.html');
  assert.equal(m.lustraMarkdown(['https://revagy.pl/blog/'])[0].plik, 'blog/index.html.md');
  assert.throws(() => m.adresyZSitemapy('<urlset></urlset>'), /<loc>/);
  assert.throws(() => m.lustraMarkdown(['https://obca.example/x.html']), /revagy\.pl/);
});

// ——— 2. Podstrony z gotowego HTML ———

function htmlPodstrony(p, { bezUslugi = false, tresc = null } = {}) {
  const graf = [
    { '@type': 'WebPage', '@id': `${p.adres}#strona`, url: p.adres, name: p.okruszek, headline: p.tytul, description: p.opis, dateModified: p.aktualizacja },
    ...(bezUslugi ? [] : [{ '@type': 'Service', '@id': `${p.adres}#usluga`, name: p.usluga.nazwa, description: p.usluga.opis, url: p.adres }]),
  ];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graf }).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="pl"><head><title>${p.tytul}</title><meta name="description" content="${p.opis}">`
    + `<script type="application/ld+json">${ld}</script></head><body><main id="start">${tresc ?? `<h1>${p.okruszek}</h1>`}</main></body></html>\n`;
}

function tmp() { return fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-agentic-')); }

test('agentic-web: zbierzPodstrony czyta WebPage i Service z danych strukturalnych gotowych stron', async () => {
  const m = await wczytaj();
  const dir = tmp();
  try {
    for (const p of PODSTRONY) fs.writeFileSync(path.join(dir, p.plik), htmlPodstrony(p));
    const wynik = m.zbierzPodstrony(dir, PODSTRONY.map((p) => p.plik));
    // Strona bez listy <ul data-nazwy-systemow> ma pustą listę systemów (D-079)
    assert.deepEqual(wynik, PODSTRONY.map((p) => ({ ...p, poradnik: false, systemy: [] })));
    assert.throws(() => m.zbierzPodstrony(dir, ['nie-ma.html']), /nie-ma\.html/);
    fs.writeFileSync(path.join(dir, 'bez.html'), htmlPodstrony({ ...PODSTRONY[0], plik: 'bez.html' }, { bezUslugi: true }));
    // Strona bez Service i bez Article (poradnik, T-048, L11) to błąd
    assert.throws(() => m.zbierzPodstrony(dir, ['bez.html']), /Service ani Article/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ——— 3. Fakty ———

test('agentic-web: fakty — dane firmy z MARKA i @id encji organizacji', async () => {
  const { pliki } = await zestaw();
  const { MARKA } = await imp('src/config/marka.mjs');
  const f = pliki['api-static/facts.json'];
  assert.equal(f.zmodyfikowano, ZMODYFIKOWANO);
  assert.equal(f.firma['@id'], 'https://revagy.pl/#organizacja');
  assert.equal(f.firma.nazwa, MARKA.nazwa);
  assert.equal(f.firma.url, MARKA.url);
  assert.equal(f.firma.opis, MARKA.opis);
  assert.equal(f.firma.rokZalozenia, MARKA.rokZalozenia);
  assert.deepEqual(f.firma.kontakt, { email: MARKA.email, telefon: MARKA.telefon, telefonCzytelny: MARKA.telefonCzytelny });
  assert.deepEqual(f.firma.daneRejestrowe, { wlasciciel: MARKA.wlasciciel, nip: MARKA.nip, regon: MARKA.regon, adres: MARKA.adres });
  assert.deepEqual(f.firma.profile, MARKA.profile);
  assert.ok(f.firma.profile.includes('https://www.linkedin.com/company/revagy/'));
});

test('agentic-web: fakty — warunki oferty dosłownie ze stron, z pokryciem liczb w rejestrze twierdzeń', async () => {
  const { pliki } = await zestaw();
  const f = pliki['api-static/facts.json'];
  const ids = f.warunkiOferty.map((w) => w.id);
  for (const id of ['konsultacja', 'audyt', 'pierwsza-automatyzacja', 'cena-wdrozenia']) assert.ok(ids.includes(id), `brak warunku ${id}`);
  const tekstWarunku = (id) => f.warunkiOferty.find((w) => w.id === id).tekst;
  // D-019, D-023: bezpłatna konsultacja jednego procesu, 25 minut
  assert.match(tekstWarunku('konsultacja'), /25 minut/);
  assert.match(tekstWarunku('konsultacja'), /bezpłatna/);
  // D-028 i fakty audytu: 1 990 zł, wliczany we wdrożenie, D-077 zwrot do dnia wizyty (najpóźniej 14 dni od zapłaty), 3–5 dni roboczych
  assert.match(tekstWarunku('audyt'), /1 990 zł/);
  assert.match(tekstWarunku('audyt'), /w całości wliczany we wdrożenie/);
  assert.match(tekstWarunku('audyt'), /pełny zwrot przy rezygnacji do dnia wizyty roboczej, najpóźniej 14 dni od zapłaty/);
  assert.match(tekstWarunku('audyt'), /3–5 dni roboczych/);
  // D-025: 14 dni roboczych od dostępu do systemów
  assert.match(tekstWarunku('pierwsza-automatyzacja'), /14 dni roboczych od dnia, w którym mamy dostęp do systemów/);
  // D-041: cena wdrożenia stała
  assert.match(tekstWarunku('cena-wdrozenia'), /stała/);

  const zRejestru = new Map(REJESTR.twierdzenia.map((t) => [t.id, t]));
  for (const w of f.warunkiOferty) {
    const plik = new URL(w.zrodlo).pathname.replace(/^\//, '') || 'index.html';
    // Zdanie występuje dosłownie w źródle strony, na którą wskazuje.
    assert.ok(zrodloStrony(plik).includes(norm(w.tekst)), `${w.id}: zdanie nie występuje w src/pages dla ${plik}: ${w.tekst}`);
    // Każda liczba pokryta potwierdzoną frazą z rejestru dla tej strony.
    assert.deepEqual(sprawdzLiczby([w.tekst], REJESTR.twierdzenia, plik), [], `${w.id}: liczby bez pokrycia`);
    // Wskazane wpisy rejestru istnieją, są potwierdzone, a ich fraza jest w zdaniu.
    for (const id of w.rejestr) {
      const t = zRejestru.get(id);
      assert.ok(t, `${w.id}: brak wpisu rejestru ${id}`);
      assert.equal(t.status, 'potwierdzone', `${w.id}: wpis ${id} niepotwierdzony`);
      assert.ok(frazaRe(t.fraza).test(spacje(w.tekst)), `${w.id}: fraza „${t.fraza}” (${id}) nie występuje w zdaniu`);
    }
    for (const d of w.decyzje) assert.match(czytaj('kono-state/decisions/REJESTR_DECYZJI_BIZNESOWYCH.md'), new RegExp(`\\| ${d} \\|`));
  }
});

test('agentic-web: fakty — segment jak na stronach (50–250 osób, D-071), zasady i trzy drogi łączenia', async () => {
  const { pliki } = await zestaw();
  const f = pliki['api-static/facts.json'];
  assert.equal(f.segment.firmy.zakres, '50–250 osób');
  assert.equal(f.segment.kadryIPlace.zakres, '50–250 osób');
  for (const s of Object.values(f.segment)) {
    const plik = new URL(s.zrodlo).pathname.replace(/^\//, '') || 'index.html';
    assert.ok(zrodloStrony(plik).includes(norm(s.tekst)), `segment: zdanie nie występuje na ${plik}: ${s.tekst}`);
    assert.deepEqual(sprawdzLiczby([s.tekst, s.zakres || ''], REJESTR.twierdzenia, plik), []);
  }
  const zasady = f.zasady.map((z) => z.id);
  assert.deepEqual(zasady, ['czlowiek-zatwierdza-wyjatki', 'dziennik-dzialan']);
  for (const z of f.zasady) assert.ok(zrodloStrony('index.html').includes(norm(z.tekst)) && zrodloStrony('index.html').includes(norm(z.nazwa)));
  assert.deepEqual(f.drogiLaczenia.drogi.map((d) => d.nazwa), ['Interfejs API', 'Wymiana plików', 'Dostęp do bazy danych']);
  const is = zrodloStrony('integracja-systemow.html');
  assert.ok(is.includes(norm(f.drogiLaczenia.tekst)));
  for (const d of f.drogiLaczenia.drogi) {
    assert.ok(is.includes(norm(`<tr><td>${d.nazwa}</td><td>${d.kiedy}</td><td>${d.warunek}</td><td>${d.ograniczenie}</td></tr>`)), `droga ${d.nazwa} niezgodna z tabelą`);
  }
});

test('agentic-web: fakty — kalkulator ROI: wzór jak w app.js, suwaki i wartości domyślne jak w index.astro', async () => {
  const { pliki } = await zestaw();
  const k = pliki['api-static/facts.json'].kalkulatorRoi;
  const app = czytaj('public/assets/js/app.js');
  assert.match(app, /const now = n \* h \* 4\.33;/);
  assert.match(app, /const saved = now \* share;/);
  assert.match(app, /year: saved \* 12 \* r, fte: saved \/ 160/);
  assert.deepEqual(k.stale, { tygodniWMiesiacu: 4.33, godzinEtatu: 160, miesiecyWRoku: 12 });

  const idx = czytaj('src/pages/index.astro');
  const suwak = (id) => {
    const m = idx.match(new RegExp(`<input type="range" id="${id}" min="(\\d+)" max="(\\d+)" step="(\\d+)" value="(\\d+)">`));
    assert.ok(m, `brak suwaka ${id}`);
    return { min: +m[1], max: +m[2], krok: +m[3], domyslnie: +m[4] };
  };
  const pick = (p) => ({ min: p.min, max: p.max, krok: p.krok, domyslnie: p.domyslnie });
  assert.deepEqual(pick(k.parametry.osoby), suwak('calc-people'));
  assert.deepEqual(pick(k.parametry.godziny), suwak('calc-hours'));
  assert.deepEqual(pick(k.parametry.stawka), suwak('calc-rate'));
  assert.equal(k.parametry.stawka.domyslnie, 65); // D-024
  const udzialy = [...idx.matchAll(/<input type="radio" name="share" id="share-\d+" value="([\d.]+)"( checked)?>/g)];
  assert.deepEqual(k.parametry.udzial.dozwolone, udzialy.map((x) => Number(x[1])));
  assert.equal(k.parametry.udzial.domyslnie, Number(udzialy.find((x) => x[2])[1]));
  for (const p of ['osoby', 'godziny', 'stawka', 'udzial']) assert.ok(norm(idx).includes(norm(k.parametry[p].etykieta)), `etykieta ${p}`);
  assert.ok(norm(idx).includes(norm(k.nota)));
  assert.ok(norm(idx).includes(norm(k.wzorNaStronie)));
  // Wynik dla wartości domyślnych taki jak statyczny tekst na stronie: 125 h, 97 000 zł, 0,8 etatu, 208 h → 83 h.
  assert.deepEqual(k.przykladDomyslny.wynik, { godzinyDzis: 208, godzinyOdzyskane: 125, godzinyPoWdrozeniu: 83, wartoscRoczna: 97000, etaty: 0.8 });
  assert.match(idx, /<span id="res-hours">125<\/span>/);
  assert.match(idx, /<span id="res-year">97 000<\/span>/);
  assert.match(idx, /<span id="res-fte">0,8<\/span>/);
  assert.match(idx, /<b id="lab-now">208 h<\/b>/);
  assert.match(idx, /<b id="lab-after">83 h<\/b>/);
});

// ——— 4. Oferta ———

test('agentic-web: oferta — usługi z podstron, z kanonicznym adresem i lustrem Markdown', async () => {
  const { pliki } = await zestaw();
  const o = pliki['api-static/offerings.json'];
  assert.equal(o.zmodyfikowano, ZMODYFIKOWANO);
  assert.deepEqual(o.uslugi.map((u) => u.adres), PODSTRONY.map((p) => p.adres));
  const u = o.uslugi[0];
  assert.equal(u.tytul, PODSTRONY[0].tytul);
  assert.equal(u.opis, PODSTRONY[0].opis);
  assert.equal(u.nazwaUslugi, PODSTRONY[0].usluga.nazwa);
  assert.equal(u.opisUslugi, PODSTRONY[0].usluga.opis);
  assert.equal(u.lustroMarkdown, 'https://revagy.pl/integracja-systemow.html.md');
  // Kanoniczne adresy podstron tylko z tools/podstrony.json.
  const znane = json('tools/podstrony.json').strony.map((s) => `https://revagy.pl/${s.plik}`);
  for (const x of o.uslugi) assert.ok(znane.includes(x.adres), `adres spoza tools/podstrony.json: ${x.adres}`);
  const m = await wczytaj();
  assert.throws(() => m.zbudujOferte({ zmodyfikowano: ZMODYFIKOWANO, podstrony: [{ ...PODSTRONY[0], adres: 'https://revagy.pl/inna.html', plik: 'inna.html' }] }), /podstrony\.json/);
  assert.throws(() => m.zbudujOferte({ zmodyfikowano: ZMODYFIKOWANO }), /podstrony/);
});

test('agentic-web: oferta — pakiety Start, Scale i Enterprise dokładnie jak na stronie głównej, bez cen i bez „najczęściej wybierany”', async () => {
  const { pliki } = await zestaw();
  const { OFERTA, cenaPakietu } = await imp('src/data/oferta.mjs');
  const p = pliki['api-static/offerings.json'].pakiety;
  assert.deepEqual(p.lista.map((x) => x.nazwa), ['Start', 'Scale', 'Enterprise']);
  const idx = czytaj('src/pages/index.astro');
  const sekcja = idx.slice(idx.indexOf('<!-- PAKIETY -->'), idx.indexOf('<!-- BEZPIECZEŃSTWO -->'));
  const kafle = sekcja.split('<article').slice(1);
  p.lista.forEach((pakiet, i) => {
    const kafel = kafle[i];
    assert.match(kafel, new RegExp(`<h3 class="h3">${pakiet.nazwa}</h3>`));
    assert.ok(norm(kafel).includes(norm(pakiet.dlaKogo)), `${pakiet.nazwa}: dla kogo`);
    const lista = (klasa) => [...kafel.match(new RegExp(`<ul class="ticks ${klasa}">(.*?)</ul>`))[1].matchAll(/<li>(.*?)<\/li>/g)].map((x) => x[1]);
    assert.deepEqual(pakiet.wdrozenie, lista('m-projekt'), `${pakiet.nazwa}: wdrożenie`);
    assert.deepEqual(pakiet.stalaOpieka, lista('m-opieka'), `${pakiet.nazwa}: stała opieka`);
  });
  assert.equal(p.lista[0].cena, cenaPakietu(OFERTA.cenaStartOd));
  assert.equal(p.lista[1].cena, cenaPakietu(OFERTA.cenaScaleOd));
  assert.equal(p.lista[2].cena, 'Wycena indywidualna');
  assert.ok(norm(sekcja).includes(norm(p.tekst)));
  assert.doesNotMatch(JSON.stringify(p), /[Nn]ajczęściej/);
  for (const pakiet of p.lista) {
    assert.deepEqual(sprawdzLiczby([...pakiet.wdrozenie, ...pakiet.stalaOpieka, pakiet.dlaKogo], POTWIERDZONE_WSZEDZIE, 'index.html'), [], pakiet.nazwa);
  }
});

test('agentic-web: oferta — ścieżka współpracy i tor produkcja i logistyka (płatny pilot 14 dni z kryterium sukcesu)', async () => {
  const { pliki } = await zestaw();
  const { OFERTA, BEZ_CENY_PILOTA, zKropka, maWartosc } = await imp('src/data/oferta.mjs');
  const o = pliki['api-static/offerings.json'];
  assert.deepEqual(o.sciezkaWspolpracy.kroki.map((k) => k.nazwa), ['Konsultacja', 'Audyt', 'Wdrożenie', 'Opieka']);
  for (const k of o.sciezkaWspolpracy.kroki) {
    assert.ok(zrodloStrony('dla-firm.html').includes(norm(`<li><strong>${k.nazwa}.</strong> ${k.tekst}</li>`)), `krok ${k.nazwa}`);
    assert.deepEqual(sprawdzLiczby([k.tekst], REJESTR.twierdzenia, 'dla-firm.html'), []);
  }
  const t = o.torProdukcjaILogistyka;
  assert.equal(t.adres, 'https://revagy.pl/produkcja-i-logistyka.html');
  assert.equal(t.nazwaUslugi, PODSTRONY[1].usluga.nazwa);
  assert.equal(t.opisUslugi, PODSTRONY[1].usluga.opis);
  const pl = zrodloStrony('produkcja-i-logistyka.html');
  assert.ok(pl.includes(norm(t.tekst)));
  const czas = t.pilot.find((x) => x.parametr === 'Czas');
  assert.equal(czas.ustalenie, '14 dni');
  assert.ok(t.pilot.some((x) => x.parametr === 'Kryterium sukcesu'));
  for (const w of t.pilot) {
    if (w.parametr === 'Cena') {
      assert.equal(w.ustalenie, maWartosc(OFERTA.cenaPilota) ? `Stała: ${zKropka(OFERTA.cenaPilota)}` : `${BEZ_CENY_PILOTA}.`);
      continue;
    }
    assert.ok(pl.includes(norm(`<tr><th scope="row">${w.parametr}</th><td>${w.ustalenie}</td></tr>`)), `pilot: ${w.parametr}`);
    assert.deepEqual(sprawdzLiczby([w.ustalenie], REJESTR.twierdzenia, 'produkcja-i-logistyka.html'), []);
  }
  assert.ok(pl.includes(norm(t.nieObejmuje)));
  const m = await wczytaj();
  assert.throws(() => m.zbudujOferte({ zmodyfikowano: ZMODYFIKOWANO, podstrony: [PODSTRONY[0]] }), /produkcja-i-logistyka\.html/);
});

// ——— 5. Wdrożenia ———

test('agentic-web: wdrożenia — wszystkie opisy z src/data/dowody.mjs (D-083), z polem jakMierzone i ujawnieniem D-055', async () => {
  const { pliki } = await zestaw();
  const { DOWODY, maWartosc } = await imp('src/data/dowody.mjs');
  const w = pliki['api-static/case-studies.json'];
  const ZDANIE = 'Opisy oznaczone „Grupa KONO” pochodzą ze spółek Grupy KONO, która jest klientem REVAGY.';
  assert.equal(w.ujawnienie, ZDANIE);
  const POLA = ['nazwaSpolki', 'rodzajFirmy', 'etykietaPowiazania', 'skala', 'jakMierzone', 'cytat', 'szczegolyTechniczne'];
  // Wszystkie opisy, także anonimowe (same null), w kolejności z dowody.mjs.
  assert.deepEqual(w.wdrozenia.map((x) => x.id), Object.keys(DOWODY.wdrozenia));
  assert.equal(w.liczbaOpisow, Object.keys(DOWODY.wdrozenia).length);
  assert.equal(w.liczbaOpisow, 9);
  assert.ok(w.wdrozenia.some((x) => x.nazwaSpolki === null), 'opisy anonimowe zostają');
  for (const x of w.wdrozenia) {
    const zrodlo = DOWODY.wdrozenia[x.id];
    assert.deepEqual(Object.keys(x).sort(), ['id', 'strona', 'sekcja', 'tytul', 'wynik', 'takzeNa', ...POLA, 'ujawnienie'].sort(), `${x.id}: pola`);
    assert.ok('jakMierzone' in x);
    for (const p of POLA) assert.deepEqual(x[p], maWartosc(zrodlo[p]) ? zrodlo[p] : null, `${x.id}.${p}`);
    const grupa = String(zrodlo.etykietaPowiazania || '').includes('Grupa KONO');
    assert.equal(x.ujawnienie, grupa ? ZDANIE : null, `${x.id}: ujawnienie`);
    assert.equal(x.strona, `https://revagy.pl/${zrodlo.strona}#${zrodlo.sekcja}`, `${x.id}: strona`);
    assert.equal(x.tytul, zrodlo.tytul);
    assert.deepEqual(x.takzeNa, (zrodlo.takzeNa || []).map((t) => `https://revagy.pl/${t.strona}#${t.sekcja}`));
    // Wynik tylko ze zgodą na wynik, jak na stronie (D-034).
    const bezZgody = 'zgodaNaWynik' in zrodlo && zrodlo.zgodaNaWynik !== true;
    assert.deepEqual(x.wynik, bezZgody ? null : zrodlo.wynik, `${x.id}: wynik`);
  }
  assert.ok(w.wdrozenia.some((x) => x.ujawnienie === ZDANIE));
  // Podział na strony: suma = liczba opisów; „cztery wdrożenia” na /wdrozenia.html (D-020) = 4 opisy z tej strony.
  assert.equal(w.podzialNaStrony.reduce((n, p) => n + p.liczbaOpisow, 0), w.liczbaOpisow);
  for (const p of w.podzialNaStrony) assert.equal(p.liczbaOpisow, p.opisy.length, p.strona);
  assert.equal(w.podzialNaStrony.find((p) => p.strona === 'https://revagy.pl/wdrozenia.html').liczbaOpisow, 4);
  // Bez opisów z etykietą „Grupa KONO” nie ma zdania ujawnienia.
  const m = await wczytaj();
  const opis = { strona: 'wdrozenia.html', sekcja: 'umowy', tytul: 'T', wynik: ['w'], nazwaSpolki: 'X', etykietaPowiazania: null, jakMierzone: 'pomiar' };
  const bez = m.zbudujWdrozenia({ zmodyfikowano: ZMODYFIKOWANO, dowody: { ...DOWODY, wdrozenia: { a: opis } } });
  assert.equal(bez.ujawnienie, null);
  assert.equal(bez.wdrozenia[0].ujawnienie, null);
  // Opis anonimowy bez żadnego pola właściciela też jest w pliku.
  const anon = m.zbudujWdrozenia({ zmodyfikowano: ZMODYFIKOWANO, dowody: { ...DOWODY, wdrozenia: { a: { strona: 'wdrozenia.html', sekcja: 'x', tytul: 'T', wynik: null } } } });
  assert.equal(anon.liczbaOpisow, 1);
  assert.equal(anon.wdrozenia[0].nazwaSpolki, null);
  assert.equal(anon.wdrozenia[0].wynik, null);
  // Zgoda na wynik cofnięta: bez wyniku.
  const bezZgody = m.zbudujWdrozenia({ zmodyfikowano: ZMODYFIKOWANO, dowody: { ...DOWODY, wdrozenia: { a: { ...opis, zgodaNaWynik: false } } } });
  assert.equal(bezZgody.wdrozenia[0].wynik, null);
  // Brak strony, sekcji albo tytułu zatrzymuje build.
  for (const p of ['strona', 'sekcja', 'tytul']) {
    assert.throws(() => m.zbudujWdrozenia({ zmodyfikowano: ZMODYFIKOWANO, dowody: { ...DOWODY, wdrozenia: { a: { ...opis, [p]: null } } } }), new RegExp(`„${p}”`));
  }
});

test('agentic-web: wdrożenia — strona i sekcje istnieją w źródłach stron, tytuł i wynik są cytatami ze strony z pełnym opisem', async () => {
  const m = await wczytaj();
  const { DOWODY } = await imp('src/data/dowody.mjs');
  const cytaty = m.wymaganeCytaty();
  for (const [id, w] of Object.entries(DOWODY.wdrozenia)) {
    for (const { strona, sekcja } of [{ strona: w.strona, sekcja: w.sekcja }, ...(w.takzeNa || [])]) {
      const zrodlo = czytaj(`src/pages/${strona.replace(/\.html$/, '')}.astro`);
      assert.ok(zrodlo.includes(`id="${sekcja}"`), `${id}: brak sekcji #${sekcja} w ${strona}`);
    }
    const src = czytaj(`src/pages/${w.strona.replace(/\.html$/, '')}.astro`);
    assert.ok(new RegExp(`id="${id}"|wdrozenie\\('${id}'\\)`).test(src), `${id}: strona ${w.strona} nie pokazuje tego opisu`);
    assert.ok(cytaty.some((c) => c.plik === w.strona && c.tekst === w.tytul), `${id}: tytuł bez kontroli cytatu`);
    for (const t of w.wynik || []) assert.ok(cytaty.some((c) => c.plik === w.strona && c.tekst === t), `${id}: wynik bez kontroli cytatu`);
  }
});

// ——— 6. Karta agenta, manifest MCP, OpenAPI ———

test('agentic-web: karta agenta — katalog statyczny tylko do odczytu, bez punktu wykonawczego', async () => {
  const { pliki, lustra } = await zestaw();
  const a = pliki['.well-known/agent.json'];
  assert.equal(a.zmodyfikowano, ZMODYFIKOWANO);
  assert.equal(a.name, 'REVAGY');
  assert.equal(a.url, 'https://revagy.pl/');
  assert.deepEqual(a.provider, { organization: 'REVAGY', url: 'https://revagy.pl/' });
  assert.equal(typeof a.version, 'string');
  assert.deepEqual(a.capabilities, { streaming: false, pushNotifications: false, stateTransitionHistory: false });
  assert.match(a.description, /tylko do odczytu/);
  assert.match(a.description, /nie ma punktu końcowego/);
  assert.deepEqual(a.defaultInputModes, []);
  assert.deepEqual(a.defaultOutputModes, ['application/json', 'text/markdown']);
  assert.deepEqual(a.skills.map((s) => s.id), ['fakty', 'oferta', 'wdrozenia', 'kalkulator-roi', 'przygotuj-zgloszenie', 'lustra-markdown']);
  for (const s of a.skills) {
    assert.ok(s.name && s.description && Array.isArray(s.tags) && s.tags.length, s.id);
    assert.deepEqual(s.inputModes, []);
  }
  for (const l of lustra) assert.ok(JSON.stringify(a).includes(l.lustro), `brak lustra ${l.lustro}`);
});

test('agentic-web: akcja „przygotuj zgłoszenie” (D-081) — odnośnik do wypełnionego formularza, wysyła człowiek', async () => {
  const m = await wczytaj();
  const { pliki } = await zestaw();
  const Z = m.ZGLOSZENIE;
  // Wartości jak w formularzu (src/config/kontakt.ts): kontrakt z odczytem parametrów w public/assets/js/kontakt.js.
  const kontakt = czytaj('src/config/kontakt.ts');
  const wartosci = (nazwa) => [...kontakt.split(`export const ${nazwa} = [`)[1].split('];')[0].matchAll(/wartosc: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(Z.parametry.temat, wartosci('TEMATY_KONTAKTU'));
  assert.deepEqual(Z.parametry.wielkosc, wartosci('SKALE_KONTAKTU'));
  assert.equal(Z.parametry.procesMaksZnakow, 500);
  assert.equal(Z.strona, 'kontakt.html');
  // Przykład: adres formularza, parametry z list, bez kodów procentowych (liczby bez pokrycia w rejestrze).
  const u = new URL(Z.przyklad, 'https://revagy.pl/');
  assert.equal(u.pathname, '/kontakt.html');
  assert.ok(Z.parametry.temat.includes(u.searchParams.get('temat')));
  assert.ok(Z.parametry.wielkosc.includes(u.searchParams.get('wielkosc')));
  assert.ok(u.searchParams.get('proces').length > 0 && u.searchParams.get('proces').length <= 500);
  assert.doesNotMatch(Z.przyklad, /%/);
  // Frazy z rejestru twierdzeń (agent-zgloszenie-*) dosłownie, a w opisie: człowiek wysyła, formularz sam nie wysyła.
  for (const f of ['1-49, 50-250, 251-1000, 1001-plus', 'do 500 znaków']) assert.ok(Z.opis.includes(f), f);
  assert.match(Z.opis, /Wysyła zawsze człowiek/);
  assert.match(Z.opis, /nigdy nie wysyła się sam/);
  // Karta agenta: umiejętność z przykładem, karta dalej bez punktu końcowego.
  const a = pliki['.well-known/agent.json'];
  const sk = a.skills.find((x) => x.id === 'przygotuj-zgloszenie');
  assert.ok(sk.description.includes(Z.opis));
  assert.deepEqual(sk.examples, ['https://revagy.pl/kontakt.html?temat=audyt&wielkosc=50-250&proces=Faktury+kosztowe+przepisywane+do+ERP']);
  assert.match(a.description, /nie ma punktu końcowego/);
  assert.match(a.description, /wysyła je zawsze człowiek/);
  assert.equal(JSON.stringify(a).includes('"url":"https://revagy.pl/kontakt'), false, 'karta nie podaje adresu jako punktu końcowego');
  // OpenAPI: GET /kontakt.html z parametrami zapytania, bez metod zapisu.
  const op = pliki['openapi.json'].paths['/kontakt.html'];
  assert.deepEqual(Object.keys(op), ['get']);
  assert.equal(op.get.operationId, 'przygotujZgloszenie');
  assert.ok(op.get.responses['200'].content['text/html']);
  const par = Object.fromEntries(op.get.parameters.map((x) => [x.name, x]));
  assert.deepEqual(Object.keys(par), ['temat', 'wielkosc', 'proces']);
  for (const x of Object.values(par)) { assert.equal(x.in, 'query'); assert.equal(x.required, false); }
  assert.deepEqual(par.temat.schema.enum, Z.parametry.temat);
  const re = new RegExp(par.wielkosc.schema.pattern);
  for (const w of Z.parametry.wielkosc) assert.match(w, re);
  assert.doesNotMatch('50-251', re);
  assert.equal(par.proces.schema.maxLength, 500);
  // llms.txt: ostatni wiersz sekcji „Dla agentów i narzędzi” opisuje akcję i wskazuje kartę agenta (plik z listy).
  const ost = m.ZASOBY_AGENTOW[m.ZASOBY_AGENTOW.length - 1];
  assert.equal(ost.sciezka, m.PLIKI.agent);
  for (const f of ['wielkosc=50-250', '1-49, 50-250, 251-1000, 1001-plus', 'do 500 znaków', 'wysyła zawsze człowiek']) assert.ok(ost.tytul.includes(f), f);
  assert.doesNotMatch(ost.tytul, /[[\]]/, 'tytuł bez nawiasów kwadratowych (tekst odnośnika Markdown)');
});

test('agentic-web: manifest MCP — serwer stdio z repozytorium publicznego, narzędzia jak w serwerze, zasoby statyczne', async () => {
  const { pliki, lustra } = await zestaw();
  const { definicjeNarzedzi } = await imp('tools/mcp-revagy/definicje.mjs');
  const x = pliki['.well-known/mcp.json'];
  assert.equal(x.zmodyfikowano, ZMODYFIKOWANO);
  assert.equal(x.readOnly, true);
  const s = x.servers[0];
  assert.equal(s.transport, 'stdio');
  assert.equal(s.protocolVersion, '2025-06-18');
  assert.equal(s.command, 'node');
  assert.deepEqual(s.args, ['tools/mcp-revagy/server.mjs', '--dist=dist']);
  assert.equal(s.repository.url, 'https://github.com/dskibickikono-lang/RevAGY');
  const k = pliki['api-static/facts.json'].kalkulatorRoi.parametry;
  assert.deepEqual(s.tools.map((t) => t.name), definicjeNarzedzi(k).map((t) => t.name));
  assert.deepEqual(s.tools.map((t) => t.name), [
    'get_company_facts', 'list_offerings', 'get_verified_case_studies', 'calculate_roi_estimate', 'read_page_markdown', 'prepare_consultation_brief',
  ]);
  const uris = s.resources.map((r) => r.uri);
  for (const u of ['revagy://api/facts.json', 'revagy://api/offerings.json', 'revagy://api/case-studies.json']) assert.ok(uris.includes(u), u);
  for (const l of lustra) assert.ok(uris.includes(l.uri), l.uri);
  const adresy = x.staticResources.map((r) => r.url);
  for (const u of ['/llms.txt', '/llms-full.txt', '/api-static/facts.json', '/api-static/offerings.json', '/api-static/case-studies.json', '/openapi.json', '/.well-known/agent.json']) {
    assert.ok(adresy.includes(`https://revagy.pl${u}`), u);
  }
  for (const l of lustra) assert.ok(adresy.includes(l.lustro), l.lustro);
  assert.deepEqual(x.pageMirrors, lustra.map((l) => ({ page: l.strona, url: l.adres, mirror: l.lustro, file: l.plik, uri: l.uri })));
});

test('agentic-web: OpenAPI 3.1 — wszystkie statyczne GET, lustra Markdown, schematy zgodne z plikami', async () => {
  const { pliki, lustra } = await zestaw();
  const api = pliki['openapi.json'];
  assert.equal(api.openapi, '3.1.0');
  assert.deepEqual(api.servers.map((s) => s.url), ['https://revagy.pl']);
  assert.equal(api.info['x-zmodyfikowano'], ZMODYFIKOWANO);
  assert.ok(api.info.title && api.info.version);
  const sciezki = Object.keys(api.paths);
  for (const p of ['/api-static/facts.json', '/api-static/offerings.json', '/api-static/case-studies.json', '/.well-known/agent.json', '/.well-known/mcp.json', '/openapi.json', '/llms.txt', '/llms-full.txt', '/{strona}.html.md']) {
    assert.ok(sciezki.includes(p), `brak ścieżki ${p}`);
  }
  const operacje = [];
  for (const [p, def] of Object.entries(api.paths)) {
    assert.deepEqual(Object.keys(def).filter((k) => k !== 'parameters'), ['get'], `${p}: tylko GET`);
    const op = def.get;
    operacje.push(op.operationId);
    assert.ok(op.responses['200'] && op.responses['200'].content, `${p}: odpowiedź 200 z treścią`);
    for (const m of Object.values(op.responses)) assert.ok(m.description, `${p}: opis odpowiedzi`);
  }
  assert.equal(new Set(operacje).size, operacje.length, 'operationId unikalne');
  const md = api.paths['/{strona}.html.md'].get;
  assert.ok(md.responses['200'].content['text/markdown']);
  const par = md.parameters.find((x) => x.name === 'strona');
  assert.equal(par.in, 'path');
  assert.equal(par.required, true);
  assert.deepEqual(par.schema.enum, lustra.map((l) => l.plik.replace(/\.html\.md$/, '')));
  // Każdy $ref w dokumencie rozwiązuje się do components.schemas.
  const refy = [...JSON.stringify(api).matchAll(/"\$ref":"#\/components\/schemas\/([^"]+)"/g)].map((x) => x[1]);
  for (const r of refy) assert.ok(api.components.schemas[r], `nierozwiązany $ref ${r}`);
  // Trzy pliki JSON spełniają swoje schematy.
  const para = { '/api-static/facts.json': 'api-static/facts.json', '/api-static/offerings.json': 'api-static/offerings.json', '/api-static/case-studies.json': 'api-static/case-studies.json' };
  for (const [p, plik] of Object.entries(para)) {
    const schemat = api.paths[p].get.responses['200'].content['application/json'].schema;
    assert.ok(schemat.$ref, `${p}: schemat przez $ref`);
    assert.deepEqual(waliduj(schemat, pliki[plik], api), [], `${p}: niezgodność ze schematem`);
  }
  // Schemat wykrywa błąd (walidator testu działa).
  const zle = JSON.parse(JSON.stringify(pliki['api-static/facts.json']));
  delete zle.firma;
  assert.notDeepEqual(waliduj(api.paths['/api-static/facts.json'].get.responses['200'].content['application/json'].schema, zle, api), []);
});

// ——— 7. Cały zestaw ———

test('agentic-web: zestaw plików, serializacja i determinizm (dwa przebiegi = te same bajty)', async () => {
  const a = await zestaw();
  const b = await zestaw();
  const nazwy = Object.keys(a.pliki).sort();
  assert.deepEqual(nazwy, ['.well-known/agent.json', '.well-known/mcp.json', 'api-static/case-studies.json', 'api-static/facts.json', 'api-static/offerings.json', 'openapi.json']);
  for (const n of nazwy) {
    const s1 = a.m.serializuj(a.pliki[n]);
    const s2 = b.m.serializuj(b.pliki[n]);
    assert.equal(s1, s2, n);
    assert.equal(s1, `${JSON.stringify(a.pliki[n], null, 2)}\n`);
  }
  // Data modyfikacji wynika tylko z argumentu.
  const c = a.m.zbudujWszystko({ zmodyfikowano: '2027-01-02', podstrony: PODSTRONY, lustra: a.lustra });
  assert.equal(c['api-static/facts.json'].zmodyfikowano, '2027-01-02');
  assert.throws(() => a.m.zbudujWszystko({ zmodyfikowano: 'dzisiaj', podstrony: PODSTRONY, lustra: a.lustra }), /RRRR-MM-DD/);
  // Moduł nie używa bieżącego czasu ani losowości.
  const zrodlo = czytaj('integrations/agentic-web.mjs');
  assert.doesNotMatch(zrodlo, /new Date\(|Date\.now\(|Math\.random\(|randomUUID/);
});

test('agentic-web: brak nazw własnych systemów (D-033) i zakazanych fraz w całym wyjściu', async () => {
  const { pliki, m } = await zestaw();
  for (const [n, obj] of Object.entries(pliki)) {
    const tekst = spacje(m.serializuj(obj));
    for (const nazwa of NAZWY) {
      const traf = tekst.match(frazaRe(nazwa, { slowo: true }));
      assert.equal(traf, null, `${n}: nazwa własna systemu „${traf && traf[0]}”`);
    }
    for (const fraza of FRAZY) assert.equal(tekst.match(frazaRe(fraza)), null, `${n}: zakazana fraza „${fraza}”`);
    assert.doesNotMatch(tekst, /partner|certyfik/i, `${n}: sugestia partnerstwa albo certyfikacji`);
  }
});

test('agentic-web: każda liczba w faktach i ofercie ma pokrycie w rejestrze twierdzeń albo w źródłach prawdy', async () => {
  const { pliki } = await zestaw();
  const zrodla = [
    'src/config/marka.mjs', 'src/data/dowody.mjs', 'src/data/oferta.mjs', 'src/data/bezpieczenstwo.mjs',
    'src/pages/index.astro', 'public/assets/js/app.js',
  ].map(czytaj).join('\n');
  const zeZrodel = new Set([...spacje(zrodla).matchAll(LICZBA_RE)].map((x) => naLiczbe(x[0])));
  for (const n of ['api-static/facts.json', 'api-static/offerings.json']) {
    // dane testowe podstron nie są źródłem prawdy, więc w tej kontroli ich nie ma
    const obj = { ...pliki[n] };
    delete obj.uslugi;
    if (obj.torProdukcjaILogistyka) obj.torProdukcjaILogistyka = { ...obj.torProdukcjaILogistyka, nazwaUslugi: '', opisUslugi: '' };
    const { teksty, liczby } = liscie(obj);
    for (const t of teksty) {
      if (/^(https?:|mailto:|revagy:)/.test(t)) continue;
      if (sprawdzLiczby([t], POTWIERDZONE_WSZEDZIE, '*').length === 0) continue;
      for (const x of spacje(t).matchAll(LICZBA_RE)) {
        assert.ok(zeZrodel.has(naLiczbe(x[0])), `${n}: liczba „${x[0]}” w „${t}” bez pokrycia`);
      }
    }
    for (const x of liczby) assert.ok(zeZrodel.has(x), `${n}: liczba ${x} bez pokrycia w źródłach`);
  }
});

// ——— 8. Integracja Astro ———

function fikstura(m) {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), SITEMAP);
  // Strony z cytowanymi zdaniami (kontrola cytatów przy buildzie) i podstrony z danymi strukturalnymi.
  const strony = new Map();
  for (const c of m.wymaganeCytaty()) strony.set(c.plik, [...(strony.get(c.plik) || []), c.tekst]);
  for (const p of PODSTRONY) if (!strony.has(p.plik)) strony.set(p.plik, []);
  for (const [plik, teksty] of strony) {
    const p = PODSTRONY.find((x) => x.plik === plik);
    const tresc = teksty.map((t) => `<p>${t.replace(/&/g, '&amp;')}</p>`).join('\n');
    const html = p ? htmlPodstrony(p, { tresc }) : `<!doctype html><html lang="pl"><head><title>t</title></head><body><main>${tresc}</main></body></html>\n`;
    fs.mkdirSync(path.dirname(path.join(dir, plik)), { recursive: true });
    fs.writeFileSync(path.join(dir, plik), html);
  }
  return dir;
}

test('agentic-web: integracja Astro zapisuje sześć plików (0644) do katalogu wynikowego, z datą z sitemapy', async () => {
  const m = await wczytaj();
  const dir = fikstura(m);
  try {
    const integracja = m.default({ podstrony: PODSTRONY.map((p) => p.plik) });
    assert.equal(integracja.name, 'revagy-agentic-web');
    const log = [];
    await integracja.hooks['astro:build:done']({ dir: pathToFileURL(`${dir}/`), logger: { info: (s) => log.push(s) } });
    const lustra = m.lustraMarkdown(m.adresyZSitemapy(SITEMAP));
    const oczek = m.zbudujWszystko({ zmodyfikowano: '2026-11-22', podstrony: PODSTRONY, lustra });
    for (const [rel, obj] of Object.entries(oczek)) {
      const p = path.join(dir, rel);
      assert.equal(fs.readFileSync(p, 'utf8'), m.serializuj(obj), rel);
      assert.equal(fs.statSync(p).mode & 0o777, 0o644, `${rel}: tryb`);
    }
    assert.equal(log.length, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('agentic-web: integracja zatrzymuje build, gdy cytowanego zdania nie ma już na stronie', async () => {
  const m = await wczytaj();
  const dir = fikstura(m);
  try {
    const cytat = m.wymaganeCytaty().find((c) => c.plik === 'wiedza/jak-wybrac-pierwszy-proces.html');
    const p = path.join(dir, cytat.plik);
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(cytat.tekst.replace(/&/g, '&amp;'), 'Inne zdanie.'));
    assert.deepEqual(m.sprawdzCytaty(dir, [cytat]).length, 1);
    const integracja = m.default({ podstrony: PODSTRONY.map((x) => x.plik) });
    await assert.rejects(
      async () => integracja.hooks['astro:build:done']({ dir: pathToFileURL(`${dir}/`), logger: { info() {} } }),
      /wiedza\/jak-wybrac-pierwszy-proces\.html/,
    );
    assert.equal(fs.existsSync(path.join(dir, 'api-static', 'facts.json')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('agentic-web: cytowane zdania występują w źródłach stron (src/pages)', async () => {
  const m = await wczytaj();
  const cytaty = m.wymaganeCytaty();
  assert.ok(cytaty.length >= 20);
  for (const c of cytaty) assert.ok(zrodloStrony(c.plik).includes(norm(c.tekst)), `${c.plik}: ${c.tekst}`);
});

test('agentic-web: integracja podpięta w astro.config.mjs po llmsTxt()', () => {
  const cfg = czytaj('astro.config.mjs');
  assert.match(cfg, /import agenticWeb, \{ ZASOBY_AGENTOW \} from '\.\/integrations\/agentic-web\.mjs';/);
  // T-048: sitemap() przed llmsTxt() (oba czytają gotowe strony), agenticWeb() na końcu
  assert.match(cfg, /integrations: \[sitemap\(\), llmsTxt\(\{ zasobyAgentow: ZASOBY_AGENTOW \}\), agenticWeb\(\)\]/);
});

test('robots.txt: jawne grupy z Allow: / dla botów wyszukiwania, cytowania i treningu, sitemapa i wskazówki dla agentów', () => {
  const r = czytaj('public/robots.txt');
  const grupy = new Map();
  let biezace = [];
  let poprzedniUA = false;
  for (const linia of r.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean)) {
    const [k, ...v] = linia.split(':');
    const wartosc = v.join(':').trim();
    if (/^user-agent$/i.test(k)) {
      if (!poprzedniUA) biezace = [];
      biezace.push(wartosc);
      grupy.set(wartosc, []);
      poprzedniUA = true;
    } else {
      poprzedniUA = false;
      if (/^(allow|disallow)$/i.test(k)) for (const ua of biezace) grupy.get(ua).push(`${k.toLowerCase()}:${wartosc}`);
    }
  }
  const boty = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Googlebot', 'Bingbot', 'Applebot',
    'GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', '*'];
  for (const b of boty) assert.deepEqual(grupy.get(b), ['allow:/'], `grupa ${b}`);
  assert.doesNotMatch(r.replace(/#.*/g, ''), /Disallow/i);
  assert.match(r, /^Sitemap: https:\/\/revagy\.pl\/sitemap\.xml$/m);
  for (const u of ['/llms.txt', '/llms-full.txt', '/.well-known/agent.json', '/.well-known/mcp.json']) {
    assert.match(r, new RegExp(`^#.*https://revagy\\.pl${u.replace(/\./g, '\\.')}`, 'm'), u);
  }
});
