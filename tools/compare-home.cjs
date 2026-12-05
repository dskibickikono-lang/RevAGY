#!/usr/bin/env node
/* Ochrona strony głównej.
   node tools/compare-home.cjs --dist=<katalog> [--raport=<plik.md>]

   1. <dist>/index.html musi być bajtowo identyczny z migawką tools/baseline/index.html
      (brak migawki: komunikat i kod 0). Do czasu porównania zrzutów (plan T-20261205-008, krok 4).
   2. Migawka jest porównywana z bazą (tools/lib/baza.cjs) na poziomie znaczników, atrybutów i tekstów.
      Różnice trafiają na wyjście, a przy --raport albo GITHUB_STEP_SUMMARY do tabeli w Markdownie.
      Ten krok tylko raportuje i nie zmienia kodu wyjścia (D-068): wygląd pilnuje pomiar geometrii w teście dymnym.
      Baza: migawka z gałęzi docelowej PR albo z poprzedniego HEAD main (#98). Bazy, której nie da się wczytać,
      nie ma w raporcie (ostrzeżenie).
   Porównanie pomija parametr ?v=<skrót> w adresach (#99).
   Kody: 0 zgodnie z migawką, 1 build różny od migawki, 2 zły sposób wywołania. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { wczytajBaze, MIGAWKA } = require('./lib/baza.cjs');
const { porownaj, opisz, raportMarkdown } = require('./lib/porownanie.cjs');

function pierwszaRoznica(a, b) {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a[i] === b[i]) i++;
  let line = 1;
  for (let k = 0; k < i; k++) if (a[k] === 10) line++;
  return { offset: i, line };
}

function main(argv = process.argv.slice(2), env = process.env, repoRoot = path.join(__dirname, '..')) {
  const opt = (name) => { const a = argv.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };
  const distArg = opt('dist');
  const raportArg = opt('raport');
  if (!distArg) {
    console.error('Użycie: node tools/compare-home.cjs --dist=<katalog> [--raport=<plik.md>]');
    return 2;
  }
  const migawkaPath = path.join(repoRoot, MIGAWKA);
  if (!fs.existsSync(migawkaPath)) {
    console.log(`compare-home: brak migawki ${MIGAWKA} — kontrola jeszcze nie jest włączona, pomijam.`);
    return 0;
  }
  const distIndex = path.resolve(distArg, 'index.html');
  if (!fs.existsSync(distIndex)) {
    console.error(`compare-home: brak ${distIndex}`);
    return 1;
  }
  const migawka = fs.readFileSync(migawkaPath);
  const zbudowany = fs.readFileSync(distIndex);
  let kod = 0;
  if (!migawka.equals(zbudowany)) {
    const r = pierwszaRoznica(zbudowany, migawka);
    console.error(`BŁĄD: ${path.relative(process.cwd(), distIndex) || distIndex} różni się od migawki ${MIGAWKA} `
      + `(rozmiary ${zbudowany.length} i ${migawka.length} B, pierwsza różnica w bajcie ${r.offset}, linia ${r.line}). `
      + 'Każda zmiana strony głównej wymaga aktualizacji migawki w tym samym PR.');
    kod = 1;
  } else {
    console.log(`OK: index.html jest bajtowo identyczny z migawką ${MIGAWKA}.`);
  }

  let baza;
  try {
    baza = wczytajBaze({ repoRoot, env, log: (m) => console.log(`compare-home: ${m}`) });
  } catch (e) {
    console.log(`OSTRZEŻENIE: compare-home: wskazana baza jest niedostępna, raport zmian pominięty: ${e.message}`);
    return kod;
  }
  if (!baza) {
    console.log('compare-home: brak bazy do porównania (REVAGY_BAZA_PLIK, REVAGY_BAZA_REF / GITHUB_BASE_REF) — sprawdzona tylko migawka. Lokalnie: REVAGY_BAZA_REF=origin/main.');
    return kod;
  }
  const migawkaHtml = migawka.toString('utf8');
  const zmiany = baza.html === migawkaHtml ? [] : porownaj(baza.html, migawkaHtml);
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
