#!/usr/bin/env node
// Zdalny serwer MCP REVAGY, tylko do odczytu (#363): transport Streamable HTTP pod https://revagy.pl/mcp.
// Tryb bez sesji: tylko POST z jedną wiadomością JSON-RPC i odpowiedzią application/json (bez SSE).
// Obsługuje klientów z initialize (do 2025-11-25) i bez niego (od 2026-07-28: wersja w _meta, nagłówki Mcp-Method i Mcp-Name).
// GET i DELETE → 405 (serwer nie wysyła wiadomości z własnej inicjatywy i nie trzyma sesji).
// Obsługa metod jest w rdzen.mjs (ta sama co w serwerze stdio), więc oba mówią dokładnie to samo.
// Serwer niczego nie wysyła na zewnątrz, nie zapisuje plików i słucha tylko na adresie lokalnym (przed nim nginx).
//
// Użycie: node tools/mcp-revagy/http.mjs --dist=/var/www/revagy.pl/current [--port=8096] [--host=127.0.0.1]

import http from 'node:http';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ustawDist, sprawdzDist, nowyStan, obsluzWiadomosc, odpowiedzBledu, wersjaZMeta, maMozliwosci, bladWersji, BLAD } from './rdzen.mjs';
import { OBSLUGIWANE_WERSJE, WERSJE_BEZ_INITIALIZE } from './definicje.mjs';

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

// Nazwy spoza ASCII klient zapisuje w nagłówku jako =?base64?…?= (MCP 2026-07-28, Value Encoding).
function odkodujNaglowek(wartosc) {
  const m = /^=\?base64\?([A-Za-z0-9+/]*={0,2})\?=$/.exec(wartosc);
  return m ? Buffer.from(m[1], 'base64').toString('utf8') : wartosc;
}

/** Od 2026-07-28 nagłówki powtarzają wersję, metodę i nazwę z treści; różnica albo brak = opis błędu. */
function niezgodnyNaglowek(msg, naglowki) {
  const pola = [['MCP-Protocol-Version', wersjaZMeta(msg)], ['Mcp-Method', msg.method]];
  const params = msg.params || {};
  if (msg.method === 'tools/call') pola.push(['Mcp-Name', params.name]);
  if (msg.method === 'resources/read') pola.push(['Mcp-Name', params.uri]);
  for (const [nazwa, wTresci] of pola) {
    const surowy = naglowki[nazwa.toLowerCase()];
    if (surowy === undefined) return `brak nagłówka ${nazwa}`;
    if ((nazwa === 'Mcp-Name' ? odkodujNaglowek(surowy) : surowy) !== wTresci) return `nagłówek ${nazwa} nie zgadza się z treścią żądania`;
  }
  return null;
}

/** Odpowiedź na treść POST: [status HTTP, wiadomość JSON-RPC albo undefined]. */
function odpowiedzNaTresc(tekst, naglowki) {
  let msg;
  try {
    msg = JSON.parse(tekst);
  } catch {
    return [200, odpowiedzBledu(null, BLAD.parse, 'Błąd parsowania JSON.')];
  }
  const naglowekWersji = naglowki['mcp-protocol-version'];
  const id = msg && (typeof msg.id === 'string' || typeof msg.id === 'number') ? msg.id : null;
  if (naglowekWersji !== undefined && !OBSLUGIWANE_WERSJE.includes(naglowekWersji)) return [400, bladWersji(id, naglowekWersji)];

  // Klient bez initialize: rozpoznany po wersji w _meta albo w nagłówku. Powiadomienia nie mają tych wymagań.
  const zMeta = wersjaZMeta(msg);
  const nowy = id !== null && typeof msg.method === 'string' && (WERSJE_BEZ_INITIALIZE.includes(zMeta) || WERSJE_BEZ_INITIALIZE.includes(naglowekWersji));
  if (zMeta !== undefined && !OBSLUGIWANE_WERSJE.includes(zMeta)) return [400, bladWersji(id, zMeta)];
  if (nowy) {
    const powod = niezgodnyNaglowek(msg, naglowki);
    if (powod) return [400, odpowiedzBledu(id, BLAD.naglowki, `Niezgodne nagłówki: ${powod}.`)];
  }

  // Bez sesji: każde żądanie ma własny stan; wersja z nagłówka (initialize ustawia ją sam z parametrów).
  const wynik = obsluzWiadomosc(msg, nowyStan(naglowekWersji || WERSJA_BEZ_NAGLOWKA));
  if (wynik === null) return [202, undefined]; // powiadomienie albo odpowiedź klienta: bez treści
  if (nowy && !maMozliwosci(msg)) return [400, wynik];
  if (nowy && wynik.error && wynik.error.code === BLAD.metoda) return [404, wynik];
  return [200, wynik];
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
    let status; let wynik;
    try {
      [status, wynik] = odpowiedzNaTresc(Buffer.concat(kawalki).toString('utf8'), req.headers);
    } catch (e) {
      process.stderr.write(`[mcp-revagy-http] błąd wewnętrzny: ${e && e.stack ? e.stack : e}\n`);
      [status, wynik] = [500, odpowiedzBledu(null, BLAD.wewnetrzny, 'Błąd wewnętrzny serwera.')];
    }
    return odpowiedz(res, status, wynik);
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
