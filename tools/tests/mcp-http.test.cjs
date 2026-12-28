'use strict';
/* Zdalny serwer MCP tylko do odczytu (#363): tools/mcp-revagy/http.mjs, Streamable HTTP bez sesji.
   Serwer działa jako proces potomny na losowym porcie 127.0.0.1 i katalogu-fiksturze z integrations/agentic-web.mjs.
   1. initialize (negocjacja wersji), powiadomienie → 202, tools/list, tools/call, resources/read — te same dane co stdio.
   2. Wersja z nagłówka MCP-Protocol-Version: walidacja argumentów jako isError od 2025-11-25; nieobsługiwana wersja → 400.
   3. Ograniczenia: tylko POST /mcp (GET → 405, inna ścieżka → 404), obcy Origin → 403, typ treści → 415,
      limit 64 KB → 413, zły JSON → -32700, wsad → -32600. */
const { importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.join(__dirname, '..', '..');
const SERWER = path.join(ROOT, 'tools', 'mcp-revagy', 'http.mjs');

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

let DIST;
let proc;
let ADRES;

test.before(async () => {
  const m = await importuj('integrations/agentic-web.mjs');
  DIST = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-mcp-http-'));
  const lustra = m.lustraMarkdown(m.adresyZSitemapy(SITEMAP));
  m.zapiszPliki(DIST, m.zbudujWszystko({ zmodyfikowano: m.najnowszyLastmod(SITEMAP), podstrony: PODSTRONY, lustra }));
  fs.writeFileSync(path.join(DIST, 'index.html.md'), '# REVAGY\n\nStrona główna (fikstura).\n');
  fs.writeFileSync(path.join(DIST, 'integracja-systemow.html.md'), '# Integracja systemów\n\nTreść lustra (fikstura).\n');
  proc = spawn(process.execPath, [SERWER, `--dist=${DIST}`, '--port=0'], { stdio: ['ignore', 'pipe', 'pipe'], env: { PATH: process.env.PATH } });
  ADRES = await new Promise((resolve, reject) => {
    let stderr = '';
    const t = setTimeout(() => reject(new Error(`serwer nie wystartował: ${stderr}`)), 10000);
    proc.stderr.on('data', (d) => {
      stderr += d;
      const m2 = stderr.match(/nasłuch (127\.0\.0\.1:\d+)\/mcp/);
      if (m2) { clearTimeout(t); resolve(`http://${m2[1]}`); }
    });
  });
});

test.after(() => {
  if (proc) proc.kill();
  fs.rmSync(DIST, { recursive: true, force: true });
});

const JSON_NAGL = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };

async function post(cialo, naglowki = {}, sciezka = '/mcp') {
  const r = await fetch(`${ADRES}${sciezka}`, { method: 'POST', headers: { ...JSON_NAGL, ...naglowki }, body: typeof cialo === 'string' ? cialo : JSON.stringify(cialo) });
  const tekst = await r.text();
  return { status: r.status, naglowki: r.headers, json: tekst ? JSON.parse(tekst) : null };
}

const init = (wersja) => ({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: wersja, capabilities: {}, clientInfo: { name: 't', version: '0' } } });

test('mcp-http: initialize negocjuje wersję; powiadomienie dostaje 202 bez treści', async () => {
  for (const [klient, serwer] of [['2025-11-25', '2025-11-25'], ['2025-06-18', '2025-06-18'], ['2025-03-26', '2025-03-26'], ['2024-11-05', '2025-11-25']]) {
    const r = await post(init(klient));
    assert.equal(r.status, 200);
    assert.match(r.naglowki.get('content-type'), /^application\/json/);
    assert.equal(r.naglowki.get('mcp-session-id'), null, 'tryb bez sesji');
    assert.equal(r.json.result.protocolVersion, serwer);
    assert.equal(r.json.result.serverInfo.name, 'revagy');
  }
  const p = await post({ jsonrpc: '2.0', method: 'notifications/initialized' }, { 'MCP-Protocol-Version': '2025-11-25' });
  assert.equal(p.status, 202);
  assert.equal(p.json, null);
});

test('mcp-http: tools/list, tools/call i resources/read zwracają dane z dist', async () => {
  const h = { 'MCP-Protocol-Version': '2025-11-25' };
  const l = await post({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, h);
  assert.deepEqual(l.json.result.tools.map((t) => t.name), ['get_company_facts', 'list_offerings', 'get_verified_case_studies', 'calculate_roi_estimate', 'read_page_markdown', 'prepare_consultation_brief']);
  const f = await post({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_company_facts', arguments: {} } }, h);
  assert.equal(f.json.result.structuredContent.firma.kontakt.email, JSON.parse(fs.readFileSync(path.join(DIST, 'api-static', 'facts.json'), 'utf8')).firma.kontakt.email);
  const md = await post({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'read_page_markdown', arguments: { strona: 'integracja-systemow.html' } } }, h);
  assert.match(md.json.result.content[0].text, /Treść lustra/);
  const res = await post({ jsonrpc: '2.0', id: 5, method: 'resources/read', params: { uri: 'revagy://api/facts.json' } }, h);
  assert.equal(res.json.result.contents[0].mimeType, 'application/json');
});

test('mcp-http: wersja z nagłówka — 2025-11-25 daje isError, bez nagłówka (2025-03-26) błąd -32602, nieobsługiwana → 400', async () => {
  const zle = { jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'calculate_roi_estimate', arguments: { osoby: -1 } } };
  const nowa = await post(zle, { 'MCP-Protocol-Version': '2025-11-25' });
  assert.equal(nowa.json.result.isError, true);
  const stara = await post(zle);
  assert.equal(stara.json.error.code, -32602);
  const nieznana = await post(zle, { 'MCP-Protocol-Version': '2099-01-01' });
  assert.equal(nieznana.status, 400);
});

test('mcp-http: tylko POST /mcp; obcy Origin, zły typ treści, za duża treść, zły JSON i wsad są odrzucane', async () => {
  const get = await fetch(`${ADRES}/mcp`);
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('allow'), 'POST');
  const del = await fetch(`${ADRES}/mcp`, { method: 'DELETE' });
  assert.equal(del.status, 405);
  assert.equal((await post(init('2025-11-25'), {}, '/inne')).status, 404);
  assert.equal((await post(init('2025-11-25'), { Origin: 'https://obca.example' })).status, 403);
  assert.equal((await post(init('2025-11-25'), { Origin: 'https://revagy.pl' })).status, 200);
  assert.equal((await post(init('2025-11-25'), { 'Content-Type': 'text/plain' })).status, 415);
  const duza = await post(JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'ping', params: { x: 'a'.repeat(70 * 1024) } }));
  assert.equal(duza.status, 413);
  const zly = await post('{nie json');
  assert.equal(zly.json.error.code, -32700);
  const wsad = await post([init('2025-11-25')]);
  assert.equal(wsad.json.error.code, -32600);
});

test('mcp-http: server.json do rejestru MCP zgodny z serwerem (nazwa, wersja, opis, adres zdalny)', async () => {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'mcp-revagy', 'server.json'), 'utf8'));
  const rdzen = await importuj('tools/mcp-revagy/rdzen.mjs');
  const aw = await importuj('integrations/agentic-web.mjs');
  assert.equal(s.name, 'pl.revagy/mcp', 'przestrzeń nazw domeny revagy.pl (weryfikacja przez DNS)');
  assert.equal(s.version, rdzen.WERSJA_SERWERA);
  assert.equal(s.description, rdzen.OPIS_SERWERA);
  assert.ok(s.description.length <= 100, 'rejestr przyjmuje opis do 100 znaków');
  assert.deepEqual(s.remotes, [{ type: 'streamable-http', url: aw.adresZdalnegoMcp() }]);
  assert.equal(s.packages, undefined, 'bez paczki npm (decyzja D-096)');
});

/* MCP 2026-07-28 (#426): bez initialize; nagłówki powtarzają wersję, metodę i nazwę z treści. */
const M = 'io.modelcontextprotocol/';
function nowe(method, params = {}, { wersja = '2026-07-28', naglowki = {}, meta = {} } = {}) {
  const nazwa = params.name || params.uri;
  const n = { 'MCP-Protocol-Version': wersja, 'Mcp-Method': method, ...(nazwa ? { 'Mcp-Name': nazwa } : {}), ...naglowki };
  for (const k of Object.keys(n)) if (n[k] === null) delete n[k];
  const _meta = { [`${M}protocolVersion`]: wersja, [`${M}clientCapabilities`]: {}, ...meta };
  return post({ jsonrpc: '2.0', id: 7, method, params: { ...params, _meta } }, n);
}

test('mcp-http 2026-07-28: discover, listy, zasób i narzędzie bez initialize', async () => {
  const d = await nowe('server/discover');
  assert.equal(d.status, 200);
  assert.equal(d.json.result.supportedVersions[0], '2026-07-28');
  assert.equal(d.json.result._meta[`${M}serverInfo`].name, 'revagy');
  assert.equal((await nowe('tools/list')).json.result.tools.length, 6);
  assert.equal((await nowe('resources/read', { uri: 'revagy://api/facts.json' })).status, 200);
  const roi = await nowe('tools/call', { name: 'calculate_roi_estimate', arguments: {} });
  assert.equal(roi.status, 200);
  assert.equal(roi.json.result.resultType, 'complete');
  const kod = `=?base64?${Buffer.from('calculate_roi_estimate').toString('base64')}?=`;
  assert.equal((await nowe('tools/call', { name: 'calculate_roi_estimate', arguments: {} }, { naglowki: { 'Mcp-Name': kod } })).status, 200, 'nazwa w base64');
});

test('mcp-http 2026-07-28: brak albo niezgodność nagłówka → 400 i -32020', async () => {
  const narzedzie = { name: 'calculate_roi_estimate', arguments: {} };
  for (const naglowki of [{ 'Mcp-Method': null }, { 'Mcp-Method': 'tools/list' }, { 'Mcp-Name': null }, { 'Mcp-Name': 'inne' }, { 'MCP-Protocol-Version': null }, { 'MCP-Protocol-Version': '2025-11-25' }]) {
    const r = await nowe('tools/call', narzedzie, { naglowki });
    assert.equal(r.status, 400, JSON.stringify(naglowki));
    assert.equal(r.json.error.code, -32020, JSON.stringify(naglowki));
    assert.equal(r.json.id, 7);
  }
  const bezMeta = await post({ jsonrpc: '2.0', id: 7, method: 'tools/list' }, { 'MCP-Protocol-Version': '2026-07-28', 'Mcp-Method': 'tools/list' });
  assert.equal(bezMeta.status, 400);
  assert.equal(bezMeta.json.error.code, -32020);
});

test('mcp-http 2026-07-28: nieobsługiwana wersja → 400 i -32022, nieznana metoda → 404, brak możliwości klienta → 400', async () => {
  const w = await nowe('tools/list', {}, { wersja: '1900-01-01' });
  assert.equal(w.status, 400);
  assert.equal(w.json.error.code, -32022);
  assert.equal(w.json.id, 7);
  assert.equal(w.json.error.data.requested, '1900-01-01');
  const m = await nowe('nie/ma');
  assert.equal(m.status, 404);
  assert.equal(m.json.error.code, -32601);
  const c = await nowe('tools/list', {}, { meta: { [`${M}clientCapabilities`]: undefined } });
  assert.equal(c.status, 400);
  assert.equal(c.json.error.code, -32602);
});

test('mcp-http: wersja protokołu, która nie jest tekstem → 400 i -32022, serwer odpowiada dalej', async () => {
  // Treści jako tekst: JSON.stringify nie zapisze tak głębokiego zagnieżdżenia.
  const wartosci = { obiekt: '{"toString":0}', 'tablica z obiektem': '[{"toString":0}]', 'głębokie zagnieżdżenie': `${'['.repeat(20000)}${']'.repeat(20000)}`, liczba: '5', null: 'null' };
  for (const [nazwa, wartosc] of Object.entries(wartosci)) {
    for (const id of ['"id":7,', '']) {
      const opis = `${nazwa}${id ? '' : ', bez id'}`;
      const r = await post(`{"jsonrpc":"2.0",${id}"method":"tools/list","params":{"_meta":{"${M}protocolVersion":${wartosc}}}}`);
      assert.equal(r.status, 400, opis);
      assert.equal(r.json.error.code, -32022, opis);
      assert.equal(r.json.error.data.requested, null, opis);
      assert.equal(r.json.id, id ? 7 : null, opis);
      assert.equal((await post({ jsonrpc: '2.0', id: 8, method: 'ping' })).status, 200, `ping po: ${opis}`);
    }
  }
});
