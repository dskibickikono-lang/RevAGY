'use strict';
/* Wspólne pliki danych narzędzi: rejestr podstron i wyjątki geometrii strony głównej. */

const fs = require('node:fs');
const path = require('node:path');

/** Skrypty każdej podstrony ofertowej (układ PodstronaLayout), bez parametru wersji. Wpis w tools/podstrony.json
    może podać własną listę w polu "skrypty"; zwykle go nie potrzebuje. */
const SKRYPTY_PODSTRONY = ['/assets/js/panel-zgody.js', '/assets/js/nav.js', '/assets/js/app.js', '/assets/js/wejscie.js', '/assets/js/analytics.js', '/assets/js/clarity.js'];

/** Strony z src/pages/ (katalog główny), które używają układu PodstronaLayout → nazwy plików .html. */
function podstronyWZrodlach(repoRoot) {
  const kat = path.join(repoRoot, 'src', 'pages');
  if (!fs.existsSync(kat)) return [];
  return fs.readdirSync(kat)
    .filter((f) => f.endsWith('.astro') && !f.startsWith('[') && /<PodstronaLayout\b/.test(fs.readFileSync(path.join(kat, f), 'utf8')))
    .map((f) => f.replace(/\.astro$/, '.html')).sort();
}

/** tools/podstrony.json → [{ plik, film, skrypty }] (skrypty domyślnie SKRYPTY_PODSTRONY). Brak pliku: pusta lista. Zły format: wyjątek. */
function wczytajPodstrony(plikJson) {
  if (!fs.existsSync(plikJson)) return [];
  let d;
  try { d = JSON.parse(fs.readFileSync(plikJson, 'utf8')); } catch (e) { throw new Error(`${plikJson}: niepoprawny JSON (${e.message})`, { cause: e }); }
  if (!d || !Array.isArray(d.strony)) throw new Error(`${plikJson}: brak tablicy "strony"`);
  const widziane = new Set();
  d.strony.forEach((s, i) => {
    if (!s || typeof s.plik !== 'string' || !/^[a-z0-9][a-z0-9-]*\.html$/.test(s.plik)) {
      throw new Error(`${plikJson}: strony[${i}].plik musi być nazwą pliku .html w katalogu głównym (małe litery, cyfry, myślniki)`);
    }
    if (['index.html', '404.html'].includes(s.plik)) throw new Error(`${plikJson}: strony[${i}].plik nie może być ${s.plik}`);
    if (widziane.has(s.plik)) throw new Error(`${plikJson}: powtórzony plik ${s.plik}`);
    widziane.add(s.plik);
    if (s.film !== undefined && s.film !== null && !(typeof s.film === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s.film))) {
      throw new Error(`${plikJson}: strony[${i}].film musi być nazwą pliku bez rozszerzenia`);
    }
    if (s.skrypty !== undefined && !(Array.isArray(s.skrypty) && s.skrypty.every((x) => typeof x === 'string'))) {
      throw new Error(`${plikJson}: strony[${i}].skrypty musi być tablicą tekstów`);
    }
  });
  return d.strony.map((x) => ({ ...x, skrypty: x.skrypty || SKRYPTY_PODSTRONY }));
}

/** Zamierzone zmiany strony głównej w bieżącym PR (tools/etapy/strona-glowna.json, D-068):
    wyglad = jedno zdanie (zrzuty mogą się różnić od bazy) albo pusty tekst; sekcje = [{ selektor, opis }]
    (wysokości, które mogą się zmienić w pomiarze geometrii). Brak pliku = brak zmian. */
const STRONA_GLOWNA = 'tools/etapy/strona-glowna.json';

function wczytajStroneGlowna(repoRoot) {
  const p = path.join(repoRoot, STRONA_GLOWNA);
  if (!fs.existsSync(p)) return { wyglad: '', sekcje: [] };
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  const s = d && d.sekcje !== undefined ? d.sekcje : [];
  const ok = (x) => x && typeof x === 'object' && typeof x.selektor === 'string' && x.selektor.trim() && typeof x.opis === 'string' && x.opis.trim();
  if (!Array.isArray(s) || !s.every(ok)) throw new Error(`${p}: "sekcje" musi być tablicą obiektów { "selektor": "…", "opis": "…" } z niepustymi polami`);
  const wyglad = d && d.wyglad !== undefined ? d.wyglad : '';
  if (typeof wyglad !== 'string') throw new Error(`${p}: "wyglad" musi być tekstem`);
  return { wyglad: wyglad.trim(), sekcje: s };
}

/** Same selektory sekcji (dla pomiaru geometrii w teście dymnym). */
function wczytajGeometrie(repoRoot) {
  return wczytajStroneGlowna(repoRoot).sekcje.map((x) => x.selektor);
}

module.exports = { SKRYPTY_PODSTRONY, podstronyWZrodlach, wczytajPodstrony, wczytajGeometrie, wczytajStroneGlowna, STRONA_GLOWNA };
