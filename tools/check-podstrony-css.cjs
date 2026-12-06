#!/usr/bin/env node
/* Statyczna kontrola stylów podstron (plan, rozdział 2.3, punkt 1).
   node tools/check-podstrony-css.cjs [--css=<podstrony.css>] [--tokeny=<styles.css>]

   Domyślnie public/assets/css/podstrony.css i public/assets/css/wiedza.css (style bloga, karta T-20261204-009/010)
   względem public/assets/css/styles.css; --css=<plik> sprawdza tylko wskazany plik.
   Brak pliku stylów: kod 0 (dla tego pliku). Błąd: kod 1, każdy z linią, właściwością i wartością. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { sprawdzPodstronyCss } = require('./lib/css.cjs');
const { opcja } = require('./lib/argv.cjs');

function sprawdzPlik(cssPath, stylesPath, rel) {
  if (!fs.existsSync(cssPath)) {
    console.log(`check-podstrony-css: brak ${rel(cssPath)} — nie ma czego sprawdzać.`);
    return 0;
  }
  const bledy = sprawdzPodstronyCss(fs.readFileSync(cssPath, 'utf8'), fs.readFileSync(stylesPath, 'utf8'));
  if (!bledy.length) {
    console.log(`OK: ${rel(cssPath)} używa wyłącznie tokenów i wartości z ${rel(stylesPath)}.`);
    return 0;
  }
  console.error(`BŁĄD: ${rel(cssPath)}: ${bledy.length} niezgodności z ${rel(stylesPath)}:`);
  for (const b of bledy) console.error(`  ${rel(cssPath)}:${b.line}: ${b.prop}${b.value ? `: ${b.value}` : ''} — ${b.powod}`);
  return 1;
}

function main(argv = process.argv.slice(2)) {
  const root = path.join(__dirname, '..');
  const opt = (name, def) => { const a = opcja(argv, name); return a !== null ? path.resolve(a) : def; };
  const cssPaths = opt('css', null) ? [opt('css', null)]
    : [path.join(root, 'public/assets/css/podstrony.css'), path.join(root, 'public/assets/css/wiedza.css')];
  const stylesPath = opt('tokeny', path.join(root, 'public/assets/css/styles.css'));
  const rel = (p) => path.relative(process.cwd(), p) || p;

  if (!cssPaths.some((p) => fs.existsSync(p))) {
    for (const p of cssPaths) console.log(`check-podstrony-css: brak ${rel(p)} — nie ma czego sprawdzać.`);
    return 0;
  }
  if (!fs.existsSync(stylesPath)) {
    console.error(`check-podstrony-css: brak pliku wzorcowego ${rel(stylesPath)}`);
    return 1;
  }
  let kod = 0;
  for (const p of cssPaths) kod = Math.max(kod, sprawdzPlik(p, stylesPath, rel));
  return kod;
}

if (require.main === module) process.exit(main());

module.exports = { main };
