#!/usr/bin/env node
/* Świeżość tłumaczeń (REVAGY International, D-103, karta T-20261221-200).
   Każda wersja w src/i18n/strony.mjs zapisuje w polu `zrodla` skrót SHA-256 polskich plików źródłowych z chwili
   tłumaczenia. Zmiana któregoś z nich = tłumaczenie „do ponownego sprawdzenia”: kontrola wypisuje OSTRZEŻENIE
   z listą plików (nie zatrzymuje pracy nad polską stroną). Błąd tylko przy rejestrze, którego nie da się sprawdzić:
   brak pliku źródłowego albo zatwierdzona wersja bez żadnego skrótu.
   Po ponownym sprawdzeniu tłumaczenia: `node tools/check-tlumaczenia.cjs --zapisz <rynek> <plik pl>` wpisuje
   bieżące skróty źródeł tej wersji.

   Użycie: node tools/check-tlumaczenia.cjs [--zapisz <kod rynku> <plik pl>] */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const REJESTR = 'src/i18n/strony.mjs';
const ZNACZNIK = 'export default ';

// Rejestr to moduł z nagłówkiem komentarza i danymi JSON po `export default` (czytany bez wykonywania kodu).
function czytajRejestr(root = ROOT) {
  const tekst = fs.readFileSync(path.join(root, REJESTR), 'utf8');
  const i = tekst.indexOf(ZNACZNIK);
  if (i < 0) throw new Error(`${REJESTR}: brak „${ZNACZNIK}”`);
  return { naglowek: tekst.slice(0, i), dane: JSON.parse(tekst.slice(i + ZNACZNIK.length).trim().replace(/;$/, '')) };
}

/** SHA-256 pliku z ujednoliconymi końcami linii (ten sam wynik na Windows i Linuksie). */
function skrot(plik, root = ROOT) {
  const tekst = fs.readFileSync(path.join(root, plik), 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(tekst).digest('hex');
}

/** @returns {{ bledy: string[], ostrzezenia: string[] }} */
function sprawdzTlumaczenia(dane, root = ROOT) {
  const bledy = [];
  const ostrzezenia = [];
  for (const s of dane.strony || []) {
    for (const [kod, w] of Object.entries(s.wersje || {})) {
      const zrodla = Object.entries(w.zrodla || {});
      const gdzie = `${s.pl} → ${kod}`;
      if (w.status === 'zatwierdzone' && !zrodla.length) bledy.push(`${gdzie}: zatwierdzona wersja bez skrótów źródeł PL (pole zrodla)`);
      const zmienione = [];
      for (const [plik, oczek] of zrodla) {
        if (!fs.existsSync(path.join(root, plik))) { bledy.push(`${gdzie}: brak pliku źródłowego ${plik}`); continue; }
        if (skrot(plik, root) !== oczek) zmienione.push(plik);
      }
      if (zmienione.length) ostrzezenia.push(`${gdzie} (${w.status}): polskie źródło zmienione, tłumaczenie do ponownego sprawdzenia: ${zmienione.join(', ')}`);
    }
  }
  return { bledy, ostrzezenia };
}

function zapisz(dane, kod, plikPl, root = ROOT) {
  const s = (dane.strony || []).find((x) => x.pl === plikPl);
  const w = s && s.wersje && s.wersje[kod];
  if (!w) throw new Error(`${REJESTR}: brak wersji ${kod} strony ${plikPl}`);
  const zrodla = Object.keys(w.zrodla || {});
  if (!zrodla.length) throw new Error(`${REJESTR}: ${plikPl} → ${kod}: wpisz najpierw listę plików źródłowych w polu zrodla`);
  w.zrodla = Object.fromEntries(zrodla.map((p) => [p, skrot(p, root)]));
  return dane;
}

function main(args = process.argv.slice(2), root = ROOT) {
  const { naglowek, dane } = czytajRejestr(root);
  if (args[0] === '--zapisz') {
    fs.writeFileSync(path.join(root, REJESTR), `${naglowek}${ZNACZNIK}${JSON.stringify(zapisz(dane, args[1], args[2], root), null, 2)};\n`);
    console.log(`Zapisano skróty źródeł: ${args[2]} → ${args[1]}`);
    return 0;
  }
  const { bledy, ostrzezenia } = sprawdzTlumaczenia(dane, root);
  for (const o of ostrzezenia) console.log(`OSTRZEŻENIE: ${o}`);
  if (bledy.length) {
    console.error(`TŁUMACZENIA BŁĄD (${bledy.length}):`);
    for (const b of bledy) console.error(`  - ${b}`);
    return 1;
  }
  const wersji = (dane.strony || []).reduce((n, s) => n + Object.keys(s.wersje || {}).length, 0);
  console.log(`TŁUMACZENIA OK: ${wersji} wersji, ${ostrzezenia.length} do ponownego sprawdzenia`);
  return 0;
}

if (require.main === module) process.exitCode = main();
module.exports = { skrot, czytajRejestr, sprawdzTlumaczenia, zapisz, main };
