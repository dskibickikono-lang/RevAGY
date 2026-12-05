#!/usr/bin/env node
/* Porównanie wyglądu strony głównej na zrzutach (D-068, plan T-20261205-008 krok 4).
   Robi zrzuty całej strony / z dwóch katalogów wynikowych — bazy (build gałęzi docelowej, tools/zbuduj-baze.cjs)
   i bieżącego builda — w tej samej przeglądarce i porównuje je piksel po pikselu. Obie strony renderuje ten sam
   Chromium w tym samym przebiegu, więc w repozytorium nie ma wzorcowych obrazów.

   node tools/zrzuty-glownej.cjs --baza=<katalog> --dist=<katalog> [--wyniki=<katalog>]

   Szerokości: 320, 390, 844 (telefon poziomo) i 1280 px; ograniczony ruch (bez animacji, filmy na plakacie),
   żądania spoza 127.0.0.1 blokowane. Różnica = piksel, w którym któryś kanał różni się o więcej niż PROG_KANALU.
   Stabilność: zrzut strony to dwa kolejne identyczne ujęcia, a różnica z bazą liczy się dopiero wtedy, gdy
   powtarza się w każdej z PROBY niezależnych prób (szum rasteryzacji znika, zmiana strony zostaje).
   Różnica wyglądu jest błędem (kod 1), chyba że PR ją deklaruje: tools/etapy/strona-glowna.json, pole "wyglad"
   z jednym zdaniem, co i dlaczego zmienia się na stronie głównej. Wtedy wynik jest tylko raportem (kod 0).
   Tabela trafia na wyjście i do GITHUB_STEP_SUMMARY; przy --wyniki zapisuje zrzuty baza-*.png, teraz-*.png
   i mapę różnic roznica-*.png (do artefaktu CI).
   Kody: 0 zgodnie albo różnica zadeklarowana, 1 różnica niezadeklarowana albo błąd renderu, 2 zły sposób wywołania. */
'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { wczytajStroneGlowna } = require('./lib/dane.cjs');

const SZEROKOSCI = [
  { nazwa: '320', viewport: { width: 320, height: 800 }, mobile: true },
  { nazwa: '390', viewport: { width: 390, height: 844 }, mobile: true },
  { nazwa: '844x390', viewport: { width: 844, height: 390 }, mobile: true },
  { nazwa: '1280', viewport: { width: 1280, height: 900 }, mobile: false },
];
const PROG_KANALU = 24; // różnica jasności kanału uznawana za szum wygładzania
const MAKS_UJEC = 5; // ile ujęć jednej strony najwyżej, zanim uznamy ostatnie (dwa kolejne równe kończą wcześniej)
const PROBY = 3; // ile niezależnych prób porównania; różnica musi wystąpić we wszystkich
const TYPY = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain', '.md': 'text/markdown' };

function serwer(katalog) {
  const root = path.resolve(katalog);
  const srv = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const plik = path.join(root, rel);
    if (!plik.startsWith(root) || !fs.existsSync(plik) || !fs.statSync(plik).isFile()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPY[path.extname(plik)] || 'application/octet-stream' });
    fs.createReadStream(plik).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok({ srv, url: `http://127.0.0.1:${srv.address().port}` })));
}

async function zrzut(browser, url, { viewport, mobile }) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()));
  const page = await context.newPage();
  const bledy = [];
  page.on('pageerror', (e) => bledy.push(e.message));
  await page.goto(`${url}/`, { waitUntil: 'load' });
  // Przewinięcie całej strony ładuje obrazy z loading="lazy"; potem powrót na górę.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
    await document.fonts.ready;
    document.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch {} });
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
  });
  // Baner zgody i kursor tekstu nie są częścią porównania wyglądu.
  await page.addStyleTag({ content: '.consent{display:none!important}*{caret-color:transparent!important}' });
  await page.waitForTimeout(300);
  // Zrzut jest gotowy dopiero wtedy, gdy dwa kolejne ujęcia tej samej strony są identyczne co do bajta
  // (przeglądarka kończy rasteryzację warstw z opóźnieniem; pojedyncze ujęcie potrafi złapać stan pośredni).
  let png = await page.screenshot({ fullPage: true, animations: 'disabled' });
  let ujecia = 1;
  let stabilny = false;
  while (ujecia < MAKS_UJEC) {
    await page.waitForTimeout(200);
    const kolejny = await page.screenshot({ fullPage: true, animations: 'disabled' });
    ujecia++;
    stabilny = kolejny.equals(png);
    png = kolejny;
    if (stabilny) break;
  }
  await context.close();
  return { png, bledy, ujecia, stabilny };
}

/** Zrzuty bazy i bieżącego builda w jednej szerokości. Różnica liczy się dopiero wtedy, gdy powtarza się
    w każdej z PROBY niezależnych prób (nowe karty, nowe zrzuty): prawdziwa zmiana strony różni się zawsze,
    szum rasteryzacji znika w kolejnej próbie. Dzięki temu nie ma progu „dopuszczalnej liczby pikseli”. */
async function porownajSzerokosc(browser, urlBazy, urlTeraz, s, proby = PROBY, f = { zrzut, porownaj }) {
  const historia = [];
  let wynik = null;
  for (let i = 1; i <= proby; i++) {
    const zb = await f.zrzut(browser, urlBazy, s);
    const zd = await f.zrzut(browser, urlTeraz, s);
    const r = await f.porownaj(browser, zb.png, zd.png);
    historia.push(r.rozne);
    wynik = { zb, zd, r };
    if (r.rozne === 0) break;
  }
  return { ...wynik, historia };
}

/** Porównanie dwóch PNG w przeglądarce (canvas): liczba różnych pikseli i mapa różnic. */
async function porownaj(browser, a, b) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const wynik = await page.evaluate(async ({ a64, b64, prog }) => {
    const wczytaj = (s) => new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = zle; i.src = `data:image/png;base64,${s}`; });
    const [ia, ib] = await Promise.all([wczytaj(a64), wczytaj(b64)]);
    const w = Math.max(ia.width, ib.width);
    const h = Math.max(ia.height, ib.height);
    const dane = (img) => { const c = new OffscreenCanvas(w, h); const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const da = dane(ia);
    const db = dane(ib);
    const mapa = new OffscreenCanvas(w, h);
    const mx = mapa.getContext('2d');
    mx.drawImage(ib, 0, 0);
    mx.fillStyle = 'rgba(255,255,255,0.75)';
    mx.fillRect(0, 0, w, h);
    const md = mx.getImageData(0, 0, w, h);
    let rozne = 0;
    let gora = -1;
    for (let p = 0; p < da.length; p += 4) {
      if (Math.abs(da[p] - db[p]) > prog || Math.abs(da[p + 1] - db[p + 1]) > prog || Math.abs(da[p + 2] - db[p + 2]) > prog || Math.abs(da[p + 3] - db[p + 3]) > prog) {
        rozne++;
        if (gora < 0) gora = Math.floor(p / 4 / w);
        md.data[p] = 230; md.data[p + 1] = 0; md.data[p + 2] = 60; md.data[p + 3] = 255;
      }
    }
    mx.putImageData(md, 0, 0);
    const blob = await mapa.convertToBlob({ type: 'image/png' });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return { rozne, gora, wymiaryA: [ia.width, ia.height], wymiaryB: [ib.width, ib.height], mapa: btoa(bin) };
  }, { a64: a.toString('base64'), b64: b.toString('base64'), prog: PROG_KANALU });
  await context.close();
  return { ...wynik, mapa: Buffer.from(wynik.mapa, 'base64') };
}

async function main(argv = process.argv.slice(2), env = process.env, repoRoot = path.join(__dirname, '..')) {
  const opt = (n) => { const a = argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
  const baza = opt('baza');
  const dist = opt('dist');
  const wyniki = opt('wyniki');
  if (!baza || !dist) { console.error('Użycie: node tools/zrzuty-glownej.cjs --baza=<katalog> --dist=<katalog> [--wyniki=<katalog>]'); return 2; }
  for (const k of [baza, dist]) if (!fs.existsSync(path.join(k, 'index.html'))) { console.error(`zrzuty-glownej: brak ${path.join(k, 'index.html')}`); return 1; }
  const { wyglad } = wczytajStroneGlowna(repoRoot);
  if (wyniki) fs.mkdirSync(wyniki, { recursive: true });

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const [sb, sd] = await Promise.all([serwer(baza), serwer(dist)]);
  const wiersze = [];
  let bladRenderu = false;
  try {
    for (const s of SZEROKOSCI) {
      const { zb, zd, r, historia } = await porownajSzerokosc(browser, sb.url, sd.url, s);
      if (zd.bledy.length) { bladRenderu = true; console.error(`BŁĄD: ${s.nazwa}: błędy JS na stronie głównej: ${zd.bledy.join(' | ')}`); }
      if (historia.length > 1 && r.rozne === 0) console.log(`UWAGA: ${s.nazwa}: szum rasteryzacji, nie zmiana strony: różne piksele w kolejnych próbach ${historia.join(', ')}`);
      if (!zb.stabilny || !zd.stabilny) console.log(`UWAGA: ${s.nazwa}: zrzut nie ustabilizował się w ${MAKS_UJEC} ujęciach (baza: ${zb.ujecia}, teraz: ${zd.ujecia})`);
      const proc = (100 * r.rozne) / (Math.max(r.wymiaryA[0], r.wymiaryB[0]) * Math.max(r.wymiaryA[1], r.wymiaryB[1]));
      wiersze.push({ nazwa: s.nazwa, ...r, proc, historia });
      if (wyniki) {
        fs.writeFileSync(path.join(wyniki, `baza-${s.nazwa}.png`), zb.png);
        fs.writeFileSync(path.join(wyniki, `teraz-${s.nazwa}.png`), zd.png);
        if (r.rozne) fs.writeFileSync(path.join(wyniki, `roznica-${s.nazwa}.png`), r.mapa);
      }
    }
  } finally {
    await browser.close();
    sb.srv.close();
    sd.srv.close();
  }

  const rozne = wiersze.filter((w) => w.rozne > 0);
  const md = ['## Strona główna: porównanie zrzutów z bazą', '',
    rozne.length ? (wyglad ? `Zmiana wyglądu zadeklarowana w tools/etapy/strona-glowna.json: ${wyglad}` : '**Wygląd różni się od bazy, a PR nie deklaruje zmiany wyglądu (D-068).**') : 'Wygląd bez zmian we wszystkich szerokościach.',
    '', '| Szerokość | Różne piksele | % | Pierwsza różnica (y) | Wymiary baza → teraz | Próby (różne piksele) |', '|---|---|---|---|---|---|',
    ...wiersze.map((w) => `| ${w.nazwa} | ${w.rozne} | ${w.proc.toFixed(3)} | ${w.gora < 0 ? '—' : w.gora} | ${w.wymiaryA.join('×')} → ${w.wymiaryB.join('×')} | ${w.historia.join(', ')} |`), ''];
  const tresc = md.join('\n');
  console.log(tresc);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${tresc}\n`);
  if (bladRenderu) return 1;
  if (rozne.length && !wyglad) {
    console.error('BŁĄD: zrzuty strony głównej różnią się od bazy. Jeśli zmiana jest zamierzona, opisz ją w tools/etapy/strona-glowna.json (pole "wyglad"); zrzuty i mapę różnic zapisuje --wyniki.');
    return 1;
  }
  return 0;
}

if (require.main === module) main().then((k) => { process.exitCode = k; }, (e) => { console.error(e); process.exitCode = 1; });

module.exports = { main, PROG_KANALU, PROBY, MAKS_UJEC, SZEROKOSCI, serwer, zrzut, porownaj, porownajSzerokosc };
