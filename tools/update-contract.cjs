#!/usr/bin/env node
/* Odtwarza w tools/dom-contract.json pole wyliczane z katalogu wynikowego:
   - contactForm.htmlSha256 — wspólna suma formularza kontaktowego (klucz witryny zastąpiony stałą).
   Pozostałe pola (baselineCommit, structuredData, generatedFiles, mediaBudget, contactForm.script) zostają bez zmian.
   Sum stron i plików publicznych już nie ma (plan T-20261205-008, krok 3): oczekiwane pliki walidator wylicza
   z repozytorium.

   Użycie:
     node tools/update-contract.cjs <katalog>

   Migawki strony głównej już nie ma (D-068): bazą porównań jest build gałęzi bazowej (tools/zbuduj-baze.cjs).
*/
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pageComparison, collectFiles, jestPlikiemBloga } = require('./validate-dist.cjs');

function main() {
  const args = process.argv.slice(2);
  const targetArg = args.find((a) => !a.startsWith('--'));
  const unknown = args.filter((a) => a.startsWith('--'));
  if (!targetArg || unknown.length) {
    console.error('Użycie: node tools/update-contract.cjs <katalog>');
    process.exitCode = 1;
    return;
  }
  const targetDir = path.resolve(targetArg);
  if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
    console.error(`Katalog nie istnieje: ${targetDir}`);
    process.exitCode = 1;
    return;
  }

  const contractPath = path.join(__dirname, 'dom-contract.json');
  const contract = JSON.parse(fs.readFileSync(contractPath, 'utf8'));

  const { errors, actualMap } = collectFiles(targetDir);
  if (errors.length) {
    console.error('Katalog ma błędy struktury (popraw je przed aktualizacją kontraktu):');
    for (const e of errors) console.error(`  - ${e}`);
    process.exitCode = 1;
    return;
  }

  const formHashes = new Map();
  for (const [rel, entry] of actualMap) {
    if (!rel.endsWith('.html') || jestPlikiemBloga(rel)) continue;
    const cmp = pageComparison(rel, fs.readFileSync(entry.full, 'utf8'));
    if (!cmp.hasForm) continue;
    if (cmp.formCount !== 1 || !cmp.sitekeyOk) {
      console.error(`${rel}: formularz musi być jeden i mieć klucz witryny`);
      process.exitCode = 1;
      return;
    }
    formHashes.set(rel, cmp.formHash);
  }

  const uniqueForms = new Set(formHashes.values());
  if (uniqueForms.size > 1) {
    console.error(`Formularze różnią się między stronami: ${[...formHashes].map(([r, h]) => `${r}=${h}`).join(', ')}`);
    process.exitCode = 1;
    return;
  }
  let zmiana = false;
  if (uniqueForms.size === 1) {
    const [formHash] = uniqueForms;
    if (!contract.contactForm) contract.contactForm = { htmlSha256: null, script: 'assets/js/kontakt.js' };
    zmiana = contract.contactForm.htmlSha256 !== formHash;
    contract.contactForm.htmlSha256 = formHash;
  } else {
    console.warn('Uwaga: w katalogu nie ma formularza (build bez klucza Turnstile?); contactForm.htmlSha256 bez zmian.');
  }

  fs.writeFileSync(contractPath, `${JSON.stringify(contract, null, 2)}\n`, 'utf8');
  console.log(`Zapisano ${path.relative(process.cwd(), contractPath) || contractPath}. Zmienione pola: ${zmiana ? 'contactForm.htmlSha256' : 'brak'}`);

}

main();
