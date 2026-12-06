'use strict';
/* Obrazy udostępnienia wpisów bloga (karta T-20261204-008).
   1. src/lib/wiedza/obrazy.mjs: szkic → og.jpg, opublikowany wpis bez pliku → błąd builda, z plikiem → pełny adres.
   2. Scena tools/scenes/og-wpis.html (Chromium, pomijane bez przeglądarki): dane trafiają jako tekst, kontrola wierszy
      tytułu (≤ 3) i tezy (≤ 2) działa. Chromium spoza Playwright: CHROMIUM_PATH. */
const { pominBezBuildu, WYMAGAJ_BUILDU } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..', '..');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

test('obrazWpisu: szkic → og.jpg, brak pliku → błąd z poleceniem, plik → adres /assets/img/wiedza/<slug>.jpg', async () => {
  const { obrazWpisu, sciezkaObrazuWpisu } = await imp('src/lib/wiedza/obrazy.mjs');
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-public-'));
  try {
    assert.equal(obrazWpisu({ id: 'a', data: { szkic: true } }, kat), 'https://revagy.pl/assets/img/og.jpg');
    assert.throws(() => obrazWpisu({ id: 'a', data: { szkic: false } }, kat), /brak obrazu udostępnienia public\/assets\/img\/wiedza\/a\.jpg.*render:obrazy-wiedzy -- --slug=a/);
    fs.mkdirSync(path.join(kat, 'assets/img/wiedza'), { recursive: true });
    fs.writeFileSync(path.join(kat, sciezkaObrazuWpisu('a')), 'x');
    assert.equal(obrazWpisu({ id: 'a', data: { szkic: false } }, kat), 'https://revagy.pl/assets/img/wiedza/a.jpg');
  } finally {
    fs.rmSync(kat, { recursive: true, force: true });
  }
});

let chromium = null;
try { ({ chromium } = require('playwright')); } catch { /* brak Playwright */ }

test('scena og-wpis.html: tekst z danych, kontrola wierszy tytułu i tezy', { skip: pominBezBuildu(!chromium, 'brak playwright'), timeout: 60000 }, async (t) => {
  let browser;
  try {
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  } catch (e) {
    // W CI przeglądarka jest instalowana przed testami narzędzi: brak = błąd, nie ciche pominięcie (#100).
    if (WYMAGAJ_BUILDU) throw e;
    t.skip(`brak przeglądarki (${e.message.split('\n')[0]})`);
    return;
  }
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    const otworz = async (dane) => {
      await page.goto(`${pathToFileURL(path.join(ROOT, 'tools/scenes/og-wpis.html')).href}#${encodeURIComponent(JSON.stringify(dane))}`);
      await page.reload();
      return page.evaluate(() => window.ready);
    };
    const krotki = await otworz({ klaster: 'Finanse', tytul: 'KSeF i faktury <b>kosztowe</b>', liczba: '14', opis: 'dni roboczych' });
    assert.deepEqual([krotki.tytulPrzyciety, krotki.opisPrzyciety, krotki.liczbaZaSzeroka], [false, false, false]);
    assert.equal(await page.textContent('h1'), 'KSeF i faktury <b>kosztowe</b>');
    assert.equal(await page.locator('h1 b').count(), 0, 'dane wstawiane jako tekst, nie HTML');
    assert.equal(await page.textContent('.klaster'), 'Finanse');
    const dlugi = await otworz({ klaster: 'Finanse', tytul: 'Bardzo długi tytuł wpisu, który nie zmieści się w trzech wierszach obrazu udostępniania, bo jest za długi naprawdę', liczba: '1', opis: 'o' });
    assert.equal(dlugi.tytulPrzyciety, true);
  } finally {
    await browser.close();
  }
});
