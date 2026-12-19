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

/** Uruchamia skrypt node i zwraca { kod, out, err }. */
function uruchom(args, { env = {}, cwd = REPO } = {}) {
  const r = spawnSync(process.execPath, args, {
    cwd,
    env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env },
    encoding: 'utf8',
  });
  return { kod: r.status, out: r.stdout, err: r.stderr };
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

module.exports = { escRe, WYMAGAJ_BUILDU, pominBezBuildu, TOOLS, REPO, tmp, zapisz, uruchom, indexBazowy, importuj };
