'use strict';
/* deploy/podglad.py (krok 7, T-20261206-002): podgląd PR pobierany przez serwer. Atrapa API GitHub na 127.0.0.1;
   skrypt działa na katalogu tymczasowym. Wymaga python3 i tar (są na ubuntu-latest); bez nich testy są pomijane. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { execFile, execFileSync, spawnSync } = require('node:child_process');

const SKRYPT = path.join(__dirname, '..', '..', 'deploy', 'podglad.py');
const maPythona = spawnSync('python3', ['--version']).status === 0 && spawnSync('tar', ['--version']).status === 0 && spawnSync('zip', ['-v']).status === 0;
const SHA = 'a'.repeat(40);
const SHA2 = 'b'.repeat(40);

function artefakt(dir, { tresc = '<!doctype html><title>PR</title>podglad', zlaSuma = false, wyjscie = false } = {}) {
  const src = path.join(dir, 'src');
  fs.rmSync(src, { recursive: true, force: true });
  fs.mkdirSync(path.join(src, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(src, 'index.html'), tresc);
  fs.writeFileSync(path.join(src, 'assets', 'a.css'), 'body{}');
  const out = path.join(dir, 'out');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  const tgz = 'revagy-dist-merge.tar.gz';
  if (wyjscie) {
    fs.writeFileSync(path.join(dir, 'zly.txt'), 'x');
    execFileSync('tar', ['-czf', path.join(out, tgz), '-C', src, '.', '-P', '--transform', 's|^.*zly.txt$|../../zly.txt|', path.join(dir, 'zly.txt')]);
  } else execFileSync('tar', ['-czf', path.join(out, tgz), '-C', src, '.']);
  const suma = crypto.createHash('sha256').update(fs.readFileSync(path.join(out, tgz))).digest('hex');
  fs.writeFileSync(path.join(out, 'SHA256SUMS'), `${zlaSuma ? '0'.repeat(64) : suma}  ${tgz}\n`);
  const zip = path.join(dir, 'a.zip');
  fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-q', '-j', zip, path.join(out, tgz), path.join(out, 'SHA256SUMS')]);
  return fs.readFileSync(zip);
}

/** Atrapa API: stan = { prs: [{ numer, sha, fork, etykieta }], zielone: Set(sha), zip: Buffer }. Zapisuje nagłówki żądań. */
function atrapa(stan) {
  const widziane = [];
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    widziane.push({ sciezka: u.pathname, auth: req.headers.authorization || '' });
    const json = (o) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    let m;
    if (u.pathname === '/repos/o/r/issues') return json([{ number: 7 }, ...stan.prs.filter((p) => p.etykieta !== false).map((p) => ({ number: p.numer, pull_request: {} }))]);
    if ((m = /^\/repos\/o\/r\/pulls\/(\d+)$/.exec(u.pathname))) {
      const p = stan.prs.find((x) => x.numer === Number(m[1]));
      return json({ number: p.numer, head: { sha: p.sha, repo: { full_name: p.fork ? 'obcy/r' : 'o/r' } } });
    }
    if (u.pathname === '/repos/o/r/actions/runs') return json({ workflow_runs: stan.zielone.has(u.searchParams.get('head_sha')) ? [{ id: 5 }] : [] });
    if (u.pathname === '/repos/o/r/actions/runs/5/artifacts') return json({ artifacts: [{ id: 1, name: 'podglad-x' }, { id: 9, name: 'revagy-dist-merge', expired: false }] });
    if (u.pathname === '/repos/o/r/actions/artifacts/9/zip') { res.writeHead(302, { location: `http://127.0.0.1:${srv.address().port}/magazyn/a.zip` }); return res.end(); }
    if (u.pathname === '/magazyn/a.zip') { res.writeHead(200, { 'content-type': 'application/zip' }); return res.end(stan.zip); }
    res.writeHead(404); res.end();
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, widziane, url: `http://127.0.0.1:${srv.address().port}` })));
}

const uruchom = (url, katalog, env = {}) => new Promise((ok) => {
  execFile('python3', [SKRYPT], { env: { PATH: process.env.PATH, PODGLAD_TOKEN: 'tajny-token-testowy', PODGLAD_REPO: 'o/r', PODGLAD_KATALOG: katalog, PODGLAD_API: url, ...env } },
    (e, out, err) => ok({ kod: e ? e.code : 0, out, err }));
});
const cel = (katalog) => { try { return fs.readlinkSync(path.join(katalog, 'current')); } catch { return null; } };

test('podglad: PR z etykietą i zielonym CI trafia na podgląd; token tylko do API; zmiana PR i zdjęcie etykiety', { skip: !maPythona && 'brak python3/tar/zip' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'podglad-'));
  const katalog = path.join(dir, 'www');
  const stan = { prs: [{ numer: 12, sha: SHA }], zielone: new Set([SHA]), zip: artefakt(dir) };
  const a = await atrapa(stan);
  try {
    let r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 0, r.err);
    assert.equal(cel(katalog), `wydania/pr-12-${SHA.slice(0, 12)}`);
    assert.match(fs.readFileSync(path.join(katalog, 'current', 'index.html'), 'utf8'), /podglad/);
    assert.equal(fs.readFileSync(path.join(katalog, 'current', '_podglad.txt'), 'utf8'), `PR 12\ncommit ${SHA}\n`);
    assert.ok(fs.existsSync(path.join(katalog, 'current', 'assets', 'a.css')));
    // Token idzie do API, ale nie do magazynu plików po przekierowaniu i nie do logu.
    assert.ok(a.widziane.filter((w) => w.sciezka.startsWith('/repos/')).every((w) => w.auth === 'Bearer tajny-token-testowy'));
    assert.equal(a.widziane.find((w) => w.sciezka === '/magazyn/a.zip').auth, '');
    assert.doesNotMatch(r.out + r.err, /tajny-token-testowy/);
    // Drugi przebieg bez zmian: nic nie pobiera.
    const przed = a.widziane.length;
    r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 0);
    assert.ok(!a.widziane.slice(przed).some((w) => w.sciezka.includes('/artifacts')));
    // Nowy commit bez zielonego CI: zostaje poprzedni stan.
    stan.prs[0].sha = SHA2;
    r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 0);
    assert.match(r.out, /nie ma jeszcze zielonego CI/);
    assert.equal(cel(katalog), `wydania/pr-12-${SHA.slice(0, 12)}`);
    // CI zielone: przełączenie na nowy commit.
    stan.zielone.add(SHA2);
    stan.zip = artefakt(dir, { tresc: '<!doctype html>nowa wersja' });
    r = await uruchom(a.url, katalog);
    assert.equal(cel(katalog), `wydania/pr-12-${SHA2.slice(0, 12)}`);
    assert.match(fs.readFileSync(path.join(katalog, 'current', 'index.html'), 'utf8'), /nowa wersja/);
    // Etykieta zdjęta: strona „brak aktywnego podglądu”, stare wydania sprzątnięte do limitu.
    stan.prs[0].etykieta = false;
    r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 0, r.err);
    assert.equal(cel(katalog), 'wydania/pusty');
    assert.match(fs.readFileSync(path.join(katalog, 'current', 'index.html'), 'utf8'), /Brak aktywnego podglądu/);
    assert.ok(fs.readdirSync(path.join(katalog, 'wydania')).length <= 3);
  } finally { a.srv.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});

test('podglad: zła suma, paczka wychodząca poza katalog, fork i brak ustawień nie zmieniają podglądu', { skip: !maPythona && 'brak python3/tar/zip' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'podglad-'));
  const katalog = path.join(dir, 'www');
  const stan = { prs: [{ numer: 3, sha: SHA }], zielone: new Set([SHA]), zip: artefakt(dir, { zlaSuma: true }) };
  const a = await atrapa(stan);
  try {
    let r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 1);
    assert.match(r.err, /suma SHA-256 paczki nie zgadza się/);
    assert.equal(cel(katalog), null);
    stan.zip = artefakt(dir, { wyjscie: true });
    r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 1, r.out);
    assert.match(r.err, /wychodzi poza katalog/);
    assert.equal(cel(katalog), null);
    assert.deepEqual(fs.readdirSync(path.join(katalog, 'wydania')), []);
    stan.prs[0].fork = true;
    stan.zip = artefakt(dir);
    r = await uruchom(a.url, katalog);
    assert.equal(r.kod, 0);
    assert.match(r.out, /pochodzi z forka/);
    assert.equal(cel(katalog), 'wydania/pusty');
    r = await uruchom(a.url, katalog, { PODGLAD_TOKEN: '' });
    assert.equal(r.kod, 1);
    r = await uruchom('http://127.0.0.1:1', katalog);
    assert.equal(r.kod, 1);
    assert.equal(cel(katalog), 'wydania/pusty');
  } finally { a.srv.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
