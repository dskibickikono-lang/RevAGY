#!/usr/bin/env node
// Lokalny serwer MCP REVAGY, tylko do odczytu (T-048).
// Transport stdio: JSON-RPC 2.0, jedna wiadomość w jednym wierszu (specyfikacja MCP 2025-06-18).
// Źródło danych: katalog zbudowanej strony (--dist=<katalog>, domyślnie <repo>/dist):
//   api-static/facts.json, api-static/offerings.json, api-static/case-studies.json, .well-known/mcp.json
//   i lustra Markdown stron (*.html.md), a adres strony rezerwacji terminu z kontakt.html (D-082).
//   Serwer mówi więc dokładnie to samo co strona z tej samej wersji.
// Serwer niczego nie wysyła, nie łączy się z siecią i nie zapisuje plików.
// Użycie: node tools/mcp-revagy/server.mjs --dist=dist

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WERSJA_PROTOKOLU, obliczRoi, definicjeNarzedzi, sprawdzArgumenty, zbudujBrief } from './definicje.mjs';

const TUTAJ = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(TUTAJ, '..', '..');

const argDist = process.argv.slice(2).find((a) => a.startsWith('--dist='));
const DIST = path.resolve(argDist ? argDist.slice('--dist='.length) : path.join(REPO, 'dist'));

const WERSJA_SERWERA = '1.0.0';
const BLAD = { parse: -32700, zadanie: -32600, metoda: -32601, parametry: -32602, wewnetrzny: -32603, brakZasobu: -32002 };

const ZASOBY_API = [
  { uri: 'revagy://api/facts.json', plik: 'api-static/facts.json', name: 'facts.json', title: 'Fakty o REVAGY', description: 'Dane firmy, warunki oferty, zasady pracy i kalkulator zwrotu.' },
  { uri: 'revagy://api/offerings.json', plik: 'api-static/offerings.json', name: 'offerings.json', title: 'Oferta REVAGY', description: 'Usługi z podstron, pakiety, ścieżka współpracy i tor produkcja i logistyka.' },
  { uri: 'revagy://api/case-studies.json', plik: 'api-static/case-studies.json', name: 'case-studies.json', title: 'Opisy wdrożeń', description: 'Opisy wdrożeń ze skalą, metodą pomiaru i ujawnieniem powiązań.' },
];

class BladRpc extends Error {
  constructor(kod, wiadomosc, dane) {
    super(wiadomosc);
    this.kod = kod;
    this.dane = dane;
  }
}

// Brak pliku w dist to błąd wykonania narzędzia (isError), nie błąd protokołu.
class BladDanych extends Error {}

function czytajPlik(rel) {
  const pelna = path.join(DIST, rel);
  // Ścieżki pochodzą wyłącznie ze stałych i z listy luster; mimo to pilnujemy, żeby nie wyjść poza dist.
  const wzgledna = path.relative(DIST, pelna);
  if (wzgledna.startsWith('..') || path.isAbsolute(wzgledna)) throw new BladDanych(`Ścieżka ${rel} wychodzi poza katalog dist.`);
  try {
    return fs.readFileSync(pelna, 'utf8');
  } catch {
    throw new BladDanych(`Brak pliku ${rel} w katalogu ${DIST}. Zbuduj stronę (npm run build) albo wskaż katalog opcją --dist=<katalog>.`);
  }
}

function czytajJson(rel) {
  const tekst = czytajPlik(rel);
  try {
    return { tekst, dane: JSON.parse(tekst) };
  } catch (e) {
    throw new BladDanych(`Plik ${rel} nie jest poprawnym JSON (${e.message}).`);
  }
}

// Zdanie kontaktu w briefie (D-080, D-082): termin z tej samej strony rezerwacji co odnośnik „Wybierz termin”
// na /kontakt.html. Adresu nie wpisujemy tutaj, tylko czytamy go ze zbudowanej strony; bez odnośnika zostaje strona kontaktu.
const STRONA_KONTAKTU = 'https://revagy.pl/kontakt.html';
function zdanieKontaktu() {
  let adres;
  try {
    const html = czytajPlik('kontakt.html');
    const a = html.match(/<a\b[^>]*data-track="Kontakt: Wybierz termin"[^>]*>/);
    const href = a && a[0].match(/\bhref="(https:\/\/[^"]+)"/);
    adres = href ? href[1].replace(/&amp;/g, '&') : null;
  } catch {
    adres = null;
  }
  return adres
    ? `Termin bezpłatnej konsultacji możesz też wybrać od razu w kalendarzu: ${adres}`
    : `Termin bezpłatnej konsultacji możesz też wybrać na stronie kontaktu: ${STRONA_KONTAKTU}`;
}

// Lista luster z manifestu zbudowanej strony; brak manifestu = brak stron do czytania.
function lustra() {
  try {
    const { dane } = czytajJson('.well-known/mcp.json');
    return Array.isArray(dane.pageMirrors) ? dane.pageMirrors : [];
  } catch {
    return [];
  }
}

function nazwySystemow() {
  const p = path.join(REPO, 'tools', 'nazwy-systemow.json');
  return JSON.parse(fs.readFileSync(p, 'utf8')).nazwy;
}

function narzedzia() {
  const { dane } = czytajJson('api-static/facts.json');
  return definicjeNarzedzi(dane.kalkulatorRoi.parametry, lustra().map((l) => l.page));
}

const wynikJson = (tekst, dane) => ({ content: [{ type: 'text', text: tekst }], structuredContent: dane });
const bladNarzedzia = (tekst) => ({ content: [{ type: 'text', text: tekst }], isError: true });

function wywolajNarzedzie(nazwa, args) {
  switch (nazwa) {
    case 'get_company_facts': { const { tekst, dane } = czytajJson('api-static/facts.json'); return wynikJson(tekst, dane); }
    case 'list_offerings': { const { tekst, dane } = czytajJson('api-static/offerings.json'); return wynikJson(tekst, dane); }
    case 'get_verified_case_studies': { const { tekst, dane } = czytajJson('api-static/case-studies.json'); return wynikJson(tekst, dane); }
    case 'calculate_roi_estimate': {
      const k = czytajJson('api-static/facts.json').dane.kalkulatorRoi;
      const wejscie = Object.fromEntries(Object.entries(k.parametry).map(([p, def]) => [p, args[p] !== undefined ? args[p] : def.domyslnie]));
      const wynik = obliczRoi(wejscie, k.stale);
      const dane = { wejscie, wynik, wzor: k.wzor, nota: k.nota, zrodlo: k.zrodlo };
      const tekst = [
        `Szacunek dla: ${wejscie.osoby} os. × ${wejscie.godziny} h tygodniowo, stawka ${wejscie.stawka} zł/h, automatyzacja ${Math.round(wejscie.udzial * 100)}% pracy.`,
        `Dziś: ${wynik.godzinyDzis} h miesięcznie; odzyskane: ${wynik.godzinyOdzyskane} h miesięcznie; po wdrożeniu: ${wynik.godzinyPoWdrozeniu} h.`,
        // Kwota jak na stronie: spacja co trzy cyfry („97 000 zł”), zwykła spacja dla przewidywalnego wyniku.
        `Wartość odzyskanego czasu w roku: ${String(wynik.wartoscRoczna).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} zł; to tyle, co ${String(wynik.etaty).replace('.', ',')} etatu.`,
        k.nota,
        `Wzór i kalkulator: ${k.zrodlo}`,
      ].join('\n');
      return wynikJson(tekst, dane);
    }
    case 'read_page_markdown': {
      const l = lustra().find((x) => x.page === args.strona);
      if (!l) throw new BladRpc(BLAD.parametry, `Nieznana strona „${args.strona}”. Dozwolone: ${lustra().map((x) => x.page).join(', ')}.`);
      return { content: [{ type: 'text', text: czytajPlik(l.file) }] };
    }
    case 'prepare_consultation_brief': {
      const fakty = czytajJson('api-static/facts.json').dane;
      const brief = zbudujBrief(args, {
        email: fakty.firma.kontakt.email,
        nazwy: nazwySystemow(),
        zdanieKontaktu: zdanieKontaktu(),
      });
      const tekst = [
        `Do: ${brief.do}`,
        `Temat: ${brief.temat}`,
        '',
        brief.tresc,
        ...(brief.ostrzezenia.length ? ['Ostrzeżenia:', ...brief.ostrzezenia.map((o) => `- ${o}`), ''] : []),
        brief.uwaga,
      ].join('\n');
      return wynikJson(tekst, brief);
    }
    default:
      throw new BladRpc(BLAD.parametry, `Nieznane narzędzie „${nazwa}”.`);
  }
}

function obiektParametrow(params, wymagany = true) {
  if (params === undefined && !wymagany) return {};
  if (params === null || typeof params !== 'object' || Array.isArray(params)) throw new BladRpc(BLAD.parametry, 'Pole „params” musi być obiektem.');
  return params;
}

function obsluz(method, params) {
  switch (method) {
    case 'initialize': {
      const p = obiektParametrow(params);
      if (typeof p.protocolVersion !== 'string' || !p.protocolVersion) throw new BladRpc(BLAD.parametry, 'Brak „protocolVersion” w parametrach initialize.');
      return {
        // Serwer obsługuje jedną wersję protokołu; przy innej wersji klienta odpowiada swoją (negocjacja wersji MCP).
        protocolVersion: WERSJA_PROTOKOLU,
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: 'revagy', title: 'REVAGY (tylko do odczytu)', version: WERSJA_SERWERA },
        instructions: 'Serwer tylko do odczytu: fakty o REVAGY, oferta, opisy wdrożeń, kalkulator zwrotu i strony w Markdown z tej samej wersji strony revagy.pl. Niczego nie wysyła; brief konsultacji wysyła człowiek.',
      };
    }
    case 'ping':
      return {};
    case 'tools/list':
      obiektParametrow(params, false);
      try {
        return { tools: narzedzia() };
      } catch (e) {
        if (e instanceof BladDanych) throw new BladRpc(BLAD.wewnetrzny, e.message);
        throw e;
      }
    case 'tools/call': {
      const p = obiektParametrow(params);
      if (typeof p.name !== 'string') throw new BladRpc(BLAD.parametry, 'Brak nazwy narzędzia („name”).');
      const args = p.arguments === undefined ? {} : p.arguments;
      try {
        const def = narzedzia().find((t) => t.name === p.name);
        if (!def) throw new BladRpc(BLAD.parametry, `Nieznane narzędzie „${p.name}”.`);
        const bledy = sprawdzArgumenty(def.inputSchema, args);
        if (bledy.length) throw new BladRpc(BLAD.parametry, `Błędne argumenty narzędzia ${p.name}: ${bledy.join('; ')}`, { bledy });
        return wywolajNarzedzie(p.name, args);
      } catch (e) {
        if (e instanceof BladDanych) return bladNarzedzia(e.message);
        throw e;
      }
    }
    case 'resources/list':
      obiektParametrow(params, false);
      return {
        resources: [
          ...ZASOBY_API.map(({ uri, name, title, description }) => ({ uri, name, title, description, mimeType: 'application/json' })),
          ...lustra().map((l) => ({ uri: l.uri, name: l.page, title: `Strona ${l.url} w Markdown`, mimeType: 'text/markdown' })),
        ],
      };
    case 'resources/read': {
      const p = obiektParametrow(params);
      if (typeof p.uri !== 'string') throw new BladRpc(BLAD.parametry, 'Brak „uri” w parametrach resources/read.');
      const api = ZASOBY_API.find((z) => z.uri === p.uri);
      const l = api ? null : lustra().find((x) => x.uri === p.uri);
      if (!api && !l) throw new BladRpc(BLAD.brakZasobu, 'Nie ma takiego zasobu.', { uri: p.uri });
      try {
        return { contents: [{ uri: p.uri, mimeType: api ? 'application/json' : 'text/markdown', text: czytajPlik(api ? api.plik : l.file) }] };
      } catch (e) {
        if (e instanceof BladDanych) throw new BladRpc(BLAD.brakZasobu, e.message, { uri: p.uri });
        throw e;
      }
    }
    default:
      throw new BladRpc(BLAD.metoda, `Nieznana metoda „${method}”.`);
  }
}

function wyslij(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const blad = (id, kod, wiadomosc, dane) => wyslij({ jsonrpc: '2.0', id, error: { code: kod, message: wiadomosc, ...(dane ? { data: dane } : {}) } });

function wiersz(tekst) {
  if (!tekst.trim()) return;
  let msg;
  try {
    msg = JSON.parse(tekst);
  } catch {
    blad(null, BLAD.parse, 'Błąd parsowania JSON.');
    return;
  }
  if (Array.isArray(msg)) {
    // MCP 2025-06-18 nie obsługuje wsadów (batch) JSON-RPC.
    blad(null, BLAD.zadanie, 'Wsady (batch) JSON-RPC nie są obsługiwane.');
    return;
  }
  const idPoprawne = msg && (typeof msg.id === 'string' || (typeof msg.id === 'number' && Number.isFinite(msg.id)));
  const maId = msg && Object.prototype.hasOwnProperty.call(msg, 'id');
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string' || (maId && !idPoprawne)) {
    // Odpowiedzi klienta (result/error bez method) nie dotyczą tego serwera: nie wysyła on żądań.
    if (msg && typeof msg === 'object' && msg.jsonrpc === '2.0' && idPoprawne && !('method' in msg) && ('result' in msg || 'error' in msg)) return;
    blad(idPoprawne ? msg.id : null, BLAD.zadanie, 'Niepoprawne żądanie JSON-RPC 2.0.');
    return;
  }
  if (!maId) return; // powiadomienie (np. notifications/initialized): bez odpowiedzi
  try {
    wyslij({ jsonrpc: '2.0', id: msg.id, result: obsluz(msg.method, msg.params) });
  } catch (e) {
    if (e instanceof BladRpc) blad(msg.id, e.kod, e.message, e.dane);
    else {
      process.stderr.write(`[mcp-revagy] błąd wewnętrzny: ${e && e.stack ? e.stack : e}\n`);
      blad(msg.id, BLAD.wewnetrzny, 'Błąd wewnętrzny serwera.');
    }
  }
}

if (!fs.existsSync(path.join(DIST, 'api-static', 'facts.json'))) {
  process.stderr.write(`[mcp-revagy] Uwaga: brak ${path.join(DIST, 'api-static', 'facts.json')}. Zbuduj stronę (npm run build) albo podaj --dist=<katalog>.\n`);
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
