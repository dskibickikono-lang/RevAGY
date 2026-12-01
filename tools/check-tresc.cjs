#!/usr/bin/env node
/* Kontrola treści stron.
   node tools/check-tresc.cjs --dist=<katalog>
     [--podstrony=tools/podstrony.json] [--nazwy=tools/nazwy-systemow.json]
     [--frazy=tools/zakazane-frazy.json] [--rejestr=tools/rejestr-twierdzen.json] [--tylko-podstrony]

   Dla każdej strony z tools/podstrony.json (tryb „podstrona”):
   - brak nazw własnych systemów (z odmianami) w tytule, opisie, danych do udostępnień, treści <main> i tekstach JSON-LD (D-033),
   - brak zakazanych fraz i niewypełnionych {{…}}, zaślepek i nieistniejących dat w JSON-LD,
   - każda liczba w <main> i w tekstach JSON-LD pokryta potwierdzoną frazą z rejestru twierdzeń,
   - nagłówki i miejsce na film w stanie „kadr” albo „film” (plan 3.8).
   Do tego stałe profile (T-047, S-09, T-06; tools/lib/tresc.cjs): index.html (tryb „glowna”), kontakt.html („kontakt”)
   i polityka-prywatnosci.html („dokument-prawny”). Brak któregoś z tych plików to błąd (fail-closed).
   --tylko-podstrony pomija stałe profile (testy na niepełnych katalogach).
   Pusta lista podstron bez stałych profili: kod 0. Błąd: kod 1. Zły sposób wywołania: kod 2. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { sprawdzStrone, sprawdzRejestr, sprawdzWyjatki, sprawdzOdmiany, wszystkieNazwy } = require('./lib/tresc.cjs');

// Strony spoza tools/podstrony.json (BaseLayout) i ich tryb kontroli.
const PROFILE_STALE = [
  { plik: 'index.html', tryb: 'glowna' },
  { plik: 'kontakt.html', tryb: 'kontakt' },
  { plik: 'polityka-prywatnosci.html', tryb: 'dokument-prawny' },
];
const { wczytajPodstrony } = require('./lib/dane.cjs');

function czytajJson(p, opis) {
  if (!fs.existsSync(p)) throw new Error(`brak pliku ${opis}: ${p}`);
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new Error(`${opis}: niepoprawny JSON (${e.message})`); }
}

function main(argv = process.argv.slice(2)) {
  const tools = __dirname;
  const opt = (name, def) => { const a = argv.find((x) => x.startsWith(`--${name}=`)); return a ? path.resolve(a.slice(name.length + 3)) : def; };
  const dist = opt('dist', null);
  if (!dist) {
    console.error('Użycie: node tools/check-tresc.cjs --dist=<katalog>');
    return 2;
  }
  let strony;
  let nazwy;
  let frazy;
  let rejestr;
  const bledyRejestru = [];
  const ostrzezenia = [];
  try {
    strony = wczytajPodstrony(opt('podstrony', path.join(tools, 'podstrony.json'))).map((s) => ({ ...s, tryb: 'podstrona' }));
    if (!argv.includes('--tylko-podstrony')) strony.push(...PROFILE_STALE);
    if (!strony.length) {
      console.log('check-tresc: lista podstron w tools/podstrony.json jest pusta — nie ma czego sprawdzać.');
      return 0;
    }
    const listaNazw = czytajJson(opt('nazwy', path.join(tools, 'nazwy-systemow.json')), 'lista nazw systemów');
    if (!Array.isArray(listaNazw.nazwy) || !listaNazw.nazwy.every((x) => typeof x === 'string' && x.trim())) throw new Error('nazwy-systemow.json: "nazwy" musi być tablicą niepustych tekstów');
    bledyRejestru.push(...sprawdzOdmiany(listaNazw.odmiany, listaNazw.nazwy));
    nazwy = wszystkieNazwy(listaNazw);
    frazy = czytajJson(opt('frazy', path.join(tools, 'zakazane-frazy.json')), 'lista zakazanych fraz').frazy;
    rejestr = czytajJson(opt('rejestr', path.join(tools, 'rejestr-twierdzen.json')), 'rejestr twierdzeń');
    bledyRejestru.push(...sprawdzWyjatki(listaNazw.wyjatki, nazwy));
    if (!Array.isArray(frazy) || !frazy.every((x) => typeof x === 'string' && x.trim())) throw new Error('zakazane-frazy.json: "frazy" musi być tablicą niepustych tekstów');
    const r = sprawdzRejestr(rejestr);
    bledyRejestru.push(...r.bledy);
    ostrzezenia.push(...r.ostrzezenia);
  } catch (e) {
    console.error(`BŁĄD: ${e.message}`);
    return 1;
  }

  const bledy = [...bledyRejestru];
  for (const s of strony) {
    const p = path.join(dist, s.plik);
    if (!fs.existsSync(p)) { bledy.push(`${s.plik}: brak pliku w ${dist}`); continue; }
    const wynik = sprawdzStrone({ plik: s.plik, html: fs.readFileSync(p, 'utf8'), strona: s, nazwy, frazy, rejestr });
    if (!wynik.length) console.log(`OK: ${s.plik} (${s.tryb})`);
    bledy.push(...wynik.map((b) => `${s.plik}: ${b}`));
  }
  for (const o of ostrzezenia) console.log(`OSTRZEŻENIE: ${o}`);
  if (bledy.length) {
    console.error(`BŁĄD: ${bledy.length} problem(ów) w treści stron:`);
    for (const b of bledy) console.error(`  - ${b}`);
    return 1;
  }
  console.log(`OK: ${strony.length} stron(y) zgodnych z regułami treści.`);
  return 0;
}

if (require.main === module) process.exit(main());

module.exports = { main };
