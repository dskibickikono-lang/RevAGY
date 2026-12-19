'use strict';
/* Spójność warstw (R6, karta T-20261212-045, plan kono-state/notes/2026-12-12-plan-recenzja-agenta.md):
   po buildzie te same fakty muszą stać jednakowo na stronach (HTML), w lustrach Markdown, w llms*.txt
   i w danych maszynowych (api-static/*.json, .well-known/agent.json, openapi.json, serwer MCP).
   Sprawdzamy: ceny „od” pakietów (D-072, D-076), kwotę i zwrot audytu (D-028, D-077), liczbę opisów wdrożeń
   (D-020, D-083), segment 50–250 i wartości formularza (D-071, D-080, D-081), czas konsultacji (D-023)
   oraz adres strony rezerwacji terminu (D-082).
   Źródła prawdy: src/data/oferta.mjs, src/config/kontakt.ts i zbudowany dist/. Test nie zna kwot na sztywno,
   więc zmiana ceny w oferta.mjs przechodzi, jeśli wszystkie warstwy się zgadzają. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { REPO, pominBezBuildu, escRe } = require('./pomoc.cjs');

const DIST = path.join(REPO, 'dist');
const BRAK = !fs.existsSync(path.join(DIST, 'api-static', 'facts.json'));
const skip = pominBezBuildu(BRAK, 'brak zbudowanego dist/ (npm run build)');

// Tekst do porównań: twarde spacje i encje jak zwykłe znaki, białe znaki zwinięte.
const norm = (t) => String(t)
  .replace(/&nbsp;|&#160;|\u00a0|\u202f/g, ' ')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&') // &amp; na końcu: „&amp;quot;” zostaje tekstem „&quot;” (CodeQL nr 3)
  .replace(/\s+/g, ' ');
const czytaj = (rel) => norm(fs.readFileSync(path.join(DIST, rel), 'utf8'));
const surowy = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
const json = (rel) => JSON.parse(surowy(rel));
const zawiera = (rel, fraza, opis) => assert.ok(czytaj(rel).includes(norm(fraza)), `${rel}: brak „${fraza}”${opis ? ` (${opis})` : ''}`);

/** Wszystkie pliki tekstowe dist/ (strony, lustra, llms, JSON, skrypty), ścieżki względne. */
function plikiTekstowe(katalog = DIST, wynik = []) {
  for (const w of fs.readdirSync(katalog, { withFileTypes: true })) {
    const p = path.join(katalog, w.name);
    if (w.isDirectory()) plikiTekstowe(p, wynik);
    else if (/\.(html|md|txt|json|js|xml)$/.test(w.name)) wynik.push(path.relative(DIST, p));
  }
  return wynik;
}

/** Fragment HTML sekcji o danym id (do zamykającego </section>). */
function sekcja(html, id) {
  const start = html.search(new RegExp(`<section\\b[^>]*\\bid="${id}"`));
  assert.ok(start >= 0, `brak sekcji #${id}`);
  const koniec = html.indexOf('</section>', start);
  return html.slice(start, koniec < 0 ? undefined : koniec);
}

/** Wartości <option> z <select name="…"> na stronie (bez pustej opcji zastępczej). */
function opcjeSelect(html, name) {
  const m = html.match(new RegExp(`<select\\b[^>]*\\bname="${name}"[^>]*>([\\s\\S]*?)</select>`));
  assert.ok(m, `brak <select name="${name}">`);
  return [...m[1].matchAll(/<option\b[^>]*\bvalue="([^"]*)"/g)].map((x) => x[1]).filter(Boolean);
}

/** Wpisy FAQPage ze wszystkich bloków JSON-LD strony. */
function faqJsonLd(html) {
  const wynik = [];
  const odwiedz = (w) => {
    if (Array.isArray(w)) return w.forEach(odwiedz);
    if (!w || typeof w !== 'object') return;
    if (w['@type'] === 'FAQPage' && Array.isArray(w.mainEntity)) {
      for (const q of w.mainEntity) wynik.push({ pytanie: norm(q.name), odpowiedz: norm(q.acceptedAnswer && q.acceptedAnswer.text) });
    }
    Object.values(w).forEach(odwiedz);
  };
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) odwiedz(JSON.parse(m[1]));
  return wynik;
}

const oferta = async () => (await import(pathToFileURL(path.join(REPO, 'src/data/oferta.mjs')).href)).OFERTA;

/** Stała napisowa z src/config/kontakt.ts (plik TS czytamy jako tekst, bez kompilacji). */
function stalaKontaktu(nazwa) {
  const ts = fs.readFileSync(path.join(REPO, 'src/config/kontakt.ts'), 'utf8');
  const m = ts.match(new RegExp(`export const ${nazwa} = '([^']+)'`));
  assert.ok(m, `src/config/kontakt.ts: brak stałej ${nazwa}`);
  return m[1];
}

const LICZEBNIKI = { 2: 'dwa', 3: 'trzy', 4: 'cztery', 5: 'pięć', 6: 'sześć', 7: 'siedem', 8: 'osiem', 9: 'dziewięć', 10: 'dziesięć' };

// ---------- ceny „od” pakietów (D-072, D-076) ----------

test('ceny pakietów: oferta.mjs = kafle głównej = /dla-firm = lustra = llms-full.txt = offerings.json', { skip }, async () => {
  const O = await oferta();
  const ceny = {
    Start: { cena: O.cenaStartOd, opieka: O.cenaOpiekiStartOd },
    Scale: { cena: O.cenaScaleOd, opieka: O.cenaOpiekiScaleOd },
  };
  const pakiety = json('api-static/offerings.json').pakiety.lista;
  for (const [nazwa, { cena, opieka }] of Object.entries(ceny)) {
    const p = pakiety.find((x) => x.nazwa === nazwa);
    assert.ok(p, `offerings.json: brak pakietu ${nazwa}`);
    if (cena) assert.equal(norm(p.cena), norm(`od ${cena}`), `offerings.json ${nazwa}.cena`);
    if (opieka) assert.equal(norm(p.cenaOpieki), norm(`od ${opieka}/mies.`), `offerings.json ${nazwa}.cenaOpieki`);
    for (const kwota of [cena, opieka].filter(Boolean)) {
      const sama = kwota.replace(/ (netto|brutto)$/, '');
      for (const rel of ['index.html', 'index.html.md', 'dla-firm.html', 'dla-firm.html.md', 'llms-full.txt']) zawiera(rel, sama, `pakiet ${nazwa}`);
    }
  }
  // W drugą stronę: w kaflach głównej i w pakietach offerings.json nie ma kwoty spoza oferta.mjs (stara cena).
  const znane = new Set(Object.values(ceny).flatMap((c) => [c.cena, c.opieka]).filter(Boolean).map((k) => norm(k.replace(/ (netto|brutto)$/, ''))));
  const kwoty = (t) => [...norm(t).matchAll(/\b\d{1,3}(?: \d{3})+ zł/g)].map((m) => m[0]);
  for (const [gdzie, t] of [['index.html #pakiety', sekcja(surowy('index.html'), 'pakiety')], ['offerings.json pakiety', JSON.stringify(json('api-static/offerings.json').pakiety)]]) {
    for (const k of kwoty(t)) assert.ok(znane.has(k), `${gdzie}: kwota „${k}” spoza src/data/oferta.mjs`);
  }
});

// ---------- audyt: kwota i zwrot (D-028, D-077, D-080) ----------

const ZWROT = /do dnia wizyty roboczej, najpóźniej (?:w ciągu )?14 dni od zapłaty/;

test('audyt: kwota z oferta.mjs i zwrot D-077 jednakowo w facts.json, FAQ głównej (HTML i JSON-LD), /dla-firm i llms', { skip }, async () => {
  const O = await oferta();
  const audyt = json('api-static/facts.json').warunkiOferty.find((w) => w.id === 'audyt');
  assert.ok(audyt, 'facts.json: brak warunku „audyt”');
  assert.ok(norm(audyt.tekst).includes(norm(O.kwotaAudytu)), `facts.json audyt: brak kwoty ${O.kwotaAudytu}`);
  assert.match(norm(audyt.tekst), ZWROT, 'facts.json audyt: brak zwrotu D-077');
  for (const rel of ['index.html', 'index.html.md', 'dla-firm.html', 'dla-firm.html.md', 'llms.txt', 'llms-full.txt']) zawiera(rel, O.kwotaAudytu, 'kwota audytu');
  for (const rel of ['index.html', 'index.html.md', 'dla-firm.html', 'dla-firm.html.md', 'llms-full.txt']) assert.match(czytaj(rel), ZWROT, `${rel}: brak zwrotu D-077`);
  // FAQ głównej „Ile kosztuje audyt?”: ta sama odpowiedź z kwotą i zwrotem w JSON-LD (D-080 pkt 2).
  const faq = faqJsonLd(surowy('index.html')).find((q) => q.pytanie === 'Ile kosztuje audyt?');
  assert.ok(faq, 'index.html: brak „Ile kosztuje audyt?” w FAQPage');
  assert.ok(faq.odpowiedz.includes(norm(O.kwotaAudytu)), 'FAQPage „Ile kosztuje audyt?”: brak kwoty');
  assert.match(faq.odpowiedz, ZWROT, 'FAQPage „Ile kosztuje audyt?”: brak zwrotu D-077');
});

test('audyt: nigdzie w dist/ nie zostało stare brzmienie zwrotu „w 14 dni” sprzed D-077', { skip }, () => {
  const stare = /zwrot\S*\s+(?:w ciągu\s+|w\s+|do\s+)14 dni|14 dni na zwrot/i;
  const zle = plikiTekstowe().filter((rel) => stare.test(czytaj(rel)));
  assert.deepEqual(zle, [], `stare brzmienie zwrotu w: ${zle.join(', ')}`);
});

// ---------- opisy wdrożeń (D-020, D-083) ----------

test('wdrożenia: liczby w case-studies.json zgodne ze sobą, z sekcjami stron i z „cztery wdrożenia” na stronach', { skip }, () => {
  const cs = json('api-static/case-studies.json');
  const ids = cs.wdrozenia.map((w) => w.id);
  assert.equal(cs.liczbaOpisow, cs.wdrozenia.length, 'liczbaOpisow ≠ liczba wpisów „wdrozenia”');
  assert.equal(new Set(ids).size, ids.length, 'powtórzone id opisu');
  const zPodzialu = cs.podzialNaStrony.flatMap((p) => {
    assert.equal(p.liczbaOpisow, p.opisy.length, `${p.strona}: liczbaOpisow ≠ długość listy`);
    return p.opisy;
  });
  assert.deepEqual([...zPodzialu].sort(), [...ids].sort(), 'podzialNaStrony nie pokrywa się z listą opisów');
  for (const w of cs.wdrozenia) {
    const [adres, kotwica] = w.strona.split('#');
    const rel = adres.replace('https://revagy.pl/', '') || 'index.html';
    assert.ok(fs.existsSync(path.join(DIST, rel)), `${w.id}: brak strony ${rel}`);
    const html = surowy(rel);
    assert.equal(kotwica, w.sekcja, `${w.id}: kotwica ≠ sekcja`);
    assert.match(html, new RegExp(`\\bid="${kotwica}"`), `${w.id}: brak #${kotwica} na ${rel}`);
    assert.ok(norm(html).includes(norm(w.tytul)), `${w.id}: tytuł „${w.tytul}” nie stoi na ${rel}`);
    const podzial = cs.podzialNaStrony.find((p) => p.strona === adres);
    assert.ok(podzial && podzial.opisy.includes(w.id), `${w.id}: brak w podziale dla ${adres}`);
  }
  // „cztery wdrożenia” = liczba opisów na /wdrozenia.html (D-020), na głównej, /wdrozenia, w llms.txt i w opisie JSON.
  const naWdrozeniach = cs.podzialNaStrony.find((p) => p.strona === 'https://revagy.pl/wdrozenia.html');
  assert.ok(naWdrozeniach, 'case-studies.json: brak podziału dla /wdrozenia.html');
  const slowo = LICZEBNIKI[naWdrozeniach.liczbaOpisow];
  assert.ok(slowo, `brak liczebnika dla ${naWdrozeniach.liczbaOpisow}`);
  const re = new RegExp(`\\b${slowo} wdrożenia\\b`, 'i');
  for (const rel of ['index.html', 'index.html.md', 'wdrozenia.html', 'llms.txt']) assert.match(czytaj(rel), re, `${rel}: brak „${slowo} wdrożenia”`);
  assert.match(norm(cs.opis), re, `case-studies.json opis: brak „${slowo} wdrożenia”`);
  // Żadna warstwa nie podaje innej liczby słownie przy „wdrożenia” (np. „pięć wdrożeń” po starym stanie).
  const inne = Object.entries(LICZEBNIKI).filter(([n]) => Number(n) !== naWdrozeniach.liczbaOpisow).map(([, s]) => s);
  const zle = new RegExp(`\\b(?:${inne.join('|')}) (?:opisane |opublikowane )?wdroże(?:nia|ń)\\b`, 'i');
  for (const rel of ['index.html', 'index.html.md', 'wdrozenia.html', 'wdrozenia.html.md', 'llms.txt', 'api-static/case-studies.json', 'api-static/facts.json', 'api-static/offerings.json']) {
    const m = czytaj(rel).match(zle);
    assert.equal(m, null, `${rel}: „${m && m[0]}” przeczy liczbie ${naWdrozeniach.liczbaOpisow} na /wdrozenia`);
  }
});

// ---------- segment i wartości formularza (D-071, D-080, D-081) ----------

test('segment 50–250: hero głównej, /dla-firm, facts.json i llms.txt mówią to samo', { skip }, () => {
  const seg = json('api-static/facts.json').segment.firmy;
  assert.equal(norm(seg.zakres), '50–250 osób');
  zawiera('index.html', `Automatyzacja i AI dla firm ${seg.zakres}`, 'chip hero D-080');
  for (const rel of ['index.html.md', 'dla-firm.html', 'dla-firm.html.md', 'llms.txt', 'llms-full.txt']) zawiera(rel, '50–250', 'segment');
});

test('formularz: tematy i wielkości z /kontakt.html = agent.json = openapi.json; limit opisu procesu = kontakt.js', { skip }, () => {
  const html = surowy('kontakt.html');
  const tematy = opcjeSelect(html, 'topic');
  const wielkosci = opcjeSelect(html, 'company_size');
  assert.ok(wielkosci.includes('50-250'), 'formularz: brak wielkości 50-250');

  const skill = json('.well-known/agent.json').skills.find((s) => s.id === 'przygotuj-zgloszenie');
  assert.ok(skill, 'agent.json: brak umiejętności przygotuj-zgloszenie');
  const opisSkill = norm(skill.description);

  const oa = json('openapi.json');
  const parametry = [];
  const odwiedz = (w) => {
    if (Array.isArray(w)) return w.forEach(odwiedz);
    if (!w || typeof w !== 'object') return;
    if (w.in === 'query' && typeof w.name === 'string') parametry.push(w);
    Object.values(w).forEach(odwiedz);
  };
  odwiedz(oa);
  const param = (n) => {
    const p = parametry.find((x) => x.name === n);
    assert.ok(p, `openapi.json: brak parametru ${n}`);
    return p;
  };
  assert.deepEqual(param('temat').schema.enum, tematy, 'openapi temat ≠ opcje formularza');
  assert.equal(param('wielkosc').schema.pattern, `^(${wielkosci.join('|')})$`, 'openapi wielkosc ≠ opcje formularza');
  assert.ok(opisSkill.includes(wielkosci.join(', ')), `agent.json: lista wielkości ≠ ${wielkosci.join(', ')}`);
  for (const t of tematy) assert.ok(opisSkill.includes(t), `agent.json: brak tematu ${t}`);

  // Limit opisu procesu: kontakt.js przycina do N znaków; karta agenta, openapi i llms.txt podają to samo N.
  const js = fs.readFileSync(path.join(DIST, 'assets/js/kontakt.js'), 'utf8');
  const m = js.match(/proces[\s\S]{0,300}?\.slice\(0, (\d+)\)/);
  assert.ok(m, 'kontakt.js: brak przycięcia parametru proces');
  const limit = `do ${m[1]} znaków`;
  assert.ok(opisSkill.includes(limit), `agent.json: brak „${limit}”`);
  assert.ok(norm(param('proces').description).includes(limit), `openapi proces: brak „${limit}”`);
  zawiera('llms.txt', `${m[1]} znaków`, 'limit opisu procesu');
});

// ---------- konsultacja (D-023) ----------

test('konsultacja: czas z facts.json stoi na /kontakt, na głównej i w llms-full.txt', { skip }, () => {
  const k = json('api-static/facts.json').warunkiOferty.find((w) => w.id === 'konsultacja');
  const m = norm(k.tekst).match(/(\d+) minut/);
  assert.ok(m, 'facts.json konsultacja: brak czasu w minutach');
  for (const rel of ['kontakt.html', 'index.html', 'index.html.md', 'dla-firm.html', 'llms-full.txt']) zawiera(rel, `${m[1]} minut`, 'czas konsultacji');
});

// ---------- strona rezerwacji terminu (D-082) ----------

test('rezerwacja terminu: jeden adres z src/config/kontakt.ts w każdym odnośniku „Wybierz termin” i w każdej warstwie', { skip }, () => {
  const adres = stalaKontaktu('REZERWACJA_TERMINU');
  const host = new URL(adres).host;
  // Każdy adres tej usługi w dist/ to ten sam adres (strony, lustra, llms, JSON, skrypt formularza).
  const re = new RegExp(`https://${escRe(host)}/[^\\s"'<>)\\]]+`, 'g');
  const inne = [];
  for (const rel of plikiTekstowe()) for (const m of czytaj(rel).matchAll(re)) if (m[0] !== adres) inne.push(`${rel}: ${m[0]}`);
  assert.deepEqual(inne, [], 'inny adres rezerwacji');
  for (const rel of ['kontakt.html', 'index.html', 'assets/js/kontakt.js', 'llms-full.txt']) zawiera(rel, adres, 'adres rezerwacji');
  // Odnośniki „Wybierz termin” na /kontakt.html i w #kontakt głównej prowadzą tam w nowej karcie, bez iframe.
  for (const rel of ['kontakt.html', 'index.html']) {
    const html = surowy(rel);
    const linki = [...html.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)].filter((m) => /Wybierz termin/.test(m[2]));
    assert.ok(linki.length > 0, `${rel}: brak odnośnika „Wybierz termin”`);
    for (const [, atr] of linki) {
      assert.match(atr, new RegExp(`href="${escRe(adres)}"`), `${rel}: „Wybierz termin” prowadzi gdzie indziej`);
      assert.match(atr, /target="_blank"/, `${rel}: „Wybierz termin” bez nowej karty`);
    }
    assert.doesNotMatch(html, new RegExp(`<iframe[^>]*${escRe(host)}`), `${rel}: rezerwacja w ramce iframe`);
  }
  // Stare zdanie sprzed D-080/D-082 nie wraca jako samodzielne zdanie w żadnej warstwie.
  const stare = plikiTekstowe().filter((rel) => czytaj(rel).includes('Wrócimy z terminem'));
  assert.deepEqual(stare, [], `stare zdanie „Wrócimy z terminem” w: ${stare.join(', ')}`);
});

test('rezerwacja terminu: brief serwera MCP podaje ten sam adres, bez starego zdania', { skip }, async () => {
  const adres = stalaKontaktu('REZERWACJA_TERMINU');
  const proc = spawn(process.execPath, [path.join(REPO, 'tools/mcp-revagy/server.mjs'), `--dist=${DIST}`], { stdio: ['pipe', 'pipe', 'pipe'] });
  try {
    let bufor = '';
    const czekaj = new Map();
    proc.stdout.setEncoding('utf8');
    proc.stdout.on('data', (d) => {
      bufor += d;
      let i;
      while ((i = bufor.indexOf('\n')) >= 0) {
        const linia = bufor.slice(0, i).trim();
        bufor = bufor.slice(i + 1);
        if (!linia) continue;
        const msg = JSON.parse(linia);
        if (czekaj.has(msg.id)) { czekaj.get(msg.id)(msg); czekaj.delete(msg.id); }
      }
    });
    let id = 0;
    const zadanie = (method, params) => new Promise((resolve, reject) => {
      const nr = ++id;
      const t = setTimeout(() => reject(new Error(`brak odpowiedzi na ${method}`)), 10000);
      czekaj.set(nr, (m) => { clearTimeout(t); resolve(m); });
      proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: nr, method, params })}\n`);
    });
    await zadanie('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'spojnosc', version: '0' } });
    proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);
    const r = await zadanie('tools/call', { name: 'prepare_consultation_brief', arguments: { firma: 'Firma', proces: 'Faktury kosztowe do systemu ERP.' } });
    assert.ok(r.result && r.result.structuredContent, `brak wyniku: ${JSON.stringify(r.error || r)}`);
    const uwaga = r.result.structuredContent.uwaga;
    assert.ok(uwaga.includes(adres), `brief MCP: brak adresu rezerwacji w „${uwaga}”`);
    assert.ok(!/Wrócimy z terminem/.test(JSON.stringify(r.result)), 'brief MCP: stare zdanie „Wrócimy z terminem”');
  } finally {
    proc.kill();
  }
});
