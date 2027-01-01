'use strict';
/* Wygląd, menu i dostępność zbudowanych stron (przegląd T-20261226-510, #535–#539, #600,
   #602). Prawdziwe Chromium na plikach z dist/, bez sieci: wszystko spoza dist/ jest odrzucane. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { after, before, test } = require('node:test');
const { przegladarka } = require('./js-pomoc.cjs');
const { pominBezBuildu, REPO } = require('./pomoc.cjs');

const DIST = path.join(REPO, 'dist');
const zbudowane = fs.existsSync(path.join(DIST, 'index.html'));
const OPCJE = { skip: pominBezBuildu(!zbudowane, 'brak builda'), timeout: 120000 };
const TYPY = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };

let chrom = null;
before(async () => { if (zbudowane) chrom = await przegladarka({ skip() {} }); });
after(async () => { if (chrom) await chrom.close(); });

/** Otwiera stronę z dist/. Zwraca { page, zadania } (ścieżki pobranych plików); kontekst zamyka się po teście. */
async function strona(t, adres, kontekst = {}, { piksel = false } = {}) {
  if (!chrom) { t.skip('brak przeglądarki'); return null; }
  const k = await chrom.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...kontekst });
  t.after(() => k.close());
  const zadania = [];
  await k.route('**/*', (route) => {
    const u = new URL(route.request().url());
    const plik = path.join(DIST, u.pathname.endsWith('/') ? `${u.pathname}index.html` : u.pathname);
    if (u.hostname !== 'test.local' || !fs.existsSync(plik)) return route.abort();
    zadania.push(u.pathname);
    let body = fs.readFileSync(plik);
    if (piksel && plik.endsWith('.html')) body = body.toString().replace(/((?:analytics|panel-zgody)\.js[^"]*")/g, '$1 data-meta-piksel="1234567890123"');
    return route.fulfill({ status: 200, contentType: TYPY[path.extname(plik)] || 'application/octet-stream', body });
  });
  const page = await k.newPage();
  await page.goto(`https://test.local${adres}`);
  return { page, zadania };
}

test('obrys fokusu ma kontrast co najmniej 3:1 do tła (#535, #600)', OPCJE, async (t) => {
  for (const adres of ['/', '/dla-firm.html']) {
    const s = await strona(t, adres);
    if (!s) return;
    const slabe = await s.page.evaluate(() => {
      const plotno = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgba = (kolor) => { plotno.clearRect(0, 0, 1, 1); plotno.fillStyle = kolor; plotno.fillRect(0, 0, 1, 1); return [...plotno.getImageData(0, 0, 1, 1).data]; };
      const jasnosc = (k) => { const [r, g, b] = k.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const wynik = [];
      for (const e of document.querySelectorAll('main a[href], main button, main input')) {
        if (!e.getClientRects().length) continue;
        e.focus({ preventScroll: true, focusVisible: true });
        if (document.activeElement !== e) continue;
        const cel = e.matches('.seg input') ? e.nextElementSibling : e;
        void getComputedStyle(cel).outlineColor;
        for (const a of document.getAnimations()) { try { a.finish(); } catch { /* pętla */ } }
        if (getComputedStyle(cel).outlineStyle === 'none') continue; // karta wpisu ma obrys na rodzicu
        let tlo = cel.parentElement;
        while (tlo && rgba(getComputedStyle(tlo).backgroundColor)[3] < 250) tlo = tlo.parentElement;
        const [a, b] = [getComputedStyle(cel).outlineColor, tlo ? getComputedStyle(tlo).backgroundColor : '#fff'].map((k) => jasnosc(rgba(k))).sort((x, y) => y - x);
        if ((a + 0.05) / (b + 0.05) < 3) wynik.push(`${((a + 0.05) / (b + 0.05)).toFixed(2)} ${cel.outerHTML.slice(0, 80)}`);
      }
      return wynik;
    });
    assert.deepEqual(slabe, [], adres);
  }
});

test('telefon poziomo: makieta procesu nie jest przyklejona nad tekstami kroków (#536)', OPCJE, async (t) => {
  for (const [width, height, pozycja] of [[844, 390, 'static'], [667, 375, 'static'], [390, 844, 'sticky']]) {
    const s = await strona(t, '/', { viewport: { width, height } });
    if (!s) return;
    assert.equal(await s.page.$eval('.story-stage', (e) => getComputedStyle(e).position), pozycja, `${width}x${height}`);
  }
});

test('zwinięta odpowiedź FAQ nie dostaje fokusu, otwarta i wydruk pokazują treść (#537)', OPCJE, async (t) => {
  const s = await strona(t, '/finanse.html');
  if (!s) return;
  const zwiniete = await s.page.$$eval('.qa:not(.is-open) .qa-body > div', (l) => l.map((e) => getComputedStyle(e).visibility));
  assert.ok(zwiniete.length > 1 && zwiniete.every((v) => v === 'hidden'), zwiniete.join());
  await s.page.focus('.qa button');
  for (let i = 0; i < 6; i += 1) {
    await s.page.keyboard.press('Tab');
    assert.equal(await s.page.evaluate(() => Boolean(document.activeElement.closest('.qa:not(.is-open) .qa-body'))), false);
  }
  await s.page.click('.qa:not(.is-open) button');
  await s.page.waitForFunction(() => [...document.querySelectorAll('.qa.is-open .qa-body > div')].length === 2 && [...document.querySelectorAll('.qa.is-open .qa-body > div')].every((e) => getComputedStyle(e).visibility === 'visible'), null, { timeout: 5000 });
  await s.page.emulateMedia({ media: 'print' });
  await s.page.waitForFunction(() => [...document.querySelectorAll('.qa-body > div')].every((e) => getComputedStyle(e).visibility === 'visible'), null, { timeout: 5000 });
});

test('ustawienia zgód z rozwiniętymi szczegółami mieszczą się na małym ekranie i przewijają się w sobie (#538)', OPCJE, async (t) => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1280, height: 400 }]) {
    const s = await strona(t, '/', { viewport }, { piksel: true });
    if (!s) return;
    const rozwin = () => s.page.$$eval('[data-zgoda-szczegoly]', (l) => l.forEach((b) => b.click()));
    // Pierwsza wizyta na telefonie: panel jest częścią strony (D-114), więc rośnie razem z nią i nie przewija się w sobie.
    if (viewport.width <= 900) {
      await s.page.click('.consent-gora [data-consent-widok="ustawienia"]');
      await rozwin();
      assert.equal(await s.page.$eval('.consent-gora', (e) => e.scrollHeight - e.clientHeight), 0, 'panel nad paskiem nie jest ucięty');
    }
    await s.page.click('[data-consent="nie"]');
    await s.page.waitForSelector('.consent', { state: 'detached' });
    await s.page.$eval('[data-consent-open]', (b) => b.click());
    await s.page.waitForSelector('.consent[data-widok="ustawienia"]');
    await rozwin();
    const r = await s.page.$eval('.consent', (e) => {
      const gora = e.getBoundingClientRect().top;
      e.scrollTop = e.scrollHeight;
      return { gora, przewija: e.scrollTop > 0, zapisz: e.querySelector('[data-consent-zapisz]').getBoundingClientRect().bottom <= innerHeight };
    });
    assert.ok(r.gora >= 0 && r.przewija && r.zapisz, JSON.stringify({ viewport, r }));
  }
});

test('ograniczony ruch: każdą nazwę z taśmy da się przewinąć do kadru (#539)', OPCJE, async (t) => {
  const s = await strona(t, '/', { viewport: { width: 375, height: 800 } });
  if (!s) return;
  const r = await s.page.$eval('.marquee', (m) => {
    const nazwy = [...m.querySelectorAll('li:not([aria-hidden])')];
    const ramka = m.getBoundingClientRect();
    const widziane = new Set();
    for (let x = 0; x <= m.scrollWidth; x += 40) {
      m.scrollLeft = x;
      for (const e of nazwy) { const b = e.getBoundingClientRect(); if (b.left >= ramka.left && b.right <= ramka.right) widziane.add(e); }
    }
    return { przewijanie: getComputedStyle(m).overflowX, brak: nazwy.filter((e) => !widziane.has(e)).map((e) => e.textContent), klony: [...m.querySelectorAll('li[aria-hidden]')].filter((e) => e.getClientRects().length).length };
  });
  assert.deepEqual(r, { przewijanie: 'auto', brak: [], klony: 0 });
});

test('wymuszone kolory: wybrany udział, zakładka i znak plus są widoczne (#602)', OPCJE, async (t) => {
  const s = await strona(t, '/', { forcedColors: 'active' });
  if (!s) return;
  const r = await s.page.evaluate(() => {
    const tlo = (sel, pseudo) => getComputedStyle(document.querySelector(sel), pseudo).backgroundColor;
    return { udzial: tlo('.seg input:checked + label') !== tlo('.seg input:not(:checked) + label'), zakladka: tlo('.seg [aria-selected="true"]') !== tlo('.seg [aria-selected="false"]') && tlo('.seg [aria-selected="true"]') !== tlo('.seg input:not(:checked) + label'), plus: tlo('.plus', '::before') !== tlo('.plus') };
  });
  assert.deepEqual(r, { udzial: true, zakladka: true, plus: true });
});

