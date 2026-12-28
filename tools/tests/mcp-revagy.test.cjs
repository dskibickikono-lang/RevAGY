'use strict';
/* Lokalny serwer MCP tylko do odczytu (T-048): tools/mcp-revagy/server.mjs.
   Serwer działa jako proces potomny na katalogu-fiksturze w os.tmpdir(), zbudowanym przez buildery
   z integrations/agentic-web.mjs (bez builda Astro). Transport stdio: JSON-RPC 2.0, jedna wiadomość w wierszu.
   1. Handshake: initialize (2025-06-18 i negocjacja wersji: 2025-11-25, 2025-03-26), notifications/initialized, ping.
   2. tools/list i każde narzędzie; błędne argumenty; path traversal w read_page_markdown.
   3. resources/list i resources/read.
   4. Błędy JSON-RPC: -32700, -32600, -32601, -32602; powiadomienia bez odpowiedzi.
   5. Brak katalogu dist: błąd narzędzia z instrukcją, bez awarii procesu. */
const { pominBezBuildu, importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { frazaRe, spacje } = require('../lib/tresc.cjs');

const ROOT = path.join(__dirname, '..', '..');
const SERWER = path.join(ROOT, 'tools', 'mcp-revagy', 'server.mjs');
const imp = importuj;
const NAZWY = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'nazwy-systemow.json'), 'utf8')).nazwy;

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://revagy.pl/</loc><lastmod>2026-11-21</lastmod></url>
  <url><loc>https://revagy.pl/integracja-systemow.html</loc><lastmod>2026-11-22</lastmod></url>
</urlset>
`;
const PODSTRONY = [
  {
    plik: 'produkcja-i-logistyka.html',
    adres: 'https://revagy.pl/produkcja-i-logistyka.html',
    tytul: 'Automatyzacja w produkcji i logistyce: pilot | REVAGY',
    opis: 'Płatny pilot na jednej linii albo zmianie.',
    okruszek: 'Produkcja i logistyka',
    aktualizacja: '2026-11-21',
    usluga: { nazwa: 'Pilot w produkcji i logistyce', opis: 'Płatny pilot na jednej linii albo jednej zmianie.' },
  },
];
const MD = {
  'index.html.md': '# REVAGY\n\nStrona główna (fikstura).\n',
  'integracja-systemow.html.md': '# Integracja systemów\n\nTreść lustra (fikstura).\n',
};

let DIST;
let PLIKI;

test.before(async () => {
  const m = await imp('integrations/agentic-web.mjs');
  DIST = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-mcp-'));
  const lustra = m.lustraMarkdown(m.adresyZSitemapy(SITEMAP));
  PLIKI = m.zbudujWszystko({ zmodyfikowano: m.najnowszyLastmod(SITEMAP), podstrony: PODSTRONY, lustra });
  m.zapiszPliki(DIST, PLIKI);
  for (const [rel, tresc] of Object.entries(MD)) fs.writeFileSync(path.join(DIST, rel), tresc);
  // Plik poza listą luster i poza katalogiem dist — nie może być osiągalny.
  fs.writeFileSync(path.join(DIST, 'tajne.html.md'), 'nie dla serwera\n');
  fs.writeFileSync(path.join(path.dirname(DIST), 'revagy-mcp-poza.md'), 'poza dist\n');
});

test.after(() => {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.rmSync(path.join(path.dirname(DIST), 'revagy-mcp-poza.md'), { force: true });
});

/** Klient testowy: uruchamia serwer i paruje odpowiedzi po id. */
function klient(args = [`--dist=${DIST}`]) {
  const proc = spawn(process.execPath, [SERWER, ...args], { stdio: ['pipe', 'pipe', 'pipe'], env: { PATH: process.env.PATH } });
  let bufor = '';
  const wiadomosci = [];
  const czekajacy = [];
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d; });
  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (d) => {
    bufor += d;
    let i;
    while ((i = bufor.indexOf('\n')) >= 0) {
      const wiersz = bufor.slice(0, i);
      bufor = bufor.slice(i + 1);
      if (!wiersz.trim()) continue;
      const msg = JSON.parse(wiersz);
      wiadomosci.push(msg);
      for (const c of [...czekajacy]) {
        if (c.pasuje(msg)) { czekajacy.splice(czekajacy.indexOf(c), 1); c.resolve(msg); }
      }
    }
  });
  const czekaj = (pasuje, ms = 5000) => new Promise((resolve, reject) => {
    const juz = wiadomosci.find(pasuje);
    if (juz) return resolve(juz);
    const t = setTimeout(() => reject(new Error(`brak odpowiedzi; stderr: ${stderr}`)), ms);
    czekajacy.push({ pasuje, resolve: (m) => { clearTimeout(t); resolve(m); } });
  });
  let nr = 0;
  return {
    proc,
    wiadomosci,
    surowe(tekst) { proc.stdin.write(tekst.endsWith('\n') ? tekst : `${tekst}\n`); },
    async zadanie(method, params) {
      const id = ++nr;
      proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, ...(params === undefined ? {} : { params }) })}\n`);
      return czekaj((m) => m.id === id);
    },
    powiadomienie(method, params) { proc.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, ...(params ? { params } : {}) })}\n`); },
    czekaj,
    async zamknij() {
      proc.stdin.end();
      await new Promise((r) => (proc.exitCode !== null ? r() : proc.on('exit', r)));
      return proc.exitCode;
    },
  };
}

async function polaczony() {
  const k = klient();
  const init = await k.zadanie('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
  assert.ok(init.result, JSON.stringify(init));
  k.powiadomienie('notifications/initialized');
  return k;
}

const wywolaj = (k, name, args) => k.zadanie('tools/call', { name, arguments: args });

test('mcp: handshake — initialize 2025-06-18, możliwości tools i resources, potem ping', async () => {
  const k = klient();
  try {
    const r = await k.zadanie('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
    assert.equal(r.jsonrpc, '2.0');
    assert.equal(r.result.protocolVersion, '2025-06-18');
    assert.deepEqual(r.result.capabilities, { tools: {}, resources: {} });
    assert.equal(r.result.serverInfo.name, 'revagy');
    assert.equal(typeof r.result.serverInfo.version, 'string');
    assert.match(r.result.instructions, /tylko do odczytu/);
    const przed = k.wiadomosci.length;
    k.powiadomienie('notifications/initialized');
    const p = await k.zadanie('ping');
    assert.deepEqual(p.result, {});
    assert.equal(k.wiadomosci.length, przed + 1, 'powiadomienie nie dostaje odpowiedzi');
    assert.equal(await k.zamknij(), 0);
  } finally { k.proc.kill(); }
});

test('mcp: initialize z nieobsługiwaną wersją — serwer odpowiada najnowszą (2025-11-25); brak wersji to -32602', async () => {
  const k = klient();
  try {
    const r = await k.zadanie('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    assert.equal(r.result.protocolVersion, '2025-11-25');
    const z = await k.zadanie('initialize', { capabilities: {} });
    assert.equal(z.error.code, -32602);
  } finally { k.proc.kill(); }
});

test('mcp: negocjacja wersji (#363) — obsługiwana wersja klienta wraca bez zmian; serverInfo ma opis', async () => {
  for (const wersja of ['2025-11-25', '2025-06-18', '2025-03-26']) {
    const k = klient();
    try {
      const r = await k.zadanie('initialize', { protocolVersion: wersja, capabilities: {}, clientInfo: { name: 't', version: '0' } });
      assert.equal(r.result.protocolVersion, wersja);
      assert.match(r.result.serverInfo.description, /Tylko do odczytu/);
    } finally { k.proc.kill(); }
  }
});

test('mcp: 2025-11-25 — błędne argumenty narzędzia to wynik z isError (SEP-1303), nieznane narzędzie nadal -32602', async () => {
  const k = klient();
  try {
    await k.zadanie('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    k.powiadomienie('notifications/initialized');
    const r = await wywolaj(k, 'calculate_roi_estimate', { osoby: -5 });
    assert.ok(r.result, JSON.stringify(r));
    assert.equal(r.result.isError, true);
    assert.match(r.result.content[0].text, /Błędne argumenty narzędzia calculate_roi_estimate/);
    const s = await wywolaj(k, 'read_page_markdown', { strona: '../package.json' });
    assert.equal(s.result && s.result.isError, true, JSON.stringify(s));
    const n = await wywolaj(k, 'nie_ma_takiego', {});
    assert.equal(n.error.code, -32602);
  } finally { k.proc.kill(); }
});

test('mcp: tools/list — sześć narzędzi tylko do odczytu, każde z inputSchema', async () => {
  const k = await polaczony();
  try {
    const r = await k.zadanie('tools/list', {});
    const nazwy = r.result.tools.map((t) => t.name);
    assert.deepEqual(nazwy, ['get_company_facts', 'list_offerings', 'get_verified_case_studies', 'calculate_roi_estimate', 'read_page_markdown', 'prepare_consultation_brief']);
    for (const t of r.result.tools) {
      assert.equal(t.inputSchema.type, 'object', t.name);
      assert.equal(t.inputSchema.additionalProperties, false, t.name);
      assert.ok(t.description && t.description.length > 20, t.name);
      assert.equal(t.annotations.readOnlyHint, true, t.name);
      assert.equal(t.annotations.openWorldHint, false, t.name);
    }
    const roi = r.result.tools.find((t) => t.name === 'calculate_roi_estimate').inputSchema.properties;
    assert.deepEqual([roi.osoby.minimum, roi.osoby.maximum], [1, 60]);
    assert.deepEqual([roi.godziny.minimum, roi.godziny.maximum], [1, 30]);
    assert.deepEqual([roi.stawka.minimum, roi.stawka.maximum, roi.stawka.multipleOf], [40, 250, 5]);
    assert.deepEqual(roi.udzial.enum, [0.4, 0.6, 0.8]);
    const strona = r.result.tools.find((t) => t.name === 'read_page_markdown').inputSchema.properties.strona;
    assert.deepEqual(strona.enum, ['index.html', 'integracja-systemow.html']);
  } finally { k.proc.kill(); }
});

test('mcp: get_company_facts, list_offerings, get_verified_case_studies zwracają pliki z dist bez zmian', async () => {
  const k = await polaczony();
  try {
    for (const [nazwa, plik] of [['get_company_facts', 'api-static/facts.json'], ['list_offerings', 'api-static/offerings.json'], ['get_verified_case_studies', 'api-static/case-studies.json']]) {
      const r = await wywolaj(k, nazwa, {});
      assert.ok(r.result, JSON.stringify(r));
      assert.notEqual(r.result.isError, true);
      assert.deepEqual(r.result.structuredContent, PLIKI[plik], nazwa);
      assert.equal(r.result.content[0].type, 'text');
      assert.deepEqual(JSON.parse(r.result.content[0].text), PLIKI[plik], nazwa);
    }
    // argumenty spoza schematu
    const z = await wywolaj(k, 'get_company_facts', { cokolwiek: 1 });
    assert.equal(z.error.code, -32602);
  } finally { k.proc.kill(); }
});

test('mcp: calculate_roi_estimate — wzór strony, wartości domyślne, nota o szacunku', async () => {
  const k = await polaczony();
  try {
    const d = await wywolaj(k, 'calculate_roi_estimate', {});
    const fakty = PLIKI['api-static/facts.json'].kalkulatorRoi;
    assert.deepEqual(d.result.structuredContent.wejscie, { osoby: 8, godziny: 6, stawka: 65, udzial: 0.6 });
    assert.deepEqual(d.result.structuredContent.wynik, fakty.przykladDomyslny.wynik);
    assert.equal(d.result.structuredContent.nota, fakty.nota);
    assert.match(d.result.structuredContent.nota, /szacunek/);
    assert.match(d.result.structuredContent.nota, /audycie/);
    // 10 × 5 × 4,33 = 216,5 h; × 0,8 = 173,2 h; × 100 zł × 12 = 207 840 zł → 208 000; 173,2 / 160 = 1,08 → 1,1
    const r = await wywolaj(k, 'calculate_roi_estimate', { osoby: 10, godziny: 5, stawka: 100, udzial: 0.8 });
    assert.deepEqual(r.result.structuredContent.wynik, { godzinyDzis: 217, godzinyOdzyskane: 173, godzinyPoWdrozeniu: 43, wartoscRoczna: 208000, etaty: 1.1 });
    assert.match(r.result.content[0].text, /szacunek/);
  } finally { k.proc.kill(); }
});

test('mcp: calculate_roi_estimate — argumenty poza zakresem suwaków to błąd -32602', async () => {
  const k = await polaczony();
  try {
    const zle = [
      { osoby: 0 }, { osoby: 61 }, { osoby: 2.5 }, { osoby: '8' }, { godziny: 31 }, { godziny: 0 },
      { stawka: 35 }, { stawka: 255 }, { stawka: 67 }, { udzial: 0.5 }, { udzial: 1 }, { inne: 1 },
    ];
    for (const args of zle) {
      const r = await wywolaj(k, 'calculate_roi_estimate', args);
      assert.equal(r.error && r.error.code, -32602, `oczekiwano -32602 dla ${JSON.stringify(args)}: ${JSON.stringify(r)}`);
      assert.match(r.error.message, /\S/);
    }
    const n = await k.zadanie('tools/call', { name: 'calculate_roi_estimate', arguments: [1, 2] });
    assert.equal(n.error.code, -32602);
  } finally { k.proc.kill(); }
});

test('mcp: read_page_markdown — tylko strony z listy luster, bez path traversal', async () => {
  const k = await polaczony();
  try {
    const r = await wywolaj(k, 'read_page_markdown', { strona: 'integracja-systemow.html' });
    assert.equal(r.result.content[0].text, MD['integracja-systemow.html.md']);
    const g = await wywolaj(k, 'read_page_markdown', { strona: 'index.html' });
    assert.equal(g.result.content[0].text, MD['index.html.md']);
    const zle = [
      '../../etc/passwd', '..%2F..%2Fetc%2Fpasswd', '/etc/passwd', 'integracja-systemow.html.md', 'tajne.html',
      '../revagy-mcp-poza', 'nie-ma.html', 'INDEX.HTML', 'index.html\u0000', '', 'a/../index.html',
    ];
    for (const strona of zle) {
      const x = await wywolaj(k, 'read_page_markdown', { strona });
      assert.equal(x.error && x.error.code, -32602, `oczekiwano -32602 dla ${JSON.stringify(strona)}: ${JSON.stringify(x)}`);
    }
    const bez = await wywolaj(k, 'read_page_markdown', {});
    assert.equal(bez.error.code, -32602);
  } finally { k.proc.kill(); }
});

test('mcp: read_page_markdown — strona z listy bez pliku lustra to błąd narzędzia (isError), nie awaria', async () => {
  const kopia = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-mcp-bez-'));
  try {
    fs.cpSync(DIST, kopia, { recursive: true });
    fs.rmSync(path.join(kopia, 'index.html.md'));
    const k = klient([`--dist=${kopia}`]);
    try {
      await k.zadanie('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } });
      const r = await wywolaj(k, 'read_page_markdown', { strona: 'index.html' });
      assert.equal(r.result.isError, true);
      assert.match(r.result.content[0].text, /index\.html\.md/);
    } finally { k.proc.kill(); }
  } finally { fs.rmSync(kopia, { recursive: true, force: true }); }
});

test('mcp: prepare_consultation_brief — tekst do wysłania przez człowieka, bez nazw własnych systemów, nic nie wysyła', async () => {
  const k = await polaczony();
  try {
    const r = await wywolaj(k, 'prepare_consultation_brief', {
      firma: 'DEMO Sp. z o.o.',
      proces: 'Faktury kosztowe przepisujemy ręcznie z Comarch ERP do arkusza.',
      systemy: ['system ERP', 'Salesforce', 'program kadrowo-płacowy'],
      wolumen: 'ok. 400 faktur miesięcznie',
    });
    const w = r.result.structuredContent;
    assert.equal(w.do, 'kontakt@revagy.pl');
    assert.match(w.temat, /DEMO Sp\. z o\.o\./);
    assert.match(w.tresc, /Faktury kosztowe/);
    assert.match(w.tresc, /system ERP/);
    assert.match(w.tresc, /program kadrowo-płacowy/);
    assert.match(w.tresc, /ok\. 400 faktur miesięcznie/);
    assert.equal(w.wyslano, false);
    assert.match(w.uwaga, /niczego nie wysyła/);
    assert.ok(w.mailto.startsWith('mailto:kontakt@revagy.pl?subject='));
    const calosc = spacje(JSON.stringify(r.result));
    for (const nazwa of NAZWY) assert.equal(calosc.match(frazaRe(nazwa, { slowo: true })), null, `nazwa „${nazwa}” w wyniku`);
    assert.equal(w.ostrzezenia.length, 2);
    for (const o of w.ostrzezenia) assert.match(o, /kategori/);
    // bez nazw własnych: bez ostrzeżeń
    const czysty = await wywolaj(k, 'prepare_consultation_brief', { firma: 'Firma', proces: 'Umowy z systemu HR do kadr.' });
    assert.deepEqual(czysty.result.structuredContent.ostrzezenia, []);
    // walidacja
    for (const args of [{ proces: 'x' }, { firma: 'F' }, { firma: 'Firma', proces: 'x', systemy: 'system ERP' }, { firma: 'Firma', proces: 'x', telefon: '1' }, { firma: 'x'.repeat(161), proces: 'x' }]) {
      const z = await wywolaj(k, 'prepare_consultation_brief', args);
      assert.equal(z.error && z.error.code, -32602, JSON.stringify(args));
    }
  } finally { k.proc.kill(); }
});

test('mcp: resources/list i resources/read — trzy pliki JSON i lustra Markdown', async () => {
  const k = await polaczony();
  try {
    const l = await k.zadanie('resources/list', {});
    const uris = l.result.resources.map((x) => x.uri);
    assert.deepEqual(uris, ['revagy://api/facts.json', 'revagy://api/offerings.json', 'revagy://api/case-studies.json', 'revagy://page/index.html', 'revagy://page/integracja-systemow.html']);
    for (const x of l.result.resources) assert.ok(x.name && x.mimeType, x.uri);
    const f = await k.zadanie('resources/read', { uri: 'revagy://api/facts.json' });
    assert.deepEqual(f.result.contents, [{ uri: 'revagy://api/facts.json', mimeType: 'application/json', text: fs.readFileSync(path.join(DIST, 'api-static', 'facts.json'), 'utf8') }]);
    const p = await k.zadanie('resources/read', { uri: 'revagy://page/integracja-systemow.html' });
    assert.deepEqual(p.result.contents, [{ uri: 'revagy://page/integracja-systemow.html', mimeType: 'text/markdown', text: MD['integracja-systemow.html.md'] }]);
    for (const uri of ['revagy://page/../tajne.html', 'revagy://page/tajne.html', 'revagy://api/../../etc/passwd', 'file:///etc/passwd', 'revagy://api/agent.json']) {
      const x = await k.zadanie('resources/read', { uri });
      assert.equal(x.error && x.error.code, -32002, `${uri}: ${JSON.stringify(x)}`);
    }
    const bez = await k.zadanie('resources/read', {});
    assert.equal(bez.error.code, -32602);
  } finally { k.proc.kill(); }
});

test('mcp: błędy JSON-RPC — parse error, invalid request, nieznana metoda, nieznane narzędzie', async () => {
  const k = await polaczony();
  try {
    k.surowe('{to nie jest json');
    const a = await k.czekaj((m) => m.error && m.error.code === -32700);
    assert.equal(a.id, null);
    k.surowe(JSON.stringify({ jsonrpc: '2.0', id: 501 }));
    assert.equal((await k.czekaj((m) => m.id === 501)).error.code, -32600);
    k.surowe(JSON.stringify({ jsonrpc: '1.0', id: 502, method: 'ping' }));
    assert.equal((await k.czekaj((m) => m.id === 502)).error.code, -32600);
    k.surowe(JSON.stringify({ jsonrpc: '2.0', id: { x: 1 }, method: 'ping' }));
    assert.equal((await k.czekaj((m) => m.error && m.error.code === -32600 && m.id === null)).error.code, -32600);
    k.surowe(JSON.stringify([{ jsonrpc: '2.0', id: 503, method: 'ping' }]));
    await k.czekaj((m) => m.error && m.error.code === -32600 && m.id === null && /wsad|batch/i.test(m.error.message));
    const n = await k.zadanie('nie/ma/takiej', {});
    assert.equal(n.error.code, -32601);
    const t = await wywolaj(k, 'send_email', {});
    assert.equal(t.error.code, -32602);
    const p = await k.zadanie('tools/call', 'zle');
    assert.equal(p.error.code, -32602);
    // nieznane powiadomienie: bez odpowiedzi; serwer działa dalej
    const przed = k.wiadomosci.length;
    k.powiadomienie('notifications/cokolwiek');
    assert.deepEqual((await k.zadanie('ping')).result, {});
    assert.equal(k.wiadomosci.length, przed + 1);
    // wiersz z CRLF też jest przyjmowany
    k.surowe(`${JSON.stringify({ jsonrpc: '2.0', id: 504, method: 'ping' })}\r\n`);
    assert.deepEqual((await k.czekaj((m) => m.id === 504)).result, {});
  } finally { k.proc.kill(); }
});

test('mcp: brak katalogu dist — narzędzie zwraca błąd z instrukcją budowania, proces działa dalej', async () => {
  const k = klient([`--dist=${path.join(os.tmpdir(), 'revagy-mcp-nie-ma-takiego-katalogu')}`]);
  try {
    const init = await k.zadanie('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    assert.ok(init.result);
    const r = await wywolaj(k, 'get_company_facts', {});
    assert.equal(r.result.isError, true);
    assert.match(r.result.content[0].text, /npm run build/);
    assert.deepEqual((await k.zadanie('ping')).result, {});
  } finally { k.proc.kill(); }
});

test('mcp: serwer nie korzysta z sieci ani procesów potomnych', () => {
  const zrodla = ['server.mjs', 'definicje.mjs'].map((f) => fs.readFileSync(path.join(ROOT, 'tools', 'mcp-revagy', f), 'utf8')).join('\n');
  assert.doesNotMatch(zrodla, /node:(https?|net|tls|dgram|dns|child_process)|\bfetch\(|XMLHttpRequest|WebSocket/);
});

// ——— T-048: serwer na prawdziwym katalogu wynikowym (po buildzie), ta sama treść co strona ———
test('mcp-revagy: na zbudowanym dist/ czyta lustro strony głównej i liczy jak kalkulator strony (97 000 zł)', { skip: pominBezBuildu(!fs.existsSync(path.join(__dirname, '../../dist/index.html.md')), 'brak dist/ (uruchom build)') }, async () => {
  const { spawn } = require('node:child_process');
  const root = path.join(__dirname, '../..');
  const p = spawn(process.execPath, [path.join(root, 'tools/mcp-revagy/server.mjs'), `--dist=${path.join(root, 'dist')}`]);
  const odp = new Map();
  let buf = '';
  p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const o = JSON.parse(buf.slice(0, i)); odp.set(o.id, o); buf = buf.slice(i + 1); } });
  const wyslij = (o) => p.stdin.write(`${JSON.stringify(o)}\n`);
  wyslij({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } });
  wyslij({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'read_page_markdown', arguments: { strona: 'index.html' } } });
  wyslij({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'calculate_roi_estimate', arguments: { osoby: 8, godziny: 6, stawka: 65, udzial: 0.6 } } });
  try {
    for (let t = 0; t < 100 && odp.size < 3; t++) await new Promise((r) => setTimeout(r, 50));
    const lustro = odp.get(2).result.content[0].text;
    assert.equal(lustro, fs.readFileSync(path.join(root, 'dist/index.html.md'), 'utf8'));
    assert.match(odp.get(3).result.content[0].text, /125 h miesięcznie.*97 000 zł.*0,8 etatu/s);
  } finally {
    p.kill();
  }
});

/* MCP 2026-07-28 (#426): żądania bez initialize, wersja i możliwości klienta w _meta. */
const META = 'io.modelcontextprotocol/';
const meta = (wersja = '2026-07-28') => ({ [`${META}protocolVersion`]: wersja, [`${META}clientCapabilities`]: {}, [`${META}clientInfo`]: { name: 't', version: '0' } });

test('mcp 2026-07-28: server/discover bez initialize podaje wersje, możliwości i tożsamość serwera', async () => {
  const k = klient();
  try {
    const r = await k.zadanie('server/discover', { _meta: meta() });
    assert.deepEqual(r.result.supportedVersions, ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26']);
    assert.deepEqual(r.result.capabilities, { tools: {}, resources: {} });
    assert.equal(r.result.resultType, 'complete');
    assert.equal(r.result._meta[`${META}serverInfo`].name, 'revagy');
    assert.equal(r.result.cacheScope, 'public');
    assert.ok(Number.isInteger(r.result.ttlMs) && r.result.ttlMs >= 0);
  } finally {
    await k.zamknij();
  }
});

test('mcp 2026-07-28: listy, zasób i narzędzie działają bez initialize i nie zależą od poprzednich żądań', async () => {
  const k = klient();
  try {
    for (const [metoda, params, pole] of [['tools/list', {}, 'tools'], ['resources/list', {}, 'resources'], ['resources/read', { uri: 'revagy://api/facts.json' }, 'contents']]) {
      const { result } = await k.zadanie(metoda, { ...params, _meta: meta() });
      assert.ok(result[pole].length > 0, metoda);
      assert.equal(result.resultType, 'complete', metoda);
      assert.equal(result.cacheScope, 'public', metoda);
      assert.equal(result._meta[`${META}serverInfo`].name, 'revagy', metoda);
    }
    const roi = await k.zadanie('tools/call', { name: 'calculate_roi_estimate', arguments: {}, _meta: meta() });
    assert.equal(roi.result.resultType, 'complete');
    assert.ok(!('ttlMs' in roi.result), 'wynik narzędzia nie ma wskazówek pamięci podręcznej');
    const zle = await k.zadanie('tools/call', { name: 'calculate_roi_estimate', arguments: { osoby: 'x' }, _meta: meta() });
    assert.equal(zle.result.isError, true);
    // Ten sam proces, klient z initialize: bez pól nowej wersji.
    const init = await k.zadanie('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    assert.equal(init.result.protocolVersion, '2025-06-18');
    const stare = await k.zadanie('tools/list');
    assert.ok(!('resultType' in stare.result) && !('_meta' in stare.result));
  } finally {
    await k.zamknij();
  }
});

test('mcp 2026-07-28: błędy — nieobsługiwana wersja -32022, brak możliwości -32602, usunięte metody -32601, brak zasobu -32602', async () => {
  const k = klient();
  try {
    const wersja = await k.zadanie('tools/list', { _meta: meta('1900-01-01') });
    assert.equal(wersja.error.code, -32022);
    assert.equal(wersja.error.data.requested, '1900-01-01');
    assert.ok(wersja.error.data.supported.includes('2026-07-28'));
    const bez = await k.zadanie('tools/list', { _meta: { [`${META}protocolVersion`]: '2026-07-28' } });
    assert.equal(bez.error.code, -32602);
    for (const metoda of ['initialize', 'ping', 'subscriptions/listen']) {
      assert.equal((await k.zadanie(metoda, { _meta: meta() })).error.code, -32601, metoda);
    }
    assert.equal((await k.zadanie('resources/read', { uri: 'revagy://nie-ma', _meta: meta() })).error.code, -32602);
    assert.equal((await k.zadanie('resources/read', { uri: 'revagy://nie-ma' })).error.code, -32002, 'starsze wersje bez zmian');
    // Nowej wersji nie da się ustalić w initialize.
    const init = await k.zadanie('initialize', { protocolVersion: '2026-07-28', capabilities: {}, clientInfo: { name: 't', version: '0' } });
    assert.equal(init.result.protocolVersion, '2025-11-25');
  } finally {
    await k.zamknij();
  }
});

test('mcp: wersja protokołu, która nie jest tekstem → -32022, proces działa dalej', async () => {
  const k = klient();
  try {
    const wartosci = ['{"toString":0}', '[{"toString":0}]', `${'['.repeat(20000)}${']'.repeat(20000)}`, '5'];
    for (const [i, wartosc] of wartosci.entries()) {
      const params = `"params":{"_meta":{"${META}protocolVersion":${wartosc}}}`;
      k.surowe(`{"jsonrpc":"2.0","method":"tools/list",${params}}`); // powiadomienie: bez id
      k.surowe(`{"jsonrpc":"2.0","id":"w${i}","method":"tools/list",${params}}`);
      const r = await k.czekaj((m) => m.id === `w${i}`);
      assert.equal(r.error.code, -32022);
      assert.equal(r.error.data.requested, null);
      assert.ok((await k.zadanie('ping')).result);
    }
  } finally {
    assert.equal(await k.zamknij(), 0);
  }
});
