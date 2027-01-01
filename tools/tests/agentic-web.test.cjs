'use strict';
/* Pliki dla agentów AI i narzędzi (T-048): integrations/agentic-web.mjs.
   Testy działają bez builda: buildery dostają dane testowe, a zgodność ze stronami sprawdzamy na źródłach
   (src/pages/*.astro, public/assets/js/app.js, src/data/*.mjs, tools/rejestr-twierdzen.json).
   Zdania oferty mają jedno źródło, src/data/tresc-oferty.mjs (#108): strony renderują z niego HTML, a test
   na gotowym dist/ (punkt 9; lokalnie bez builda pominięty, w CI wymagany) sprawdza wyrenderowane znaczniki.
   1. Sitemapa: najnowszy <lastmod>, adresy luster Markdown.
   2. Podstrony z gotowego HTML (dane strukturalne WebPage i Service).
   3. Fakty: dane firmy z MARKA, warunki oferty z pokryciem w rejestrze twierdzeń, kalkulator jak na stronie.
   4. Oferta: usługi z podstron, pakiety jak na stronie głównej, tor produkcja i logistyka.
   5. Wdrożenia: wyłącznie src/data/dowody.mjs, ujawnienie D-055.
   6. Karta agenta, manifest MCP, OpenAPI 3.1 (schematy zgodne z wygenerowanymi plikami).
   7. Cały zestaw: determinizm, brak nazw własnych systemów i zakazanych fraz, każda liczba z pokryciem.
   8. Integracja Astro na katalogu-fiksturze: zapis plików, tryb 0644, kontrola cytatów.
   9. Jedno źródło treści (#108): brak kopii zdań w integracji i stronach, zgodność wyrenderowanego dist/. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { importuj, escRe } = require('./pomoc.cjs');
const { pathToFileURL } = require('node:url');
const { sprawdzLiczby, frazaRe, spacje } = require('../lib/tresc.cjs');
const { pominBezBuildu } = require('./pomoc.cjs');

const ROOT = path.join(__dirname, '..', '..');
const imp = importuj;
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
    assert.deepEqual(wynik, PODSTRONY.map((p) => ({ plik: p.plik, adres: p.adres, tytul: p.tytul, opis: p.opis, aktualizacja: p.aktualizacja, usluga: p.usluga, poradnik: false, systemy: [] })));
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
  assert.deepEqual(f.profil, json('src/data/profil.json'));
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
  // D-028 i fakty audytu: 1 990 zł netto (D-061), wliczany we wdrożenie, D-077 zwrot do dnia wizyty (najpóźniej 14 dni od zapłaty), 3–5 dni roboczych
  assert.match(tekstWarunku('audyt'), /1 990 zł netto/);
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
    // Wpis bloga (Markdown) ma zdanie dosłownie; podstrona wstawia je z src/data/tresc-oferty.mjs (#108).
    if (plik.startsWith('wiedza/')) {
      assert.ok(zrodloStrony(plik).includes(norm(w.tekst)), `${w.id}: zdanie nie występuje w źródle ${plik}: ${w.tekst}`);
    } else {
      assert.ok(zrodloStrony(plik).includes(`warunek('${w.id}')`), `${w.id}: ${plik} nie wstawia warunku z src/data/tresc-oferty.mjs`);
    }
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

test('agentic-web: fakty — segment jak na stronach, bez progu wielkości (D-110), zasady i trzy drogi łączenia', async () => {
  const { pliki } = await zestaw();
  const f = pliki['api-static/facts.json'];
  for (const s of Object.values(f.segment)) assert.ok(!('zakres' in s) && !/\d+ osób/.test(s.tekst), s.tekst);
  for (const s of Object.values(f.segment)) {
    const plik = new URL(s.zrodlo).pathname.replace(/^\//, '') || 'index.html';
    assert.deepEqual(sprawdzLiczby([s.tekst, s.zakres || ''], REJESTR.twierdzenia, plik), []);
  }
  const zasady = f.zasady.map((z) => z.id);
  assert.deepEqual(zasady, ['czlowiek-zatwierdza-wyjatki', 'dziennik-dzialan']);
  for (const z of f.zasady) assert.ok(zrodloStrony('index.html').includes(`'${z.id}'`), `zasada ${z.id}: strona główna jej nie wstawia`);
  assert.deepEqual(f.drogiLaczenia.drogi.map((d) => d.nazwa), ['Interfejs API', 'Wymiana plików', 'Dostęp do bazy danych']);
  // Zdania segmentu, zasad i dróg na stronach: test na gotowym dist/ (punkt 9).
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
  // Suwaki, etykiety, nota i wzór renderuje strona z src/data/tresc-oferty.mjs (#108); wynik w dist/: punkt 9.
  const { KALKULATOR_STRONY } = await imp('src/data/tresc-oferty.mjs');
  assert.deepEqual(k.parametry, KALKULATOR_STRONY.parametry);
  for (const [id, p] of [['calc-people', 'osoby'], ['calc-hours', 'godziny'], ['calc-rate', 'stawka']]) {
    assert.ok(idx.includes(`<input type="range" id="${id}" min={kalk.${p}.min} max={kalk.${p}.max} step={kalk.${p}.krok} value={kalk.${p}.domyslnie}>`), `suwak ${id} nie z danych`);
  }
  assert.equal(k.parametry.stawka.domyslnie, 65); // D-024
  const udzialy = [...idx.matchAll(/<input type="radio" name="share" id="share-\d+" value="([\d.]+)"( checked)?>/g)];
  assert.deepEqual(k.parametry.udzial.dozwolone, udzialy.map((x) => Number(x[1])));
  assert.equal(k.parametry.udzial.domyslnie, Number(udzialy.find((x) => x[2])[1]));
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

test('agentic-web: oferta — pakiety Start, Scale i Enterprise z danych strony głównej, bez cen i bez „najczęściej wybierany”', async () => {
  const { pliki } = await zestaw();
  const { OFERTA, cenaPakietu } = await imp('src/data/oferta.mjs');
  const { PAKIETY } = await imp('src/data/tresc-oferty.mjs');
  const p = pliki['api-static/offerings.json'].pakiety;
  assert.deepEqual(p.lista.map((x) => x.nazwa), ['Start', 'Scale', 'Enterprise']);
  // Te same listy, które renderuje strona główna (kafle w dist/: punkt 9).
  p.lista.forEach((pakiet, i) => {
    assert.deepEqual(pakiet.wdrozenie, PAKIETY.lista[i].wdrozenie, `${pakiet.nazwa}: wdrożenie`);
    assert.deepEqual(pakiet.stalaOpieka, PAKIETY.lista[i].stalaOpieka, `${pakiet.nazwa}: stała opieka`);
    assert.equal(pakiet.dlaKogo, PAKIETY.lista[i].dlaKogo);
  });
  assert.equal(p.lista[0].cena, cenaPakietu(OFERTA.cenaStartOd));
  assert.equal(p.lista[1].cena, cenaPakietu(OFERTA.cenaScaleOd));
  assert.equal(p.lista[2].cena, 'Wycena indywidualna');
  assert.equal(p.tekst, PAKIETY.tekst);
  assert.doesNotMatch(JSON.stringify(p), /[Nn]ajczęściej|Dokumentacja i testy|dodatki|odnosnikiDlaFirm/);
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
    assert.deepEqual(sprawdzLiczby([k.tekst], REJESTR.twierdzenia, 'dla-firm.html'), []);
  }
  const t = o.torProdukcjaILogistyka;
  assert.equal(t.adres, 'https://revagy.pl/produkcja-i-logistyka.html');
  assert.equal(t.nazwaUslugi, PODSTRONY[1].usluga.nazwa);
  assert.equal(t.opisUslugi, PODSTRONY[1].usluga.opis);
  const czas = t.pilot.find((x) => x.parametr === 'Czas');
  assert.equal(czas.ustalenie, '14 dni');
  assert.ok(t.pilot.some((x) => x.parametr === 'Kryterium sukcesu'));
  for (const w of t.pilot) {
    if (w.parametr === 'Cena') {
      assert.equal(w.ustalenie, maWartosc(OFERTA.cenaPilota) ? `Stała: ${zKropka(OFERTA.cenaPilota)}` : `${BEZ_CENY_PILOTA}.`);
      continue;
    }
    assert.deepEqual(sprawdzLiczby([w.ustalenie], REJESTR.twierdzenia, 'produkcja-i-logistyka.html'), []);
  }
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
  // 13 opisów od karty T-20261228-110 (raport kosztów nieruchomości, D-113).
  assert.equal(w.liczbaOpisow, 13);
  assert.ok(w.wdrozenia.some((x) => x.nazwaSpolki === null), 'opisy anonimowe zostają');
  for (const x of w.wdrozenia) {
    const zrodlo = DOWODY.wdrozenia[x.id];
    assert.deepEqual(Object.keys(x).sort(), ['id', 'url', 'strona', 'sekcja', 'tytul', 'wynik', 'takzeNa', ...POLA, 'ujawnienie'].sort(), `${x.id}: pola`);
    // Stały adres strony wdrożenia (#314, D-099).
    assert.equal(x.url, `https://revagy.pl/wdrozenia/${zrodlo.slug}.html`, `${x.id}: url`);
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
  // Podział na strony: suma = liczba opisów. Od #314 (D-099) /wdrozenia.html jest listą wszystkich opisów, a pełny opis
  // czterech dawnych opisów tej strony stoi na stronie wdrożenia; dawne kotwice zostają w takzeNa.
  assert.equal(w.podzialNaStrony.reduce((n, p) => n + p.liczbaOpisow, 0), w.liczbaOpisow);
  for (const p of w.podzialNaStrony) assert.equal(p.liczbaOpisow, p.opisy.length, p.strona);
  assert.equal(w.wdrozenia.filter((x) => x.takzeNa.some((t) => t.startsWith('https://revagy.pl/wdrozenia.html#'))).length, 4);
  assert.equal(new Set(w.wdrozenia.map((x) => x.url)).size, w.liczbaOpisow, 'adresy stron wdrożeń są unikalne');
  // Bez opisów z etykietą „Grupa KONO” nie ma zdania ujawnienia.
  const m = await wczytaj();
  const opis = { strona: 'wdrozenia.html', sekcja: 'umowy', tytul: 'T', wynik: ['w'], nazwaSpolki: 'X', etykietaPowiazania: null, jakMierzone: 'pomiar' };
  const bez = m.zbudujWdrozenia({ zmodyfikowano: ZMODYFIKOWANO, dowody: { ...DOWODY, wdrozenia: { a: opis } } });
  assert.equal(bez.ujawnienie, null);
  assert.equal(bez.wdrozenia[0].ujawnienie, null);
  // Opis anonimowy bez żadnego pola właściciela też jest w pliku.
  const anon = m.zbudujWdrozenia({ zmodyfikowano: ZMODYFIKOWANO, dowody: { ...DOWODY, wdrozenia: { a: { strona: 'wdrozenia.html', sekcja: 'x', tytul: 'T', wynik: null } } } });
  assert.equal(anon.liczbaOpisow, 1);
  // Opis bez slugu nie ma strony wdrożenia.
  assert.equal(anon.wdrozenia[0].url, null);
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
    // Strona wdrożenia /wdrozenia/<slug>.html (#314) powstaje z szablonu src/pages/wdrozenia/[slug].astro i danych.
    const plikZrodla = (strona) => (strona === `wdrozenia/${w.slug}.html` ? 'src/pages/wdrozenia/[slug].astro' : `src/pages/${strona.replace(/\.html$/, '')}.astro`);
    for (const { strona, sekcja } of [{ strona: w.strona, sekcja: w.sekcja }, ...(w.takzeNa || [])]) {
      const zrodlo = czytaj(plikZrodla(strona));
      // Lista na /wdrozenia.html nadaje kartom dawne kotwice z takzeNa (id={kotwicaKarty(w)}).
      const kotwica = strona === 'wdrozenia.html' ? /id=\{kotwicaKarty\(w\)\}/.test(zrodlo) : zrodlo.includes(`id="${sekcja}"`);
      assert.ok(kotwica, `${id}: brak sekcji #${sekcja} w ${strona}`);
    }
    if (w.strona !== `wdrozenia/${w.slug}.html`) {
      const src = czytaj(plikZrodla(w.strona));
      assert.ok(new RegExp(`id="${id}"|wdrozenie\\('${id}'\\)`).test(src), `${id}: strona ${w.strona} nie pokazuje tego opisu`);
    }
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
  assert.equal(u.searchParams.has('wielkosc'), false, 'przykład bez wielkości firmy (D-110)');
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
  assert.deepEqual(sk.examples, ['https://revagy.pl/kontakt.html?temat=audyt&proces=Faktury+kosztowe+przepisywane+do+ERP']);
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
  for (const f of ['temat=audyt&proces=', '1-49, 50-250, 251-1000, 1001-plus', 'do 500 znaków', 'wysyła zawsze człowiek']) assert.ok(ost.tytul.includes(f), f);
  assert.doesNotMatch(ost.tytul, /[[\]]/, 'tytuł bez nawiasów kwadratowych (tekst odnośnika Markdown)');
});

test('agentic-web: manifest MCP — serwer zdalny revagy.pl/mcp i serwer stdio z repozytorium publicznego, narzędzia jak w serwerze, zasoby statyczne', async () => {
  const { pliki, lustra } = await zestaw();
  const { definicjeNarzedzi } = await imp('tools/mcp-revagy/definicje.mjs');
  const x = pliki['.well-known/mcp.json'];
  assert.equal(x.zmodyfikowano, ZMODYFIKOWANO);
  assert.equal(x.readOnly, true);
  assert.deepEqual(x.servers.map((v) => v.transport), ['streamable-http', 'stdio']);
  const zdalny = x.servers[0];
  assert.equal(zdalny.url, 'https://revagy.pl/mcp');
  assert.equal(zdalny.protocolVersion, '2025-11-25');
  assert.deepEqual(zdalny.supportedProtocolVersions, ['2025-11-25', '2025-06-18', '2025-03-26']);
  const s = x.servers[1];
  assert.equal(s.transport, 'stdio');
  assert.equal(s.protocolVersion, '2025-11-25');
  assert.deepEqual(s.supportedProtocolVersions, ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26']);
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
    'src/config/marka.mjs', 'src/data/dowody.mjs', 'src/data/oferta.mjs', 'src/data/bezpieczenstwo.mjs', 'src/data/tresc-oferty.mjs',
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

test('agentic-web: cytowane zdania spoza src/data/tresc-oferty.mjs występują w źródłach stron (src/pages)', async () => {
  const m = await wczytaj();
  const cytaty = m.wymaganeCytaty();
  assert.ok(cytaty.length >= 20);
  // Zdania z tresc-oferty.mjs strony renderują z danych (#108): ich obecność w <main> sprawdza punkt 9 na dist/.
  const zDanych = new Set(teksty(await imp('src/data/tresc-oferty.mjs')).map(norm));
  for (const c of cytaty) {
    if (zDanych.has(norm(c.tekst)) && !c.plik.startsWith('wiedza/')) continue;
    // Strony wdrożeń (#314) renderują tekst z src/data/dowody.mjs; obecność w <main> sprawdza build (sprawdzCytaty).
    if (c.plik.startsWith('wdrozenia/')) continue;
    assert.ok(zrodloStrony(c.plik).includes(norm(c.tekst)), `${c.plik}: ${c.tekst}`);
  }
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
    assert.match(r, new RegExp(`^#.*https://revagy\\.pl${escRe(u)}`, 'm'), u);
  }
});

// ——— 9. Jedno źródło treści (#108) ———

/** Wszystkie napisy z wartości modułu (rekurencyjnie, bez funkcji). */
function teksty(modul) {
  const wynik = [];
  const zbierz = (v) => {
    if (typeof v === 'string') wynik.push(v);
    else if (Array.isArray(v)) v.forEach(zbierz);
    else if (v && typeof v === 'object') Object.values(v).forEach(zbierz);
  };
  Object.values(modul).forEach(zbierz);
  return wynik;
}

// Zdania z tresc-oferty.mjs (pomijamy krótkie nazwy i adresy, które mogą stać na stronie w innym kontekście).
const zdaniaOferty = async () => teksty(await imp('src/data/tresc-oferty.mjs')).filter((t) => t.length >= 40 && !/\.html|^\//.test(t));

const STRONY_Z_DANYCH = ['index', 'dla-firm', 'kadry-i-place', 'integracja-systemow', 'sprzedaz', 'produkcja-i-logistyka'];

test('agentic-web: jedno źródło — zdań oferty nie ma w integracji ani dosłownie w stronach, które je renderują (#108)', async () => {
  const zdania = await zdaniaOferty();
  assert.ok(zdania.length >= 30, `za mało zdań w tresc-oferty.mjs: ${zdania.length}`);
  const integracja = norm(czytaj('integrations/agentic-web.mjs'));
  for (const z of zdania) assert.ok(!integracja.includes(norm(z)), `kopia zdania w integrations/agentic-web.mjs: ${z}`);
  const { WARUNKI_OFERTY, SEGMENT, ZASADY, DROGI_LACZENIA, KALKULATOR_STRONY, PAKIETY, SCIEZKA_WSPOLPRACY, PILOT } = await imp('src/data/tresc-oferty.mjs');
  // Zdanie przypisane stronie (pole „strona”) nie może stać w niej dosłownie: strona ma je wstawiać z danych.
  const naStronie = new Map();
  const dodaj = (strona, ...t) => { for (const x of t.flat()) if (typeof x === 'string' && x.length >= 40) naStronie.set(strona, [...(naStronie.get(strona) || []), x]); };
  for (const w of WARUNKI_OFERTY) if (!w.strona.startsWith('wiedza/')) dodaj(w.strona, w.tekst);
  for (const x of Object.values(SEGMENT)) dodaj(x.strona, x.tekst);
  for (const z of ZASADY) dodaj(z.strona, z.tekst);
  dodaj(DROGI_LACZENIA.strona, DROGI_LACZENIA.tekst, DROGI_LACZENIA.drogi.map((d) => [d.kiedy, d.warunek, d.ograniczenie]));
  dodaj(KALKULATOR_STRONY.strona, KALKULATOR_STRONY.nota, KALKULATOR_STRONY.wzorNaStronie);
  for (const p of PAKIETY.lista) dodaj(PAKIETY.strona, p.dlaKogo, p.wdrozenie, p.stalaOpieka);
  dodaj(PAKIETY.strona, PAKIETY.tekst);
  dodaj(SCIEZKA_WSPOLPRACY.strona, SCIEZKA_WSPOLPRACY.kroki.map((k) => k.tekst));
  dodaj(PILOT.strona, PILOT.tekst, PILOT.nieObejmuje, PILOT.poPilocie, PILOT.pilot.map((w) => w.ustalenie || ''));
  for (const [strona, lista] of naStronie) {
    const src = zrodloStrony(strona);
    assert.ok(STRONY_Z_DANYCH.includes(strona.replace(/\.html$/, '')), `${strona}: strona spoza listy renderujących z danych`);
    for (const t of lista) assert.ok(!src.includes(norm(t)), `${strona}: zdanie wpisane ręcznie zamiast z src/data/tresc-oferty.mjs: ${t}`);
  }
  for (const s of STRONY_Z_DANYCH) {
    assert.match(czytaj(`src/pages/${s}.astro`), /from '\.\.\/data\/tresc-oferty\.mjs';/, `${s}.astro: brak importu tresc-oferty.mjs`);
  }
});

const DIST = path.join(ROOT, 'dist');
const brakDist = !fs.existsSync(path.join(DIST, 'index.html'));

test('agentic-web: jedno źródło — gotowe strony w dist/ mają treść oferty z danych (#108)', { skip: pominBezBuildu(brakDist, 'brak dist/: uruchom npm run build') }, async () => {
  const m = await wczytaj();
  const { SEGMENT, ZASADY, DROGI_LACZENIA, KALKULATOR_STRONY, PAKIETY, SCIEZKA_WSPOLPRACY, PILOT, wdrozenieDlaFirm } = await imp('src/data/tresc-oferty.mjs');
  assert.deepEqual(m.sprawdzCytaty(DIST), [], 'kontrola cytatów na dist/');
  // HTML elementu <main> z jedną spacją w miejsce każdego ciągu białych znaków.
  const main = (plik) => {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8').replace(/<!--[\s\S]*?-->/g, ' ');
    const x = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
    assert.ok(x, `${plik}: brak <main>`);
    return norm(x[1]);
  };
  const ma = (plik, html, opis) => assert.ok(main(plik).includes(norm(html)), `${plik}: ${opis}`);
  const li = (lista) => lista.map((t) => `<li>${t}</li>`).join('');

  // Strona główna: pakiety, zasady, kalkulator.
  ma('index.html', `<p class="lead">${PAKIETY.tekst} <a`, 'opis pakietów');
  for (const p of PAKIETY.lista) {
    ma('index.html', `<h3 class="h3">${p.nazwa}</h3> <p class="plan-for">${p.dlaKogo}`, `${p.nazwa}: nazwa i dla kogo`);
    ma('index.html', `<ul class="ticks m-projekt">${li(p.wdrozenie)}</ul>`, `${p.nazwa}: wdrożenie`);
    ma('index.html', `<ul class="ticks m-opieka">${li(p.stalaOpieka)}</ul>`, `${p.nazwa}: stała opieka`);
    if (p.odnosnik) ma('index.html', `<a class="link-btn" href="${p.odnosnik.strona}">${p.odnosnik.tekst}</a>`, `${p.nazwa}: odnośnik`);
    if (p.cena) ma('index.html', `<p class="plan-price">${p.cena}</p>`, `${p.nazwa}: cena`);
  }
  for (const z of ZASADY) ma('index.html', `<h3 class="h4">${z.nazwa}</h3> <p>${z.tekst}</p>`, `zasada ${z.id}`);
  const k = KALKULATOR_STRONY.parametry;
  const jedn = { osoby: '', godziny: ' h', stawka: ' zł' };
  for (const [id, p] of [['people', 'osoby'], ['hours', 'godziny'], ['rate', 'stawka']]) {
    ma('index.html', `<label for="calc-${id}">${k[p].etykieta} <output id="out-${id}" for="calc-${id}">${k[p].domyslnie}${jedn[p]}</output></label>`, `etykieta ${p}`);
    ma('index.html', `<input type="range" id="calc-${id}" min="${k[p].min}" max="${k[p].max}" step="${k[p].krok}" value="${k[p].domyslnie}">`, `suwak ${p}`);
  }
  ma('index.html', `<legend>${k.udzial.etykieta}</legend>`, 'legenda udziału');
  const radia = [...main('index.html').matchAll(/<input type="radio" name="share" id="share-\d+" value="([\d.]+)"( checked)?>/g)];
  assert.deepEqual(radia.map((x) => Number(x[1])), k.udzial.dozwolone, 'przyciski udziału');
  assert.equal(Number(radia.find((x) => x[2])[1]), k.udzial.domyslnie, 'domyślny udział');
  ma('index.html', `Przesuń suwaki. ${KALKULATOR_STRONY.nota}</p>`, 'nota kalkulatora');
  ma('index.html', `<p class="fineprint">${KALKULATOR_STRONY.wzorNaStronie}</p>`, 'wzór kalkulatora');

  // Dla firm: segment, kroki, pakiety z dodatkami i odnośnikiem, tor produkcji.
  ma('dla-firm.html', `<h1 class="display-2 load-in">${SEGMENT.firmy.tekst}</h1>`, 'segment');
  ma('dla-firm.html', `<h2 class="h2">${SCIEZKA_WSPOLPRACY.naglowek}</h2>`, 'nagłówek kroków');
  ma('dla-firm.html', SCIEZKA_WSPOLPRACY.kroki.map((x) => `<li><strong>${x.nazwa}.</strong> ${x.tekst}</li>`).join(' '), 'kroki współpracy');
  for (const p of PAKIETY.lista.filter((x) => x.cenaZOferty)) {
    const punkty = wdrozenieDlaFirm(p).map((t) => {
      const o = (p.odnosnikiDlaFirm || []).find((x) => t.endsWith(x.fraza));
      return o ? `<li>${t.slice(0, -o.fraza.length)}<a class="link-btn" href="${o.adres}">${o.fraza}</a></li>` : `<li>${t}</li>`;
    });
    ma('dla-firm.html', `<ul class="ticks m-projekt">${punkty.join('')}</ul>`, `${p.nazwa}: wdrożenie`);
    ma('dla-firm.html', `<ul class="ticks m-opieka">${li(p.stalaOpieka)}</ul>`, `${p.nazwa}: stała opieka`);
  }
  ma('dla-firm.html', `<p class="lead">${SEGMENT.produkcjaILogistyka.tekst} Szczegóły`, 'tor produkcji');

  // Kadry i płace, integracja systemów, sprzedaż, produkcja i logistyka.
  ma('kadry-i-place.html', `${SEGMENT.kadryIPlace.tekst}</p>`, 'segment');
  ma('integracja-systemow.html', `<p class="lead">${DROGI_LACZENIA.tekst} Którą`, 'drogi łączenia');
  ma('integracja-systemow.html', DROGI_LACZENIA.drogi.map((d) => `<tr><td>${d.nazwa}</td><td>${d.kiedy}</td><td>${d.warunek}</td><td>${d.ograniczenie}</td></tr>`).join(' '), 'tabela dróg');
  ma('sprzedaz.html', `${DROGI_LACZENIA.tekst} Którą`, 'drogi łączenia w pytaniach');
  ma('produkcja-i-logistyka.html', `${PILOT.tekst}</p>`, 'opis pilota');
  for (const w of PILOT.pilot.filter((x) => !x.zOferty)) {
    ma('produkcja-i-logistyka.html', `<tr><th scope="row">${w.parametr}</th><td>${w.ustalenie}</td></tr>`, `pilot: ${w.parametr}`);
  }
  ma('produkcja-i-logistyka.html', `<strong>Pilot nie obejmuje:</strong> ${PILOT.nieObejmuje}</p>`, 'czego pilot nie obejmuje');
  ma('produkcja-i-logistyka.html', PILOT.poPilocie, 'po pilocie');
});
