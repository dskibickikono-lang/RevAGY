// Rdzeń serwera MCP REVAGY, tylko do odczytu: obsługa metod JSON-RPC wspólna dla transportu stdio (server.mjs)
// i Streamable HTTP (http.mjs, revagy.pl/mcp, #363).
// Źródło danych: katalog zbudowanej strony: api-static/facts.json, api-static/offerings.json,
//   api-static/case-studies.json, .well-known/mcp.json i lustra Markdown stron (*.html.md),
//   a adres strony rezerwacji terminu z kontakt.html (D-082). Serwer mówi więc dokładnie to samo co strona z tej samej wersji.
// Rdzeń niczego nie wysyła, nie łączy się z siecią i nie zapisuje plików.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WERSJA_PROTOKOLU, WERSJE_BEZ_INITIALIZE, OBSLUGIWANE_WERSJE, negocjujWersje, walidacjaJakoBladNarzedzia, obliczRoi, definicjeNarzedzi, sprawdzArgumenty, zbudujBrief } from './definicje.mjs';

const TUTAJ = path.dirname(fileURLToPath(import.meta.url));
// Katalog z tools/nazwy-systemow.json: repozytorium albo katalog instalacji na serwerze z tym samym układem (tools/…).
const REPO = path.resolve(TUTAJ, '..', '..');
let DIST = path.join(REPO, 'dist');

/** Ustawia katalog zbudowanej strony (domyślnie <repo>/dist). */
export function ustawDist(katalog) {
  DIST = path.resolve(katalog);
  return DIST;
}

export const OPIS_SERWERA = 'Fakty, oferta, wdrożenia i kalkulator zwrotu REVAGY z revagy.pl. Tylko do odczytu.';

export const WERSJA_SERWERA = '1.2.1';
const BLAD = {
  parse: -32700, zadanie: -32600, metoda: -32601, parametry: -32602, wewnetrzny: -32603,
  brakZasobu: -32002, // tylko wersje z initialize; od 2026-07-28 brak zasobu to -32602
  naglowki: -32020, wersja: -32022, // kody MCP od 2026-07-28: HeaderMismatch i UnsupportedProtocolVersion
};

const MOZLIWOSCI = { tools: {}, resources: {} };
const INSTRUKCJE = 'Serwer tylko do odczytu: fakty o REVAGY, oferta, opisy wdrożeń, kalkulator zwrotu i strony w Markdown z tej samej wersji strony revagy.pl. Niczego nie wysyła; brief konsultacji wysyła człowiek.';
const opisSerwera = () => ({ name: 'revagy', title: 'REVAGY (tylko do odczytu)', version: WERSJA_SERWERA, description: OPIS_SERWERA });

// MCP 2026-07-28: pola protokołu w _meta żądania i wyniku.
const META = 'io.modelcontextprotocol/';
const META_WERSJA = `${META}protocolVersion`;
const META_MOZLIWOSCI = `${META}clientCapabilities`;
const META_SERWER = `${META}serverInfo`;
const METODY_BEZ_INITIALIZE = ['server/discover', 'tools/list', 'tools/call', 'resources/list', 'resources/read'];
// Wskazówka dla pamięci podręcznej klienta: treść zmienia się tylko z wydaniem strony i jest taka sama dla wszystkich.
const PAMIEC = { ttlMs: 5 * 60 * 1000, cacheScope: 'public' };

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

function obsluz(method, params, stan) {
  switch (method) {
    case 'initialize': {
      const p = obiektParametrow(params);
      if (typeof p.protocolVersion !== 'string' || !p.protocolVersion) throw new BladRpc(BLAD.parametry, 'Brak „protocolVersion” w parametrach initialize.');
      // Negocjacja wersji MCP: wersja klienta, jeśli serwer ją obsługuje; inaczej najnowsza obsługiwana.
      stan.wersja = negocjujWersje(p.protocolVersion);
      return {
        protocolVersion: stan.wersja,
        capabilities: MOZLIWOSCI,
        serverInfo: opisSerwera(),
        instructions: INSTRUKCJE,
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
        if (bledy.length) {
          const tekst = `Błędne argumenty narzędzia ${p.name}: ${bledy.join('; ')}`;
          // Od MCP 2025-11-25 (SEP-1303) błąd walidacji argumentów to błąd wykonania narzędzia, żeby model mógł się poprawić.
          if (walidacjaJakoBladNarzedzia(stan.wersja)) return bladNarzedzia(tekst);
          throw new BladRpc(BLAD.parametry, tekst, { bledy });
        }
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

const jestObiektem = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

/** Wersja protokołu z _meta żądania (MCP od 2026-07-28); undefined = klient z initialize. */
export function wersjaZMeta(msg) {
  const meta = jestObiektem(msg) && jestObiektem(msg.params) ? msg.params._meta : undefined;
  return jestObiektem(meta) ? meta[META_WERSJA] : undefined;
}

/** Czy żądanie z wersją w _meta podaje też wymagane możliwości klienta. */
export const maMozliwosci = (msg) => jestObiektem(msg.params._meta[META_MOZLIWOSCI]);

/** Wersja, która nie jest tekstem, nie trafia do odpowiedzi (requested: null). */
export const bladWersji = (id, wersja) => odpowiedzBledu(id, BLAD.wersja, `Nieobsługiwana wersja protokołu${typeof wersja === 'string' ? ` „${wersja}”` : ''}. Obsługiwane: ${OBSLUGIWANE_WERSJE.join(', ')}.`, { supported: OBSLUGIWANE_WERSJE, requested: typeof wersja === 'string' ? wersja : null });

/** Żądanie bez initialize (2026-07-28): wszystko, czego potrzeba, jest w samym żądaniu; stan połączenia się nie zmienia. */
function obsluzBezInitialize(method, params, wersja) {
  if (!jestObiektem(params._meta[META_MOZLIWOSCI])) throw new BladRpc(BLAD.parametry, `Brak „${META_MOZLIWOSCI}” w _meta żądania.`);
  // initialize, ping i inne metody starszych wersji nie istnieją w tej wersji protokołu.
  if (!METODY_BEZ_INITIALIZE.includes(method)) throw new BladRpc(BLAD.metoda, `Nieznana metoda „${method}”.`);
  let wynik;
  try {
    wynik = method === 'server/discover'
      ? { supportedVersions: OBSLUGIWANE_WERSJE, capabilities: MOZLIWOSCI, instructions: INSTRUKCJE }
      : obsluz(method, params, nowyStan(wersja));
  } catch (e) {
    if (e instanceof BladRpc && e.kod === BLAD.brakZasobu) throw new BladRpc(BLAD.parametry, e.message, e.dane);
    throw e;
  }
  return { resultType: 'complete', ...wynik, ...(method === 'tools/call' ? {} : PAMIEC), _meta: { [META_SERWER]: opisSerwera() } };
}

/** Nowy stan połączenia: wersja protokołu ustalona w initialize (null = przed initialize, zachowanie jak 2025-06-18). */
export const nowyStan = (wersja = null) => ({ wersja });

/**
 * Obsługuje jedną wiadomość JSON-RPC (już sparsowaną). Zwraca odpowiedź do wysłania albo null,
 * gdy odpowiedzi nie ma (powiadomienie albo odpowiedź klienta).
 */
export function obsluzWiadomosc(msg, stan) {
  if (Array.isArray(msg)) {
    // MCP od 2025-06-18 nie obsługuje wsadów (batch) JSON-RPC.
    return odpowiedzBledu(null, BLAD.zadanie, 'Wsady (batch) JSON-RPC nie są obsługiwane.');
  }
  const idPoprawne = msg && (typeof msg.id === 'string' || (typeof msg.id === 'number' && Number.isFinite(msg.id)));
  const maId = msg && Object.prototype.hasOwnProperty.call(msg, 'id');
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string' || (maId && !idPoprawne)) {
    // Odpowiedzi klienta (result/error bez method) nie dotyczą tego serwera: nie wysyła on żądań.
    if (msg && typeof msg === 'object' && msg.jsonrpc === '2.0' && idPoprawne && !('method' in msg) && ('result' in msg || 'error' in msg)) return null;
    return odpowiedzBledu(idPoprawne ? msg.id : null, BLAD.zadanie, 'Niepoprawne żądanie JSON-RPC 2.0.');
  }
  if (!maId) return null; // powiadomienie (np. notifications/initialized): bez odpowiedzi
  const wersja = wersjaZMeta(msg);
  if (wersja !== undefined && !OBSLUGIWANE_WERSJE.includes(wersja)) return bladWersji(msg.id, wersja);
  try {
    if (WERSJE_BEZ_INITIALIZE.includes(wersja)) return { jsonrpc: '2.0', id: msg.id, result: obsluzBezInitialize(msg.method, msg.params, wersja) };
    if (msg.method === 'server/discover') throw new BladRpc(BLAD.parametry, `Metoda server/discover wymaga „${META_WERSJA}” w _meta żądania.`);
    return { jsonrpc: '2.0', id: msg.id, result: obsluz(msg.method, msg.params, stan) };
  } catch (e) {
    if (e instanceof BladRpc) return odpowiedzBledu(msg.id, e.kod, e.message, e.dane);
    process.stderr.write(`[mcp-revagy] błąd wewnętrzny: ${e && e.stack ? e.stack : e}\n`);
    return odpowiedzBledu(msg.id, BLAD.wewnetrzny, 'Błąd wewnętrzny serwera.');
  }
}

/** Parsuje tekst JSON i obsługuje wiadomość; błąd składni JSON to odpowiedź -32700. */
export function obsluzTekst(tekst, stan) {
  let msg;
  try {
    msg = JSON.parse(tekst);
  } catch {
    return odpowiedzBledu(null, BLAD.parse, 'Błąd parsowania JSON.');
  }
  return obsluzWiadomosc(msg, stan);
}

export const odpowiedzBledu = (id, kod, wiadomosc, dane) => ({ jsonrpc: '2.0', id, error: { code: kod, message: wiadomosc, ...(dane ? { data: dane } : {}) } });

/** Czy w katalogu strony jest api-static/facts.json (ostrzeżenie przy starcie). */
export function sprawdzDist() {
  const p = path.join(DIST, 'api-static', 'facts.json');
  return fs.existsSync(p) ? null : p;
}

export { BLAD, WERSJA_PROTOKOLU };
