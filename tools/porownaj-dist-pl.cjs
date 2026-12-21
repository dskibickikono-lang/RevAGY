#!/usr/bin/env node
/* Brak regresji polskiej strony przy pracach nad wersjami językowymi (D-103, karta T-20261221-200).
   Porównuje bajt w bajt dwa katalogi wynikowe (np. baza z `node tools/zbuduj-baze.cjs origin/main` i bieżący dist/)
   z pominięciem katalogów obcych rynków (src/config/rynki.mjs): HTML, JSON-LD, sitemap.xml, llms*.txt, lustra .md,
   api-static, .well-known, openapi.json. Zgłasza pliki zmienione, dodane i usunięte.
   Opcja --dozwolone=<plik1,plik2> pomija pliki, których zmiana jest zamierzona (np. strony z nowym hreflang).

   Użycie: node tools/porownaj-dist-pl.cjs --baza=/tmp/baza-dist --dist=dist [--dozwolone=a.html,b.html] */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function pliki(dir, wzgl = '') {
  const out = [];
  for (const n of fs.readdirSync(path.join(dir, wzgl)).sort()) {
    const rel = wzgl ? `${wzgl}/${n}` : n;
    if (fs.statSync(path.join(dir, rel)).isDirectory()) out.push(...pliki(dir, rel));
    else out.push(rel);
  }
  return out;
}

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

/** @returns {{ zmienione: string[], dodane: string[], usuniete: string[], porownane: number }} */
function porownaj(baza, dist, { dozwolone = [], prefiksyObce } = {}) {
  const obce = prefiksyObce || require('../src/config/rynki.mjs').RYNKI_OBCE.map((r) => r.prefiks);
  const polski = (rel) => !obce.includes(rel.split('/')[0]) && !dozwolone.includes(rel);
  const a = new Set(pliki(baza).filter(polski));
  const b = new Set(pliki(dist).filter(polski));
  const zmienione = [...a].filter((f) => b.has(f) && sha(path.join(baza, f)) !== sha(path.join(dist, f)));
  return { zmienione, dodane: [...b].filter((f) => !a.has(f)), usuniete: [...a].filter((f) => !b.has(f)), porownane: a.size };
}

function main(args = process.argv.slice(2)) {
  const opt = (n) => (args.find((x) => x.startsWith(`--${n}=`)) || '').slice(n.length + 3);
  const baza = opt('baza');
  const dist = opt('dist') || 'dist';
  if (!baza) { console.error('Użycie: node tools/porownaj-dist-pl.cjs --baza=<katalog> --dist=<katalog> [--dozwolone=a,b]'); return 1; }
  const w = porownaj(path.resolve(baza), path.resolve(dist), { dozwolone: opt('dozwolone').split(',').filter(Boolean) });
  const roznice = [...w.zmienione.map((f) => `zmieniony ${f}`), ...w.dodane.map((f) => `dodany ${f}`), ...w.usuniete.map((f) => `usunięty ${f}`)];
  if (roznice.length) {
    console.error(`DIST PL RÓŻNI SIĘ OD BAZY (${roznice.length}):`);
    for (const r of roznice) console.error(`  - ${r}`);
    return 1;
  }
  console.log(`DIST PL BEZ ZMIAN: ${w.porownane} plików identycznych z bazą`);
  return 0;
}

if (require.main === module) process.exitCode = main();
module.exports = { porownaj, main };
