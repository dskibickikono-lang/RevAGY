#!/usr/bin/env node
// Lokalny serwer MCP REVAGY, tylko do odczytu (T-048).
// Transport stdio: JSON-RPC 2.0, jedna wiadomość w jednym wierszu. Wersje MCP: OBSLUGIWANE_WERSJE w definicje.mjs.
// Obsługa metod jest w rdzen.mjs (wspólna z serwerem HTTP http.mjs).
// Serwer niczego nie wysyła, nie łączy się z siecią i nie zapisuje plików.
// Użycie: node tools/mcp-revagy/server.mjs --dist=dist

import { ustawDist, sprawdzDist, nowyStan, obsluzTekst, odpowiedzBledu, BLAD } from './rdzen.mjs';

const argDist = process.argv.slice(2).find((a) => a.startsWith('--dist='));
if (argDist) ustawDist(argDist.slice('--dist='.length));

const brak = sprawdzDist();
if (brak) process.stderr.write(`[mcp-revagy] Uwaga: brak ${brak}. Zbuduj stronę (npm run build) albo podaj --dist=<katalog>.\n`);

const stan = nowyStan();

function wiersz(tekst) {
  if (!tekst.trim()) return;
  let odp;
  try {
    odp = obsluzTekst(tekst, stan);
  } catch (e) {
    process.stderr.write(`[mcp-revagy] błąd wewnętrzny: ${e && e.stack ? e.stack : e}\n`);
    odp = odpowiedzBledu(null, BLAD.wewnetrzny, 'Błąd wewnętrzny serwera.');
  }
  if (odp) process.stdout.write(`${JSON.stringify(odp)}\n`);
}

let bufor = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (kawalek) => {
  bufor += kawalek;
  let i;
  while ((i = bufor.indexOf('\n')) >= 0) {
    const linia = bufor.slice(0, i).replace(/\r$/, '');
    bufor = bufor.slice(i + 1);
    wiersz(linia);
  }
});
process.stdin.on('end', () => {
  if (bufor.trim()) wiersz(bufor.replace(/\r$/, ''));
  process.exitCode = 0;
});
