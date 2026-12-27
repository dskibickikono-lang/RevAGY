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
   Pliki maszynowe (T-048, tools/lib/tresc-maszynowe.cjs): lustro Markdown każdej sprawdzanej strony (<plik>.md),
   jej sekcja w llms-full.txt (ten sam tryb co strona) oraz pliki JSON dla agentów (PLIKI_JSON). Brak pliku to błąd.
   --tylko-podstrony pomija stałe profile i pliki maszynowe, --tylko-strony tylko pliki maszynowe
   (testy na niepełnych katalogach).
   Blog /wiedza/ (karta T-20261204-009, tools/lib/wiedza-kontrole.cjs): źródła Markdown z --wiedza=<katalog>
   (domyślnie src/content/wiedza) i strony wiedza.html, wiedza/*.html z dist/. Działa w trybie pełnym (bez --tylko-*)
   i z --tylko-wiedza (same kontrole bloga). Strona szkicu w dist/ to błąd.
   Pusta lista podstron bez stałych profili: kod 0. Błąd: kod 1. Zły sposób wywołania: kod 2. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { sprawdzStrone, sprawdzRejestr, sprawdzWyjatki, sprawdzOdmiany, sprawdzDopuszczone, wszystkieNazwy } = require('./lib/tresc.cjs');
const { sprawdzMarkdownTresc, sprawdzJsonTresc } = require('./lib/tresc-maszynowe.cjs');

// Pliki JSON dla agentów i narzędzi (integrations/agentic-web.mjs).
const PLIKI_JSON = ['api-static/facts.json', 'api-static/offerings.json', 'api-static/case-studies.json', '.well-known/agent.json', '.well-known/mcp.json', 'openapi.json'];

// Strony spoza tools/podstrony.json (BaseLayout) i ich tryb kontroli.
const PROFILE_STALE = [
  { plik: 'index.html', tryb: 'glowna' },
  { plik: 'kontakt.html', tryb: 'kontakt' },
  { plik: 'checklista-automatyzacji.html', tryb: 'kontakt' },
  { plik: 'polityka-prywatnosci.html', tryb: 'dokument-prawny' },
];
// Strony bez profilu treści: strona błędu i listing bloga (blog sprawdza tools/lib/wiedza-kontrole.cjs).
const BEZ_PROFILU = ['404.html', 'wiedza.html'];
const { wczytajPodstrony } = require('./lib/dane.cjs');
const { sprawdzWiedze } = require('./lib/wiedza-kontrole.cjs');
const { bezPoradnikow } = require('./validate-dist.cjs');
const { opcjaSciezki } = require('./lib/argv.cjs');

// Wartości oferty (src/data/oferta.mjs, ESM bez zależności) do kontroli ramki „W skrócie” (#107).
function wczytajOferte(root) {
  const p = path.join(root, 'src', 'data', 'oferta.mjs');
  if (!fs.existsSync(p)) return {};
  return require(p).OFERTA || {};
}

function czytajJson(p, opis) {
  if (!fs.existsSync(p)) throw new Error(`brak pliku ${opis}: ${p}`);
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new Error(`${opis}: niepoprawny JSON (${e.message})`, { cause: e }); }
}

function main(argv = process.argv.slice(2)) {
  const tools = __dirname;
  const opt = (name, def) => opcjaSciezki(argv, name, def);
  const dist = opt('dist', null);
  if (!dist) {
    console.error('Użycie: node tools/check-tresc.cjs --dist=<katalog>');
    return 2;
  }
  let strony;
  let nazwy;
  let frazy;
  let dopuszczone;
  let rejestr;
  const bledyRejestru = [];
  const ostrzezenia = [];
  try {
    const tylkoWiedza = argv.includes('--tylko-wiedza');
    strony = tylkoWiedza ? [] : wczytajPodstrony(opt('podstrony', path.join(tools, 'podstrony.json'))).map((s) => ({ ...s, tryb: 'podstrona' }));
    if (!argv.includes('--tylko-podstrony') && !tylkoWiedza) strony.push(...PROFILE_STALE);
    // Każda strona w katalogu głównym dist/ musi mieć tryb kontroli treści (domyślnie zamknięte): nowa strona spoza
    // tools/podstrony.json i spoza profili stałych nie przejdzie niezauważona.
    if (!tylkoWiedza && !argv.includes('--tylko-podstrony') && fs.existsSync(dist)) {
      const znane = new Set([...strony.map((s) => s.plik), ...BEZ_PROFILU]);
      // Plik .html skopiowany z public/ (np. weryfikacja Google Search Console) nie jest stroną serwisu (#114).
      const zPublic = (f) => fs.existsSync(path.join(tools, '..', 'public', f));
      for (const f of fs.readdirSync(dist).filter((x) => x.endsWith('.html') && !zPublic(x)).sort()) {
        if (!znane.has(f)) bledyRejestru.push(`${f}: strona bez kontroli treści. Podstrona ofertowa: dopisz wiersz w tools/podstrony.json; inny rodzaj strony: dopisz profil w tools/check-tresc.cjs (PROFILE_STALE)`);
      }
    }
    // Strony wdrożeń /wdrozenia/<slug>.html (#314, D-099): z src/data/dowody.mjs, bez wiersza w tools/podstrony.json
    // (ten przyjmuje tylko pliki w katalogu głównym). Te same reguły co podstrona, bez miejsca na film ("film": null).
    if (!tylkoWiedza && fs.existsSync(path.join(dist, 'wdrozenia'))) {
      for (const f of fs.readdirSync(path.join(dist, 'wdrozenia')).filter((x) => x.endsWith('.html')).sort()) {
        strony.push({ plik: `wdrozenia/${f}`, film: null, tryb: 'podstrona', wdrozenie: true });
      }
    }
    // Wersje językowe (D-103, T-20261221-200): strony z katalogów rynków z rejestru src/i18n/strony.mjs, tryb kontroli
    // według roli polskiego odpowiednika (podstrona, kontakt, dokument prawny; 404 bez profilu jak 404.html). Liczby
    // sprawdza fraza tłumaczenia z rejestru twierdzeń. Wersja w budowie nie ma lustra .md ani sekcji w llms-full.txt;
    // opublikowana (widoczna) ma te same wymagania co strona PL. Plik HTML w katalogu rynku bez wpisu to błąd.
    if (!tylkoWiedza && !argv.includes('--tylko-podstrony') && fs.existsSync(dist)) {
      const { stronyRynkow } = require('./lib/wersje-jezykowe.cjs');
      const RYNKI = require('../src/config/rynki.mjs');
      const wersje = stronyRynkow();
      const zRejestru = new Set(wersje.map((w) => w.plik));
      for (const r of RYNKI.RYNKI_OBCE) {
        const kat = path.join(dist, r.prefiks);
        if (!fs.existsSync(kat)) continue;
        const html = (d, baza) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? html(path.join(d, e.name), `${baza}${e.name}/`) : e.name.endsWith('.html') ? [`${baza}${e.name}`] : []));
        for (const f of html(kat, `${r.prefiks}/`)) if (!zRejestru.has(f)) bledyRejestru.push(`${f}: strona w katalogu rynku bez wpisu w src/i18n/strony.mjs (brak kontroli treści)`);
      }
      // Obecność stron z rejestru w dist/ sprawdza walidator (validate-dist: brak pliku = błąd); tu katalog rynku
      // nieobecny w dist/ (np. katalog testowy) nie dodaje stron do kontroli treści.
      for (const w of wersje) {
        if (w.profil === '404' || !fs.existsSync(path.join(dist, w.plik.split('/')[0]))) continue;
        strony.push({ plik: w.plik, film: null, tryb: w.profil, rynek: w.rynek, widoczna: w.widoczna });
      }
    }
    if (!strony.length && !tylkoWiedza) {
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
    bledyRejestru.push(...sprawdzDopuszczone(listaNazw.dopuszczone, listaNazw.nazwy));
    dopuszczone = Array.isArray(listaNazw.dopuszczone) ? listaNazw.dopuszczone : [];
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
    // Blok „Poradniki do tego tematu” (T-20261204-011) powtarza tytuły wpisów; sprawdza je strona wpisu, nie strona usługi.
    const wynik = sprawdzStrone({ plik: s.plik, html: bezPoradnikow(fs.readFileSync(p, 'utf8')), strona: s, nazwy, frazy, rejestr, dopuszczone });
    if (!wynik.length) console.log(`OK: ${s.plik} (${s.tryb})`);
    bledy.push(...wynik.map((b) => `${s.plik}: ${b}`));
  }
  // Pliki maszynowe (T-048)
  if (!argv.includes('--tylko-podstrony') && !argv.includes('--tylko-strony') && !argv.includes('--tylko-wiedza')) {
    const fullPath = path.join(dist, 'llms-full.txt');
    const sekcje = new Map();
    if (fs.existsSync(fullPath)) {
      for (const sekcja of fs.readFileSync(fullPath, 'utf8').split(/^---$/m)) {
        const m = sekcja.match(/^Adres: (\S+)$/m);
        if (m) sekcje.set(m[1], sekcja);
      }
    } else bledy.push(`llms-full.txt: brak pliku w ${dist}`);
    // Wersje językowe (D-103): opublikowana strona rynku ma sekcję w <prefiks>/llms-full.txt (etykiety w języku
    // rynku, tools/lib/wersje-jezykowe.cjs ETYKIETY_LLMS), nie w polskim llms-full.txt. Wiersze nagłówka lustra
    // i sekcji w języku rynku (adres, data, identyfikator) to metadane, nie treść: pomijane jak polskie.
    const { ETYKIETY_LLMS } = require('./lib/wersje-jezykowe.cjs');
    const RYNKI_TRESC = require('../src/config/rynki.mjs');
    const sekcjeRynku = new Map();
    const naglowekRynku = (kod) => {
      const e = ETYKIETY_LLMS[kod] || ETYKIETY_LLMS.pl;
      const pola = [e.adres, e.lustro, e.encja, e.aktualizacja, e.pelna].map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
      return new RegExp(`^(?:- (?:${pola})|${e.adres}|${e.aktualizacja}): .*$`, 'gm');
    };
    const plikFullRynku = (kod) => {
      if (sekcjeRynku.has(kod)) return sekcjeRynku.get(kod);
      const r = RYNKI_TRESC.rynek(kod);
      const f = path.join(dist, r.prefiks, 'llms-full.txt');
      const e = ETYKIETY_LLMS[kod] || ETYKIETY_LLMS.pl;
      const mapa = fs.existsSync(f) ? new Map() : null;
      if (mapa) {
        for (const sekcja of fs.readFileSync(f, 'utf8').split(/^---$/m)) {
          const m = sekcja.match(new RegExp(`^${e.adres}: (\\S+)$`, 'm'));
          if (m) mapa.set(m[1], sekcja);
        }
      }
      sekcjeRynku.set(kod, mapa);
      return mapa;
    };
    for (const s of strony) {
      const argumenty = { tryb: s.tryb, plikStrony: s.plik, nazwy, frazy, rejestr, dopuszczone };
      // Lustra i sekcje llms-full.txt powstają tylko dla stron ujętych w mapie witryny.
      const bezIndeksu = (s.rynek !== undefined && !s.widoczna)
        || (fs.existsSync(path.join(dist, s.plik)) && /<meta name="robots" content="[^"]*noindex/i.test(fs.readFileSync(path.join(dist, s.plik), 'utf8')));
      const lustro = path.join(dist, `${s.plik}.md`);
      if (bezIndeksu) { /* pomijamy */ } else if (!fs.existsSync(lustro)) bledy.push(`${s.plik}.md: brak lustra Markdown w ${dist}`);
      else {
        const tekstLustra = fs.readFileSync(lustro, 'utf8');
        const w = sprawdzMarkdownTresc({ tekst: s.rynek !== undefined ? tekstLustra.replace(naglowekRynku(s.rynek), '') : tekstLustra, ...argumenty });
        if (!w.length) console.log(`OK: ${s.plik}.md (${s.tryb})`);
        bledy.push(...w.map((b) => `${s.plik}.md: ${b}`));
      }
      const adres = s.rynek !== undefined ? require('../src/config/rynki.mjs').adresPliku(s.plik) : s.plik === 'index.html' ? 'https://revagy.pl/' : `https://revagy.pl/${s.plik}`;
      if (s.rynek !== undefined && !bezIndeksu) {
        const mapa = plikFullRynku(s.rynek);
        const rel = `${RYNKI_TRESC.rynek(s.rynek).prefiks}/llms-full.txt`;
        if (!mapa) bledy.push(`${rel}: brak pliku w ${dist}`);
        else if (!mapa.has(adres)) bledy.push(`${rel}: brak sekcji strony ${adres}`);
        else bledy.push(...sprawdzMarkdownTresc({ tekst: mapa.get(adres).replace(naglowekRynku(s.rynek), ''), ...argumenty }).map((b) => `${rel} (${s.plik}): ${b}`));
      } else if (fs.existsSync(fullPath) && !bezIndeksu) {
        if (!sekcje.has(adres)) bledy.push(`llms-full.txt: brak sekcji strony ${adres}`);
        else bledy.push(...sprawdzMarkdownTresc({ tekst: sekcje.get(adres), ...argumenty }).map((b) => `llms-full.txt (${s.plik}): ${b}`));
      }
    }
    for (const rel of PLIKI_JSON) {
      const p = path.join(dist, rel);
      if (!fs.existsSync(p)) { bledy.push(`${rel}: brak pliku w ${dist}`); continue; }
      let dane;
      try { dane = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { bledy.push(`${rel}: niepoprawny JSON (${e.message})`); continue; }
      const w = sprawdzJsonTresc({ dane, nazwy, frazy, rejestr, dopuszczone });
      if (!w.length) console.log(`OK: ${rel}`);
      bledy.push(...w.map((b) => `${rel}: ${b}`));
    }
  }

  // Blog /wiedza/ (T-20261204-009): źródła i strony z dist/.
  if (!argv.includes('--tylko-podstrony') && !argv.includes('--tylko-strony')) {
    try {
      const w = sprawdzWiedze({ dist, zrodla: opt('wiedza', path.join(tools, '..', 'src', 'content', 'wiedza')), oferta: wczytajOferte(path.join(tools, '..')), nazwy, frazy, rejestr });
      for (const o of w.ok) console.log(`OK: ${o}`);
      bledy.push(...w.bledy);
    } catch (e) {
      bledy.push(`wiedza: ${e.message}`);
    }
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
