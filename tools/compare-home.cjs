#!/usr/bin/env node
/* Raport zmian strony głównej (D-068).
   node tools/compare-home.cjs --dist=<katalog> [--raport=<plik.md>]

   Porównuje <dist>/index.html z index.html bazy (build gałęzi bazowej, tools/lib/baza.cjs: REVAGY_BAZA_DIST
   albo REVAGY_BAZA_PLIK) na poziomie znaczników, atrybutów i tekstów. Różnice trafiają na wyjście, a przy --raport
   albo GITHUB_STEP_SUMMARY do tabeli w Markdownie. Narzędzie tylko raportuje: wygląd pilnują zrzuty
   (tools/zrzuty-glownej.cjs) i pomiar geometrii w teście dymnym. Nie ma migawki ani listy zmian do utrzymywania.
   Porównanie pomija parametr ?v=<skrót> w adresach (#99).
   Kody: 0 (także przy różnicach i przy braku bazy), 1 brak <dist>/index.html, 2 zły sposób wywołania. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { wczytajBaze } = require('./lib/baza.cjs');
const { porownaj, opisz, raportMarkdown } = require('./lib/porownanie.cjs');

function main(argv = process.argv.slice(2), env = process.env, repoRoot = path.join(__dirname, '..')) {
  const opt = (name) => { const a = argv.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };
  const distArg = opt('dist');
  const raportArg = opt('raport');
  if (!distArg) {
    console.error('Użycie: node tools/compare-home.cjs --dist=<katalog> [--raport=<plik.md>]');
    return 2;
  }
  const distIndex = path.resolve(distArg, 'index.html');
  if (!fs.existsSync(distIndex)) {
    console.error(`compare-home: brak ${distIndex}`);
    return 1;
  }
  const kod = 0;
  const teraz = fs.readFileSync(distIndex, 'utf8');

  let baza;
  try {
    baza = wczytajBaze({ repoRoot, env, log: (m) => console.log(`compare-home: ${m}`) });
  } catch (e) {
    console.log(`OSTRZEŻENIE: compare-home: wskazana baza jest niedostępna, raport zmian pominięty: ${e.message}`);
    return kod;
  }
  if (!baza) {
    console.log('compare-home: brak bazy do porównania (REVAGY_BAZA_DIST albo REVAGY_BAZA_PLIK) — raport pominięty. Lokalnie: node tools/zbuduj-baze.cjs origin/main --wyjscie=/tmp/baza-dist.');
    return kod;
  }
  const zmiany = baza.html === teraz ? [] : porownaj(baza.html, teraz);
  console.log(`\nZmiany strony głównej względem bazy (${baza.zrodlo}): ${zmiany.length} (raport, nie blokuje — D-068)`);
  for (const z of zmiany) console.log(`  ${opisz(z)}`);
  zapiszRaport(raportMarkdown({ zmiany, zrodlo: baza.zrodlo }), raportArg, env);
  return kod;
}

function zapiszRaport(tresc, raportArg, env) {
  if (raportArg) fs.writeFileSync(raportArg, tresc + '\n');
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, tresc + '\n');
}

if (require.main === module) process.exitCode = main();

module.exports = { main };
