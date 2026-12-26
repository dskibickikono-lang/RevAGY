#!/usr/bin/env node
/* Generuje grafikę do udostępniania (og.jpg) i ikony strony z własnych źródeł.
   Użycie:  node tools/render-images.cjs      Wymaga: playwright (Chromium) i ffmpeg.

   Obrazy wpisów bloga (karta T-20261204-008): node tools/render-images.cjs --wiedza [--slug=<slug>] [--szkice]
   Dla każdego opublikowanego wpisu z src/content/wiedza/*.md zapisuje public/assets/img/wiedza/<slug>.jpg (1200×630)
   ze sceny tools/scenes/og-wpis.html: etykieta klastra, tytuł (do 3 wierszy), teza (liczba + opis do 2 wierszy).
   Tekst przycięty w obrazie = błąd. --szkice renderuje także szkice do katalogu tymczasowego (podgląd; nie do public/).
   Huby klastrów (#326): --wiedza --huby zapisuje public/assets/img/wiedza/<klaster>.jpg dla każdego klastra z co najmniej
   PROG_HUBA opublikowanymi wpisami (hub indeksowany); ta sama scena: pigułka „Poradniki” i nagłówek huba (H1 strony huba), bez kolumny tezy.
   Strony bez filmu (#477): --strony [--plik=<plik.html>] zapisuje public/assets/img/og/<nazwa>.jpg dla listy OBRAZY_STRON
   (src/config/obrazy-stron.mjs), ta sama scena bez kolumny tezy.
   Bez ffmpeg (JPEG z Chromium). Chromium spoza Playwright: zmienna CHROMIUM_PATH (np. /opt/pw-browsers/chromium). */
const { chromium } = require('playwright');
const { ffmpeg } = require('./lib/ffmpeg.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
// Wyjście przed zakończeniem: process.exit() bez opróżnienia potoku gubił końcówkę komunikatów.
const zakoncz = (kod) => process.stdout.write('', () => process.stderr.write('', () => process.exit(kod)));

const ROOT = path.resolve(__dirname, '..');
const IMG = path.join(ROOT, 'public', 'assets', 'img');

const ARGS = process.argv.slice(2);
const uruchom = (opcje = {}) => chromium.launch(process.env.CHROMIUM_PATH ? { ...opcje, executablePath: process.env.CHROMIUM_PATH } : opcje);

// Frontmatter wpisu: blok YAML między pierwszymi dwiema liniami „---”. Parser `yaml` jest w drzewie zależności Astro
// (astro → @astrojs/internal-helpers, vite); ten sam parser czyta frontmatter przy buildzie.
function frontmatter(plik) {
  const tekst = fs.readFileSync(plik, 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(tekst);
  if (!m) throw new Error(`${path.relative(ROOT, plik)}: brak frontmattera`);
  return require('yaml').parse(m[1]);
}

async function zapiszObraz(browser, dane, plik) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(`${pathToFileURL(path.join(__dirname, 'scenes', 'og-wpis.html')).href}#${encodeURIComponent(JSON.stringify(dane))}`);
  const stan = await page.evaluate(() => window.ready);
  await page.screenshot({ path: plik, type: 'jpeg', quality: 85 });
  await page.close();
  return stan;
}

async function obrazyHubow() {
  const { pathToFileURL: doUrl } = require('node:url');
  const { KLASTRY, naglowekHuba } = await import(doUrl(path.join(ROOT, 'src', 'lib', 'wiedza', 'klastry.mjs')).href);
  const { PROG_HUBA } = await import(doUrl(path.join(ROOT, 'src', 'lib', 'wiedza', 'kolekcja.mjs')).href);
  const katalog = path.join(ROOT, 'src', 'content', 'wiedza');
  const cel = path.join(IMG, 'wiedza');
  const wpisy = fs.readdirSync(katalog).filter((f) => f.endsWith('.md')).map((f) => frontmatter(path.join(katalog, f))).filter((d) => !d.szkic);
  fs.mkdirSync(cel, { recursive: true });
  const browser = await uruchom();
  const bledy = [];
  for (const k of KLASTRY) {
    const plik = path.join(cel, `${k.slug}.jpg`);
    if (wpisy.filter((d) => d.klaster === k.slug).length < PROG_HUBA) {
      // Hub z noindex: bez własnego obrazu (validate-dist), zostaje og.jpg. Stary plik usuwamy, żeby nie trafił do dist/.
      if (fs.existsSync(plik)) fs.rmSync(plik);
      console.log(`    —  ${k.slug}: hub z noindex (mniej niż ${PROG_HUBA} wpisy), bez obrazu`);
      continue;
    }
    const stan = await zapiszObraz(browser, { klaster: 'Poradniki', tytul: naglowekHuba(k), liczba: '', opis: '' }, plik);
    if (stan.tytulPrzyciety) bledy.push(`${k.slug}: nagłówek huba nie mieści się w 3 wierszach obrazu`);
    console.log(`${(fs.statSync(plik).size / 1024).toFixed(0).padStart(5)} kB  assets/img/wiedza/${k.slug}.jpg`);
  }
  await browser.close();
  if (bledy.length) throw new Error(`obrazy hubów:\n- ${bledy.join('\n- ')}`);
}

// Jednoliterowe słowa („z”, „i”, „w”) nie zostają na końcu wiersza.
const bezSierot = (t) => t.replace(/(^| )([aiouwz]) /gi, '$1$2\u00a0');

async function obrazyStron() {
  const { OBRAZY_STRON, sciezkaObrazuStrony } = await import(pathToFileURL(path.join(ROOT, 'src', 'config', 'obrazy-stron.mjs')).href);
  const plik = (ARGS.find((a) => a.startsWith('--plik=')) || '').slice('--plik='.length);
  const strony = Object.entries(OBRAZY_STRON).filter(([p]) => !plik || p === plik);
  if (!strony.length) throw new Error(`brak strony „${plik}” w src/config/obrazy-stron.mjs`);
  fs.mkdirSync(path.join(IMG, 'og'), { recursive: true });
  const browser = await uruchom();
  const bledy = [];
  for (const [p, w] of strony) {
    const rel = sciezkaObrazuStrony(p);
    const cel = path.join(ROOT, 'public', rel);
    const stan = await zapiszObraz(browser, { klaster: w.dzial, tytul: bezSierot(w.tytul), marka: 'REVAGY', adres: 'revagy.pl' }, cel);
    if (stan.tytulPrzyciety) bledy.push(`${p}: tytuł nie mieści się w 3 wierszach obrazu`);
    console.log(`${(fs.statSync(cel).size / 1024).toFixed(0).padStart(5)} kB  ${rel}`);
  }
  await browser.close();
  if (bledy.length) throw new Error(`obrazy stron:\n- ${bledy.join('\n- ')}`);
}

async function obrazyWiedzy() {
  const { pathToFileURL: doUrl } = require('node:url');
  const { klasterPoSlugu } = await import(doUrl(path.join(ROOT, 'src', 'lib', 'wiedza', 'klastry.mjs')).href);
  const katalog = path.join(ROOT, 'src', 'content', 'wiedza');
  const cel = path.join(IMG, 'wiedza');
  const slug = (ARGS.find((a) => a.startsWith('--slug=')) || '').slice('--slug='.length);
  const szkice = ARGS.includes('--szkice');
  const wpisy = fs.readdirSync(katalog).filter((f) => f.endsWith('.md')).sort()
    .map((f) => ({ slug: f.slice(0, -3), d: frontmatter(path.join(katalog, f)) }))
    .filter((w) => (!slug || w.slug === slug) && (szkice || !w.d.szkic));
  if (slug && !wpisy.length) throw new Error(`brak wpisu „${slug}” (albo to szkic: dodaj --szkice)`);
  const katalogSzkicow = path.join(os.tmpdir(), 'revagy-obrazy-szkicow');
  if (wpisy.some((w) => !w.d.szkic)) fs.mkdirSync(cel, { recursive: true });
  if (wpisy.some((w) => w.d.szkic)) fs.mkdirSync(katalogSzkicow, { recursive: true });
  const browser = await uruchom();
  const bledy = [];
  for (const w of wpisy) {
    const dane = { klaster: klasterPoSlugu(w.d.klaster).nazwa, tytul: w.d.tytul, liczba: w.d.teza && w.d.teza.liczba, opis: w.d.teza && w.d.teza.opis };
    // Szkic: obraz tylko do podglądu, poza public/ (szkice nie trafiają do dist/ ani do repo).
    const plik = w.d.szkic ? path.join(katalogSzkicow, `${w.slug}.jpg`) : path.join(cel, `${w.slug}.jpg`);
    const stan = await zapiszObraz(browser, dane, plik);
    if (stan.tytulPrzyciety) bledy.push(`${w.slug}: tytuł nie mieści się w 3 wierszach obrazu`);
    if (stan.opisPrzyciety) bledy.push(`${w.slug}: opis tezy nie mieści się w 2 wierszach obrazu`);
    if (stan.liczbaZaSzeroka) bledy.push(`${w.slug}: liczba tezy szersza niż kolumna obrazu`);
    console.log(`${(fs.statSync(plik).size / 1024).toFixed(0).padStart(5)} kB  ${w.d.szkic ? plik : `assets/img/wiedza/${w.slug}.jpg`}`);
  }
  await browser.close();
  if (!wpisy.length) console.log('Brak opublikowanych wpisów: nic do renderowania (szkice: --szkice).');
  if (bledy.length) throw new Error(`obrazy wpisów:\n- ${bledy.join('\n- ')}`);
}

if (ARGS.includes('--strony')) {
  obrazyStron().catch((e) => { console.error(e.message || e); zakoncz(1); });
} else if (ARGS.includes('--wiedza') && ARGS.includes('--huby')) {
  obrazyHubow().catch((e) => { console.error(e.message || e); zakoncz(1); });
} else if (ARGS.includes('--wiedza')) {
  obrazyWiedzy().catch((e) => { console.error(e.message || e); zakoncz(1); });
} else (async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-img-'));
  const browser = await uruchom();

  // grafika do udostępniania 1200×630
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await og.goto(pathToFileURL(path.join(__dirname, 'scenes', 'og-image.html')).href);
  await og.evaluate(() => window.ready);
  await og.screenshot({ path: path.join(tmp, 'og.png') });
  ffmpeg(['-i', path.join(tmp, 'og.png'), '-q:v', '3', path.join(IMG, 'og.jpg')]);
  await og.close();

  // ikony z favicon.svg
  const svg = fs.readFileSync(path.join(IMG, 'favicon.svg'), 'utf8');
  for (const [name, size, pad] of [['apple-touch-icon.png', 180, 0], ['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['favicon-32.png', 32, 0]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;padding:${pad}px;box-sizing:border-box">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`);
    const out = name === 'favicon-32.png' ? path.join(tmp, name) : path.join(IMG, name);
    await page.screenshot({ path: out, omitBackground: true });
    await page.close();
  }
  ffmpeg(['-i', path.join(tmp, 'favicon-32.png'), path.join(ROOT, 'public', 'favicon.ico')]);

  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  for (const f of ['og.jpg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) console.log(`${(fs.statSync(path.join(IMG, f)).size / 1024).toFixed(0).padStart(5)} kB  assets/img/${f}`);
  console.log(`${(fs.statSync(path.join(ROOT, 'public', 'favicon.ico')).size / 1024).toFixed(0).padStart(5)} kB  favicon.ico`);
})().catch((e) => { console.error(e); zakoncz(1); });
