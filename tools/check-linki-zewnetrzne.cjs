#!/usr/bin/env node
/* Odnośniki zewnętrzne w treści strony (#328): czy źródła, do których odsyłamy, nadal działają.
   Użycie:  node tools/check-linki-zewnetrzne.cjs [katalog=dist] [--raport=plik.md] [--scisle]
   Zbiera adresy https z <a href> wszystkich stron HTML poza revagy.pl, wysyła HEAD (gdy serwer go nie obsługuje: GET bez
   pobierania treści), do 2 prób, najwyżej 1 zapytanie naraz do jednego serwera. Raport jest informacją: kod wyjścia 0 także przy
   martwych adresach, bo cudzy serwer nie może zatrzymać naszego PR. --scisle zwraca 1 przy adresie „nie działa”.
   „Nie działa” = 404, 410 albo brak takiego serwera. 401, 403, 405, 429, 5xx i przekroczony czas to „nie wiadomo”:
   serwisy urzędowe często odrzucają automaty, więc trzeba sprawdzić ręcznie w przeglądarce.
   Uruchamiane ręcznie i na PR zmieniających wpisy (.github/workflows/linki-zewnetrzne.yml), bez harmonogramu. */
const fs = require('node:fs');
const path = require('node:path');

const NASZE = /(^|\.)revagy\.pl$/;
const LIMIT_MS = 15000;
const NAGLOWKI = { 'user-agent': 'Mozilla/5.0 (compatible; kontrola-odnosnikow/1.0)', accept: 'text/html,application/pdf,*/*;q=0.8' };

function plikiHtml(katalog) {
  return fs.readdirSync(katalog, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && e.name.endsWith('.html')).map((e) => path.join(e.parentPath, e.name)).sort();
}

/** Mapa: adres bez #fragmentu → strony, na których występuje. */
function zbierzAdresy(katalog) {
  const adresy = new Map();
  for (const plik of plikiHtml(katalog)) {
    const html = fs.readFileSync(plik, 'utf8');
    // Komentarz pasuje pierwszy, więc odnośniki w nim nie są liczone (m[1] jest wtedy puste).
    for (const m of html.matchAll(/<!--[\s\S]*?-->|<a\b[^>]*?\shref="(https?:\/\/[^"]+)"/g)) {
      if (!m[1]) continue;
      let u;
      try { u = new URL(m[1].replace(/&#38;|&amp;/g, '&')); } catch { continue; }
      if (NASZE.test(u.hostname)) continue;
      u.hash = '';
      const strona = path.relative(katalog, plik).split(path.sep).join('/');
      if (!adresy.has(u.href)) adresy.set(u.href, new Set());
      adresy.get(u.href).add(strona);
    }
  }
  return adresy;
}

function ocena(kod) {
  if (kod >= 200 && kod < 400) return 'dziala';
  return kod === 404 || kod === 410 ? 'nie-dziala' : 'nie-wiadomo';
}

async function zapytaj(adres, metoda, pobierz, limitMs) {
  const odp = await pobierz(adres, { method: metoda, redirect: 'follow', headers: NAGLOWKI, signal: AbortSignal.timeout(limitMs) });
  await odp.body?.cancel();
  return { kod: odp.status, koncowy: odp.url || adres };
}

async function sprawdzAdres(adres, { pobierz = fetch, limitMs = LIMIT_MS, przerwaMs = 1500 } = {}) {
  let wynik;
  for (let proba = 0; proba < 2; proba += 1) {
    if (proba) await new Promise((ok) => setTimeout(ok, przerwaMs));
    try {
      let o = await zapytaj(adres, 'HEAD', pobierz, limitMs);
      // Część serwerów odpowiada na HEAD błędem, choć strona działa: rozstrzyga GET.
      if (o.kod >= 400) o = await zapytaj(adres, 'GET', pobierz, limitMs);
      wynik = { stan: ocena(o.kod), opis: String(o.kod), koncowy: o.koncowy };
    } catch (e) {
      const kod = e.cause?.code || e.name;
      wynik = { stan: kod === 'ENOTFOUND' ? 'nie-dziala' : 'nie-wiadomo', opis: kod === 'TimeoutError' ? 'brak odpowiedzi w czasie' : kod, koncowy: adres };
    }
    if (wynik.stan === 'dziala') return wynik;
  }
  return wynik;
}

/** Serwery równolegle, adresy jednego serwera po kolei. */
async function sprawdzWszystkie(adresy, opcje) {
  const serwery = Map.groupBy(adresy.keys(), (a) => new URL(a).host);
  const wyniki = await Promise.all([...serwery.values()].map(async (lista) => {
    const w = [];
    for (const adres of lista) w.push({ adres, strony: [...adresy.get(adres)], ...(await sprawdzAdres(adres, opcje)) });
    return w;
  }));
  return wyniki.flat().sort((a, b) => a.adres.localeCompare(b.adres));
}

function raport(wyniki) {
  const grupa = (stan) => wyniki.filter((w) => w.stan === stan);
  const komorka = (t) => t.replaceAll('|', '%7C');
  const linie = ['### Odnośniki zewnętrzne (informacja, nie blokuje PR)', '', `Sprawdzono ${wyniki.length}: działa ${grupa('dziala').length}, nie działa ${grupa('nie-dziala').length}, do sprawdzenia ręcznie ${grupa('nie-wiadomo').length}.`];
  for (const [stan, tytul] of [['nie-dziala', 'Nie działa'], ['nie-wiadomo', 'Do sprawdzenia ręcznie']]) {
    if (!grupa(stan).length) continue;
    linie.push('', `**${tytul}**`, '', '| Adres | Odpowiedź | Strony |', '|---|---|---|', ...grupa(stan).map((w) => `| ${komorka(w.adres)} | ${w.opis} | ${w.strony.slice(0, 5).join(', ')}${w.strony.length > 5 ? ` i ${w.strony.length - 5} więcej` : ''} |`));
  }
  return `${linie.join('\n')}\n`;
}

async function main(argv) {
  const katalog = path.resolve(argv.find((a) => !a.startsWith('--')) || 'dist');
  if (!fs.existsSync(path.join(katalog, 'index.html'))) throw new Error(`brak zbudowanej strony w ${katalog} (npm run build)`);
  const wyniki = await sprawdzWszystkie(zbierzAdresy(katalog));
  const tekst = raport(wyniki);
  process.stdout.write(tekst);
  const plik = (argv.find((a) => a.startsWith('--raport=')) || '').slice('--raport='.length);
  if (plik) fs.appendFileSync(plik, tekst);
  if (argv.includes('--scisle') && wyniki.some((w) => w.stan === 'nie-dziala')) process.exitCode = 1;
}

if (require.main === module) main(process.argv.slice(2)).catch((e) => { console.error(`[linki-zewnetrzne] ${e.message}`); process.exitCode = 1; });
module.exports = { zbierzAdresy, ocena, sprawdzAdres, sprawdzWszystkie, raport };
