'use strict';
/* Dowody sprzedaży i oświadczenia z decyzji D-062 i D-063 (T-051).
   1. Lead Engine, Agent CRM i Agent Ofert: spółka, etykieta „Grupa KONO” (D-055), cytat null, kategorie systemów (D-033).
   2. Agent CRM nie zawiera liczb z porządkowania CRM (LE-00) — to osobne wdrożenie.
   3. Czasy agentów opisane jako techniczne, bez porównania z pracą ręczną (D-063).
   4. Liczby agenta zakupowego (klient spoza Grupy KONO) nie występują w plikach publicznych do zgody klienta (D-034, D-063).
   5. Oświadczenie o modelach AI (D-063) i deklaracja braku RPA (D-062) w brzmieniu zatwierdzonym przez właściciela.
   6. Strona /sprzedaz.html pokazuje opis Lead Engine i zdanie ujawnienia z wszystkimi czterema wdrożeniami. */
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..', '..');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const czytaj = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const OCZEKIWANE = {
  'lead-engine': { nazwaSpolki: 'HR KONO', wierszy: 6 },
  'sprzedaz-crm': { nazwaSpolki: 'KONO Sp. z o.o.', wierszy: 3 },
  'sprzedaz-oferty': { nazwaSpolki: 'KONO Sp. z o.o.', wierszy: 3 },
};

test('dowody sprzedaży: spółka, etykieta Grupa KONO, cytat null, kategorie systemów', async () => {
  const { DOWODY, pokazUjawnienie } = await imp('src/data/dowody.mjs');
  const nazwy = JSON.parse(czytaj('tools/nazwy-systemow.json'));
  const lista = [...nazwy.nazwy, ...Object.values(nazwy.odmiany || {}).flat()];
  for (const [id, o] of Object.entries(OCZEKIWANE)) {
    const w = DOWODY.wdrozenia[id];
    assert.ok(w, `brak wpisu ${id}`);
    assert.equal(w.nazwaSpolki, o.nazwaSpolki, `${id}: nazwa spółki`);
    assert.equal(w.etykietaPowiazania, 'Grupa KONO', `${id}: etykieta powiązania`);
    assert.equal(w.cytat, null, `${id}: cytat musi zostać null (brak pisemnego cytatu)`);
    assert.ok(typeof w.skala === 'string' && w.skala.trim(), `${id}: skala`);
    assert.ok(typeof w.jakMierzone === 'string' && w.jakMierzone.includes('1 grudnia 2026'), `${id}: jakMierzone z datą odczytu`);
    assert.equal(w.szczegolyTechniczne.length, o.wierszy, `${id}: liczba wierszy szczegółów technicznych`);
    const tekst = JSON.stringify(w).toLowerCase();
    for (const n of lista) assert.ok(!new RegExp(`(?<![\\p{L}\\p{N}])${n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'u').test(tekst), `${id}: nazwa własna systemu „${n}” (D-033)`);
    assert.equal(pokazUjawnienie([id]), true, `${id}: zdanie ujawnienia D-055`);
  }
});

test('dowody sprzedaży: Agent CRM bez liczb z porządkowania CRM (LE-00)', async () => {
  const { DOWODY } = await imp('src/data/dowody.mjs');
  const crm = JSON.stringify(DOWODY.wdrozenia['sprzedaz-crm']);
  for (const x of ['1 798', '2 691', '1798', '2691']) assert.ok(!crm.includes(x), `sprzedaz-crm zawiera liczbę z LE-00: ${x}`);
});

test('dowody sprzedaży: czasy agentów to czasy techniczne, bez porównania z pracą ręczną', async () => {
  const { DOWODY } = await imp('src/data/dowody.mjs');
  for (const id of ['sprzedaz-crm', 'sprzedaz-oferty']) {
    const w = DOWODY.wdrozenia[id];
    assert.match(w.skala, /czasu technicznego/, `${id}: skala nazywa czas technicznym`);
    assert.match(w.jakMierzone, /nie mierzyliśmy porównawczo czasu pracy ręcznej/, `${id}: jakMierzone wyklucza porównanie z pracą ręczną`);
    assert.match(w.skala, /wiadomości w sesjach/, `${id}: wiadomości, nie polecenia`);
    assert.doesNotMatch(w.skala, /polece[nń]|handlowc[óy]w aktywnych|szybciej|oszczędno/i, `${id}: skala dopowiada więcej niż discovery`);
  }
});

// Liczby z discovery agenta zakupowego, zablokowane do pisemnej zgody klienta (D-034, D-063).
const ZAKUPY = [/(?<![\p{L}\p{N}])359(?![\p{L}\p{N}])/u, /(?<![\p{L}\p{N}])295(?![\p{L}\p{N}])/u, /(?<![\p{L}\p{N}])258(?![\p{L}\p{N}])/u, /(?<![\p{L}\p{N}])281(?![\p{L}\p{N}])/u, /67 agencji/u, /4 zapisane raporty/u];

function plikiPubliczne() {
  const wynik = [];
  const zbierz = (dir, rozsz) => {
    const pelny = path.join(ROOT, dir);
    if (!fs.existsSync(pelny)) return;
    for (const e of fs.readdirSync(pelny, { withFileTypes: true })) {
      const rel = path.join(dir, e.name);
      if (e.isDirectory()) zbierz(rel, rozsz);
      else if (rozsz.test(e.name)) wynik.push(rel);
    }
  };
  zbierz('src', /\.(astro|mjs|ts)$/);
  zbierz('tools/scenes', /\.html$/);
  zbierz('integrations', /\.mjs$/);
  zbierz('dist', /\.(html|md|txt|json|xml)$/);
  return wynik;
}

test('agent zakupowy: liczby z discovery nie trafiają do plików publicznych (D-034)', () => {
  for (const rel of plikiPubliczne()) {
    const tekst = czytaj(rel);
    for (const re of ZAKUPY) assert.ok(!re.test(tekst), `${rel}: liczba agenta zakupowego ${re} (do zgody klienta, D-034)`);
  }
});

test('oświadczenie o modelach AI (D-063) i brak RPA (D-062)', async () => {
  const { BEZPIECZENSTWO } = await imp('src/data/bezpieczenstwo.mjs');
  assert.equal(BEZPIECZENSTWO.aiNaDanychKlienta, 'Lead Engine i integracje oparte na regułach wykonują operacje bez użycia modeli językowych. W agentach konwersacyjnych model przetwarza polecenia oraz dane potrzebne do wykonania uzgodnionego zadania. Zakres danych, dostawców, region przetwarzania, retencję i warunki dotyczące trenowania określamy dla danego wdrożenia.');
  assert.equal(BEZPIECZENSTWO.odpowiedzNaAnkiete, null);
  // Wdrożenie u klienta: potwierdzone przez właściciela 13.12.2026 (audyt K5, issue #55).
  assert.equal(BEZPIECZENSTWO.wdrozenieUKlienta, 'W pakiecie Enterprise wdrażamy rozwiązanie w Waszej chmurze albo na Waszych serwerach.');
  // Od karty T-20261204-012 odpowiedź jest w pytaniach wpisu /wiedza/porownanie-rozwiazan.html (wcześniej src/data/poradniki.mjs).
  const porownanie = fs.readFileSync(path.join(ROOT, 'src', 'content', 'wiedza', 'porownanie-rozwiazan.md'), 'utf8');
  assert.match(porownanie, /pytanie: "Czy budujecie automaty klikające po ekranie\?"\n    odpowiedz: "Nie\. REVAGY nie dostarcza rozwiązań typu RPA/);
});

const SPRZEDAZ = path.join(ROOT, 'dist', 'sprzedaz.html');
test('sprzedaz.html: opis Lead Engine, ujawnienie i brak zdania o pilotażu', { skip: pominBezBuildu(!fs.existsSync(SPRZEDAZ), 'brak builda') }, () => {
  const html = fs.readFileSync(SPRZEDAZ, 'utf8');
  assert.match(html, /id="wdrozenie-lead-engine"/);
  assert.match(html, /Lead Engine: nocny potok leadów z ogłoszeń i rejestrów publicznych/);
  assert.doesNotMatch(html, /co działa w pilotażu/);
  assert.equal((html.match(/class="autor dowod-ujawnienie"/g) || []).length, 1);
  for (const n of ['HR KONO', 'KONO Sp. z o.o.']) assert.ok(html.includes(n), `brak nazwy spółki ${n}`);
});
