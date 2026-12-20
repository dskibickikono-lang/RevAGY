'use strict';
/* Pomocnicze funkcje testów narzędzi kontrolnych. */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const TOOLS = path.join(__dirname, '..');
const REPO = path.join(TOOLS, '..');

function tmp(prefix = 'revagy-narzedzia-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function zapisz(dir, rel, tresc) {
  const p = path.join(dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof tresc === 'string' || Buffer.isBuffer(tresc) ? tresc : JSON.stringify(tresc, null, 2));
  return p;
}

/** Dynamiczny import modułu ESM repozytorium (integrations/, src/) po ścieżce względem katalogu głównego. */
function importuj(rel) {
  return import(pathToFileURL(path.join(REPO, rel)).href);
}

/** W CI (CI=true) albo z REVAGY_WYMAGAJ_DIST=1 brak builda, przeglądarki lub zależności nie jest pominięciem:
    test się uruchamia i pada na brakującym pliku (#100). Lokalnie bez builda nadal pomijamy z powodem. */
const WYMAGAJ_BUILDU = process.env.CI === 'true' || process.env.REVAGY_WYMAGAJ_DIST === '1';

/** Wartość opcji `skip` testu: false, gdy niczego nie brakuje albo build jest wymagany; inaczej powód pominięcia. */
function pominBezBuildu(brak, powod) {
  return Boolean(brak) && !WYMAGAJ_BUILDU && `${powod} (lokalnie; w CI to błąd)`;
}

/** Uruchamia skrypt node i zwraca { kod, out, err }.
    Wyjście idzie do plików, nie przez potok: skrypt kończący się process.exit() mógł zgubić końcówkę
    wyjścia w potoku, gdy test czytał je pod obciążeniem (niestabilne testy walidatora, 20.12.2026). */
function uruchom(args, { env = {}, cwd = REPO } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-uruchom-'));
  const pOut = path.join(dir, 'out');
  const pErr = path.join(dir, 'err');
  const fdOut = fs.openSync(pOut, 'w');
  const fdErr = fs.openSync(pErr, 'w');
  try {
    const r = spawnSync(process.execPath, args, {
      cwd,
      env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env },
      stdio: ['ignore', fdOut, fdErr],
    });
    if (r.error) throw r.error;
    return { kod: r.status, out: fs.readFileSync(pOut, 'utf8'), err: fs.readFileSync(pErr, 'utf8') };
  } finally {
    fs.closeSync(fdOut);
    fs.closeSync(fdErr);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const czekaj = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const zyje = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

/** Wykonuje fn pod blokadą między procesami (node --test uruchamia pliki testów równolegle).
    Blokada to katalog w os.tmpdir() z plikiem pid; blokadę martwego procesu przejmujemy. */
function podBlokada(nazwa, fn, { limitMs = 600000 } = {}) {
  const lock = path.join(os.tmpdir(), `revagy-blokada-${nazwa}`);
  const start = Date.now();
  for (;;) {
    try {
      fs.mkdirSync(lock);
      fs.writeFileSync(path.join(lock, 'pid'), String(process.pid));
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let pid = 0;
      try { pid = Number(fs.readFileSync(path.join(lock, 'pid'), 'utf8')); } catch { /* pid jeszcze niezapisany */ }
      if (pid && !zyje(pid)) { fs.rmSync(lock, { recursive: true, force: true }); continue; }
      if (Date.now() - start > limitMs) throw new Error(`blokada ${lock} zajęta dłużej niż ${limitMs} ms`, { cause: e });
      czekaj(200);
    }
  }
  try { return fn(); } finally { fs.rmSync(lock, { recursive: true, force: true }); }
}

/** Build Astro ze szkicami (REVAGY_SZKICE=1) do katalogu out. Buildy z kilku plików testów naraz dzielą
    .astro/ i node_modules/.astro w repo i psuły się nawzajem („setInternals”), więc idą po kolei. */
function zbudujZeSzkicami(out) {
  return podBlokada('astro-build', () => {
    const r = spawnSync(process.execPath, [path.join(REPO, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', out], {
      cwd: REPO, env: { ...process.env, REVAGY_SZKICE: '1' }, encoding: 'utf8', timeout: 240000,
    });
    return { status: r.status, log: `${r.stdout}\n${r.stderr}` };
  });
}

/** Zbudowana strona główna do testów: zmienna REVAGY_TEST_INDEX, produkcja albo dist/. */
function indexBazowy() {
  const kandydaci = [
    process.env.REVAGY_TEST_INDEX,
    '/var/www/revagy.pl/current/index.html',
    path.join(REPO, 'dist/index.html'),
  ].filter(Boolean);
  const p = kandydaci.find((x) => fs.existsSync(x));
  return p ? { sciezka: p, html: fs.readFileSync(p, 'utf8') } : null;
}

// Tekst dosłownie w new RegExp(): ucieczka wszystkich znaków specjalnych, także „\” (CodeQL nr 7–nr 10).
const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

module.exports = { escRe, WYMAGAJ_BUILDU, pominBezBuildu, TOOLS, REPO, tmp, zapisz, uruchom, podBlokada, zbudujZeSzkicami, indexBazowy, importuj };
