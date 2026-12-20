#!/usr/bin/env node
/* IndexNow (Bing, Yandex, Seznam i inne): zgłoszenie adresów z mapy witryny po wydaniu.
   Po każdym wydaniu uruchamia go workflow „Kontrola produkcji” (krok IndexNow, #342) na mapie z produkcji
   i tylko dla adresów zmienionych w ostatnich dniach; można go też uruchomić ręcznie.

   Użycie:
     node tools/indexnow-ping.cjs              # sprawdza plik klucza na produkcji i wysyła listę adresów
     node tools/indexnow-ping.cjs --dry-run    # tylko wypisuje, co zostałoby wysłane (bez sieci)
     node tools/indexnow-ping.cjs --sitemap=<plik>   # domyślnie dist/sitemap.xml
     node tools/indexnow-ping.cjs --z-produkcji      # mapa z https://revagy.pl/sitemap.xml zamiast pliku
     node tools/indexnow-ping.cjs --ostatnie-dni=7   # tylko adresy z <lastmod> nie starszym niż 7 dni;
                                                     # brak takich adresów = nic do wysłania, kod 0

   Klucz: jedyny plik public/<32 znaki hex>.txt, którego treść jest równa nazwie. Plik jest publiczny
   z definicji (wyszukiwarka pobiera go z https://revagy.pl/<klucz>.txt), więc nie jest sekretem.
   Kody: 0 przyjęte (200/202) albo --dry-run, 1 błąd, 2 zły sposób wywołania. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { opcja, opcjaSciezki } = require('./lib/argv.cjs');
// Wyjście przed zakończeniem: process.exit() bez opróżnienia potoku gubił końcówkę komunikatów.
const zakoncz = (kod) => process.stdout.write('', () => process.stderr.write('', () => process.exit(kod)));

const HOST = 'revagy.pl';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const ROOT = path.join(__dirname, '..');

const ODPOWIEDZI = {
  200: 'przyjęte',
  202: 'przyjęte, klucz czeka na weryfikację',
  400: 'niepoprawne żądanie',
  403: 'klucz nieważny (plik klucza nie odpowiada kluczowi)',
  422: 'adresy nie należą do hosta albo klucz nie pasuje do schematu',
  429: 'za dużo żądań, spróbuj później',
};

function znajdzKlucz(publicDir) {
  const pliki = fs.readdirSync(publicDir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (pliki.length !== 1) throw new Error(`oczekiwany dokładnie jeden plik klucza <hex32>.txt w ${publicDir}, jest ${pliki.length}`);
  const klucz = pliki[0].slice(0, -4);
  const tresc = fs.readFileSync(path.join(publicDir, pliki[0]), 'utf8').trim();
  if (tresc !== klucz) throw new Error(`treść ${pliki[0]} nie jest równa kluczowi z nazwy pliku`);
  return klucz;
}

function adresyZMapy(xml) {
  const adresy = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  const obce = adresy.filter((u) => new URL(u).host !== HOST);
  if (obce.length) throw new Error(`adresy spoza ${HOST} w mapie witryny: ${obce.join(', ')}`);
  return [...new Set(adresy)];
}

/** Pary { adres, lastmod } z mapy witryny (lastmod = 'RRRR-MM-DD' albo null). */
function wpisyZMapy(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(m[1]);
    const mod = /<lastmod>\s*(\d{4}-\d{2}-\d{2})/.exec(m[1]);
    return { adres: loc ? loc[1].replace(/&amp;/g, '&') : null, lastmod: mod ? mod[1] : null };
  }).filter((w) => w.adres);
}

/** Adresy zmienione w ostatnich `dni` dniach względem `dzis` (UTC, włącznie). Adres bez lastmod też trafia na listę. */
function zmienioneOstatnio(xml, dni, dzis = new Date()) {
  const granica = new Date(Date.UTC(dzis.getUTCFullYear(), dzis.getUTCMonth(), dzis.getUTCDate() - dni)).toISOString().slice(0, 10);
  const dozwolone = new Set(adresyZMapy(xml));
  return [...new Set(wpisyZMapy(xml).filter((w) => !w.lastmod || w.lastmod >= granica).map((w) => w.adres))].filter((a) => dozwolone.has(a));
}

function zbudujZgloszenie(klucz, urlList) {
  return { host: HOST, key: klucz, keyLocation: `${ORIGIN}/${klucz}.txt`, urlList };
}

async function main(argv = process.argv.slice(2)) {
  const nieznane = argv.filter((a) => a !== '--dry-run' && a !== '--z-produkcji' && !a.startsWith('--sitemap=') && !a.startsWith('--ostatnie-dni='));
  const dniTekst = opcja(argv, 'ostatnie-dni');
  const dni = dniTekst === null ? null : Number(dniTekst);
  if (nieznane.length || (dni !== null && !(Number.isInteger(dni) && dni >= 0)) || (argv.includes('--z-produkcji') && opcja(argv, 'sitemap') !== null)) {
    console.error('Użycie: node tools/indexnow-ping.cjs [--dry-run] [--sitemap=<plik> | --z-produkcji] [--ostatnie-dni=<N>]');
    return 2;
  }
  const dryRun = argv.includes('--dry-run');
  let xml;
  let zrodlo;
  if (argv.includes('--z-produkcji')) {
    zrodlo = `${ORIGIN}/sitemap.xml`;
    const res = await fetch(zrodlo, { redirect: 'manual' });
    if (!res.ok) throw new Error(`${zrodlo} odpowiada ${res.status}`);
    xml = await res.text();
  } else {
    // Mapa witryny powstaje przy buildzie (integrations/sitemap.mjs, T-048), więc domyślnie dist/sitemap.xml.
    const sitemap = opcjaSciezki(argv, 'sitemap', path.join(ROOT, 'dist', 'sitemap.xml'));
    if (!fs.existsSync(sitemap)) throw new Error(`brak mapy witryny ${sitemap} (uruchom build albo podaj --sitemap=<plik>)`);
    xml = fs.readFileSync(sitemap, 'utf8');
    zrodlo = path.relative(process.cwd(), sitemap) || sitemap;
  }

  const klucz = znajdzKlucz(path.join(ROOT, 'public'));
  const wszystkie = adresyZMapy(xml);
  if (!wszystkie.length) throw new Error(`brak adresów <loc> w ${zrodlo}`);
  const urlList = dni === null ? wszystkie : zmienioneOstatnio(xml, dni);
  if (!urlList.length) {
    console.log(`IndexNow: w ${zrodlo} brak adresów zmienionych w ostatnich ${dni} dniach, nic do wysłania.`);
    return 0;
  }
  const zgloszenie = zbudujZgloszenie(klucz, urlList);

  console.log(`IndexNow: ${urlList.length} adresów z ${zrodlo}${dni === null ? '' : ` (z ${wszystkie.length}, lastmod z ostatnich ${dni} dni)`}, klucz ${zgloszenie.keyLocation}`);
  for (const u of urlList) console.log(`  ${u}`);
  if (dryRun) {
    console.log('--dry-run: nic nie zostało wysłane.');
    console.log(JSON.stringify(zgloszenie, null, 2));
    return 0;
  }

  // Bez opublikowanego pliku klucza wyszukiwarka odrzuci zgłoszenie (403), więc najpierw sprawdzamy produkcję.
  const plik = await fetch(zgloszenie.keyLocation, { redirect: 'manual' });
  const trescPliku = plik.ok ? (await plik.text()).trim() : '';
  if (trescPliku !== klucz) {
    console.error(`BŁĄD: ${zgloszenie.keyLocation} odpowiada ${plik.status}${plik.ok ? ' z inną treścią' : ''}. Najpierw wdroż wydanie z plikiem klucza.`);
    return 1;
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(zgloszenie),
  });
  const opis = ODPOWIEDZI[res.status] || 'nieoczekiwana odpowiedź';
  if (res.status === 200 || res.status === 202) {
    console.log(`OK: ${ENDPOINT} odpowiedział ${res.status} (${opis}).`);
    return 0;
  }
  const body = (await res.text().catch(() => '')).slice(0, 500);
  console.error(`BŁĄD: ${ENDPOINT} odpowiedział ${res.status} (${opis})${body ? `: ${body}` : ''}`);
  return 1;
}

if (require.main === module) {
  main().then((kod) => zakoncz(kod), (e) => { console.error(`BŁĄD: ${e.message}`); zakoncz(1); });
}

module.exports = { znajdzKlucz, adresyZMapy, wpisyZMapy, zmienioneOstatnio, zbudujZgloszenie, HOST, ENDPOINT };
