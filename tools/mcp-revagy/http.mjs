#!/usr/bin/env node
// Zdalny serwer MCP REVAGY, tylko do odczytu (#363): transport Streamable HTTP pod https://revagy.pl/mcp.
// Tryb bez sesji: tylko POST z jedną wiadomością JSON-RPC i odpowiedzią application/json (bez SSE).
// GET i DELETE → 405 (serwer nie wysyła wiadomości z własnej inicjatywy i nie trzyma sesji).
// Obsługa metod jest w rdzen.mjs (ta sama co w serwerze stdio), więc oba mówią dokładnie to samo.
// Serwer niczego nie wysyła na zewnątrz, nie zapisuje plików i słucha tylko na adresie lokalnym (przed nim nginx).
//
// Użycie: node tools/mcp-revagy/http.mjs --dist=/var/www/revagy.pl/current [--port=8096] [--host=127.0.0.1]

import http from 'node:http';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ustawDist, sprawdzDist, nowyStan, obsluzTekst, odpowiedzBledu, BLAD } from './rdzen.mjs';
import { OBSLUGIWANE_WERSJE } from './definicje.mjs';

export const SCIEZKA = '/mcp';
export const LIMIT_TRESCI = 64 * 1024;
// Nagłówek Origin wysyłają przeglądarki; inne klienty go nie mają. Obcy Origin = 403 (ochrona przed DNS rebinding).
export const DOZWOLONE_ORIGIN = ['https://revagy.pl', 'https://www.revagy.pl'];
// Bez nagłówka MCP-Protocol-Version klient mówi wersją 2025-03-26 (wymóg specyfikacji Streamable HTTP).
const WERSJA_BEZ_NAGLOWKA = '2025-03-26';

const NAGLOWKI_JSON = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };

function odpowiedz(res, status, cialo, dodatkowe = {}) {
  const tekst = cialo === undefined ? '' : JSON.stringify(cialo);
  res.writeHead(status, { ...(cialo === undefined ? { 'Cache-Control': 'no-store' } : NAGLOWKI_JSON), ...dodatkowe });
  res.end(tekst);
}

/** Obsługa jednego żądania HTTP (eksport dla testów). */
export function obsluzZadanie(req, res) {
  const sciezka = (req.url || '').split('?')[0];
  if (sciezka !== SCIEZKA) return odpowiedz(res, 404, { error: 'Nie ma takiego adresu. Serwer MCP REVAGY: POST /mcp.' });

  const origin = req.headers.origin;
  if (origin !== undefined && !DOZWOLONE_ORIGIN.includes(origin)) return odpowiedz(res, 403, odpowiedzBledu(null, BLAD.zadanie, 'Niedozwolony nagłówek Origin.'));

  if (req.method !== 'POST') return odpowiedz(res, 405, odpowiedzBledu(null, BLAD.zadanie, 'Serwer przyjmuje tylko POST (Streamable HTTP bez sesji i bez strumienia SSE).'), { Allow: 'POST' });

  const typ = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (typ !== 'application/json') return odpowiedz(res, 415, odpowiedzBledu(null, BLAD.zadanie, 'Treść musi mieć typ application/json.'));

  const naglowekWersji = req.headers['mcp-protocol-version'];
  if (naglowekWersji !== undefined && !OBSLUGIWANE_WERSJE.includes(naglowekWersji)) {
    return odpowiedz(res, 400, odpowiedzBledu(null, BLAD.zadanie, `Nieobsługiwana wersja protokołu „${naglowekWersji}”. Obsługiwane: ${OBSLUGIWANE_WERSJE.join(', ')}.`));
  }

  const kawalki = [];
  let rozmiar = 0;
  let przerwane = false;
  req.on('data', (k) => {
    if (przerwane) return;
    rozmiar += k.length;
    if (rozmiar > LIMIT_TRESCI) {
      przerwane = true;
      odpowiedz(res, 413, odpowiedzBledu(null, BLAD.zadanie, `Treść ponad ${LIMIT_TRESCI} bajtów.`), { Connection: 'close' });
      req.destroy();
      return;
    }
    kawalki.push(k);
  });
  req.on('end', () => {
    if (przerwane) return;
    // Bez sesji: każde żądanie ma własny stan; wersja z nagłówka (initialize ustawia ją sam z parametrów).
    const stan = nowyStan(naglowekWersji || WERSJA_BEZ_NAGLOWKA);
    const wynik = obsluzTekst(Buffer.concat(kawalki).toString('utf8'), stan);
    // Powiadomienie albo odpowiedź klienta: 202 bez treści.
    if (wynik === null) return odpowiedz(res, 202);
    return odpowiedz(res, 200, wynik);
  });
  req.on('error', () => { przerwane = true; });
}

export function utworzSerwer() {
  const serwer = http.createServer(obsluzZadanie);
  serwer.requestTimeout = 5000;
  serwer.headersTimeout = 5000;
  serwer.keepAliveTimeout = 5000;
  serwer.maxHeadersCount = 50;
  return serwer;
}

const argumenty = process.argv.slice(2);
const arg = (nazwa) => {
  const a = argumenty.find((x) => x.startsWith(`--${nazwa}=`));
  return a ? a.slice(nazwa.length + 3) : undefined;
};

const uruchomionyWprost = process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;
if (uruchomionyWprost) {
  if (arg('dist')) ustawDist(arg('dist'));
  const brak = sprawdzDist();
  if (brak) process.stderr.write(`[mcp-revagy-http] Uwaga: brak ${brak}. Podaj --dist=<katalog zbudowanej strony>.\n`);
  const port = Number(arg('port') || 8096);
  const host = arg('host') || '127.0.0.1';
  const serwer = utworzSerwer();
  serwer.listen(port, host, () => {
    const a = serwer.address();
    process.stderr.write(`[mcp-revagy-http] nasłuch ${a.address}:${a.port}${SCIEZKA}\n`);
  });
  const zamknij = () => serwer.close(() => process.exit(0));
  process.on('SIGTERM', zamknij);
  process.on('SIGINT', zamknij);
}
