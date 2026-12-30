#!/usr/bin/env node
/* Test dymny strony REVAGY w Chromium (Playwright). Kończy się kodem 1, jeśli coś nie przejdzie.

   Lokalnie z wbudowanym serwerem TLS/HTTPS dla dist/ (pełne testy zgody i nagłówków; bez argumentów = --serve=dist):
                    node tools/smoke-test.cjs --serve=dist
   Tylko wybrane sekcje i ponowienie sekcji z błędem z raportem niestabilnych (#97):
                    node tools/smoke-test.cjs --serve=dist --sekcje=1,9 --powtorz-bledy
   Lokalnie (prosty serwer HTTP bez domeny produkcyjnej):
                    node tools/smoke-test.cjs http://localhost:8000
   Izolowany nginx z --map:
                    node tools/smoke-test.cjs https://revagy.pl:18443 --map=127.0.0.1 --local-harness=/path/to/dist
   Produkcja (żądania do stats.revagy.pl przechwytywane atrapą):
                    node tools/smoke-test.cjs https://revagy.pl
   Pełne zrzuty strony głównej i podstron z tools/podstrony.json (1280, 390, 393 i 375 px):
                    node tools/smoke-test.cjs --serve=dist --zrzuty=zrzuty

   W trybie --serve test porównuje też wysokości sekcji strony głównej z bazą (tools/lib/baza.cjs),
   podawaną przez lokalny serwer pod /__baza.html. Podstrony z tools/podstrony.json są sprawdzane w każdym trybie.
   Finanse i sprzedaż: oba przyciski pierwszego ekranu w całości w oknie 360×844 i 390×844 (T-037).
   Baner zgody: na telefonie dopiero po przewinięciu, na komputerze w prawej połowie okna (T-039).
   Strona główna i podstrony są też sprawdzane w dwóch wąskich widokach telefonu (393×852 i 375×667): brak przewijania
   w poziomie (ze szczegółem o elementach poza oknem) i, z --zrzuty, pełny zrzut.

   Na domenie produkcyjnej żądania do stats.revagy.pl i do Microsoft Clarity (*.clarity.ms, c.bing.com)
   są przechwytywane i zastępowane atrapą, więc test nie zapisuje niczego w prawdziwych statystykach. */
'use strict';

const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const { wczytajBaze } = require('./lib/baza.cjs');
const { MIME, utworzCertyfikat } = require('./lib/serwer-tls.cjs');
const { wczytajPodstrony, wczytajGeometrie } = require('./lib/dane.cjs');
const { sprawdzPomiarWiedzy } = require('./lib/smoke-wiedza.cjs');
// Wyjście przed zakończeniem: process.exit() bez opróżnienia potoku gubił końcówkę komunikatów.
const zakoncz = (kod) => process.stdout.write('', () => process.stderr.write('', () => process.exit(kod)));
const {
  zmierzWysokosciWPrzegladarce, porownajWysokosci, zbierzStyleWPrzegladarce, roznicaStylow,
  sprawdzMenuHref, proporcje16x9, ocenRamkeFilmu, nazwaZrzutu, adresKanoniczny,
  sprawdzNawigacjeSsr, sprawdzOkruszkiSsr, NAWIGACJA_D064, zgodaNaStatystyki,
} = require('./lib/smoke.cjs');

const args = process.argv.slice(2);
// Bez adresu i bez --serve: lokalny serwer TLS dla dist/ (#97; dawniej http://localhost:8000).
const serveArg = args.find((a) => a.startsWith('--serve='))
  || (args.some((a) => !a.startsWith('--')) ? undefined : '--serve=dist');
// --sekcje=1,4,9: tylko wybrane sekcje (numery z nagłówków sekcji poniżej). --powtorz-bledy: sekcja z błędem
// uruchamia się drugi raz; jeśli wtedy przejdzie, wynik liczy się z drugiego przebiegu, a sekcja trafia do raportu
// niestabilnych (#97).
const sekcjeArg = args.find((a) => a.startsWith('--sekcje='));
const wybraneSekcje = sekcjeArg ? new Set(sekcjeArg.slice('--sekcje='.length).split(',').map((s) => s.trim()).filter(Boolean)) : null;
const powtorzBledy = args.includes('--powtorz-bledy');
const SEKCJE = ['1', '2', '3', '4', '5', '6', '7', '8', '8b', '8c', '8c2', '8d', '8e', '8f', '8g', '9'];
if (wybraneSekcje) {
  const nieznane = [...wybraneSekcje].filter((s) => !SEKCJE.includes(s));
  if (nieznane.length || !wybraneSekcje.size) {
    console.error(`Nieznane sekcje: ${nieznane.join(', ') || '(pusto)'}. Dostępne: ${SEKCJE.join(', ')}`);
    process.exit(2);
  }
}
const localHarnessArg = args.find((a) => a.startsWith('--local-harness='));
const zrzutyArg = args.find((a) => a.startsWith('--zrzuty='));
const zrzutyDir = zrzutyArg ? path.resolve(zrzutyArg.slice('--zrzuty='.length)) : null;
let mapTo = (args.find((a) => a.startsWith('--map=')) || '').slice(6);
let baseArg = args.find((a) => !a.startsWith('--'));


// Ten sam plik CSP, który właściciel instaluje w nginx; bez drugiej kopii polityki.
const SECURITY_HEADERS = Object.fromEntries(
  [...fs.readFileSync(path.join(__dirname, '../deploy/nginx/revagy-naglowki.conf'), 'utf8')
    .matchAll(/^add_header\s+(\S+)\s+"([^"]+)"\s+always;/gm)]
    .map((match) => [match[1], match[2]])
);
if (!SECURITY_HEADERS['Content-Security-Policy']) throw new Error('Brak CSP we wzorcu nginx');

// Ścieżka, pod którą lokalny serwer podaje bazę strony głównej do porównania geometrii.
const BAZA_PATH = '/__baza.html';

function startLocalHarness(dirPath, { bazaHtml = null } = {}) {
  const rootDir = fs.realpathSync(path.resolve(dirPath));
  const tls = utworzCertyfikat(['revagy.pl', 'www.revagy.pl'], { przedrostek: 'revagy-smoke-tls-' });

  const handler = (req, res) => {
    const reqUrl = new URL(req.url, 'https://revagy.pl');
    let pathname = decodeURIComponent(reqUrl.pathname);

    if (/\/\.([^/]|$)/.test(pathname) && !pathname.startsWith('/.well-known/')) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Revagy-Local-Harness': rootDir });
      res.end('Forbidden');
      return;
    }

    if (pathname === BAZA_PATH && bazaHtml !== null) {
      const body = Buffer.from(bazaHtml, 'utf8');
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': MIME['.html'],
        'Cache-Control': 'no-cache',
        'Accept-Ranges': 'bytes',
        'X-Revagy-Local-Harness': rootDir,
        'Content-Length': String(body.length),
      });
      res.end(body);
      return;
    }

    // Katalog → jego index.html, jak nginx na produkcji ('/' i np. '/en/', D-103). Katalog bez index.html daje 404.
    if (pathname.endsWith('/')) pathname += 'index.html';
    const candidate = path.resolve(rootDir, '.' + pathname);
    let filePath = candidate;
    let status = 200;

    if (!candidate.startsWith(rootDir + path.sep) && candidate !== rootDir) {
      status = 403;
      filePath = null;
    } else if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
      const notFound = path.join(rootDir, '404.html');
      if (fs.existsSync(notFound)) {
        status = 404;
        filePath = notFound;
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Revagy-Local-Harness': rootDir });
        res.end('Not Found');
        return;
      }
    }

    if (status === 403 || !filePath) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Revagy-Local-Harness': rootDir });
      res.end('Forbidden');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const stat = fs.statSync(filePath);
    const cache = ext === '.html'
      ? 'no-cache'
      : (ext === '.css' || ext === '.js' || ext === '.webmanifest' ? 'public, max-age=86400' : 'public, max-age=2592000');
    const headers = {
      ...SECURITY_HEADERS,
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': cache,
      'Accept-Ranges': 'bytes',
      'X-Revagy-Local-Harness': rootDir,
    };

    const range = req.headers.range;
    if (status === 200 && range && /^bytes=\d*-\d*$/.test(range)) {
      const [sStr, eStr] = range.slice(6).split('-');
      const start = sStr ? parseInt(sStr, 10) : 0;
      const end = eStr ? Math.min(parseInt(eStr, 10), stat.size - 1) : stat.size - 1;
      if (start <= end && start < stat.size) {
        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
        headers['Content-Length'] = String(end - start + 1);
        res.writeHead(206, headers);
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }

    headers['Content-Length'] = String(stat.size);
    res.writeHead(status, headers);
    fs.createReadStream(filePath).pipe(res);
  };

  const tlsServer = https.createServer({ key: tls.key, cert: tls.cert }, handler);
  const httpServer = http.createServer(handler);

  return new Promise((resolve) => {
    tlsServer.listen(0, '127.0.0.1', () => {
      const tlsPort = tlsServer.address().port;
      httpServer.listen(0, '127.0.0.1', () => {
        const httpPort = httpServer.address().port;
        resolve({
          rootDir,
          tlsBase: `https://revagy.pl:${tlsPort}`,
          httpBase: `http://127.0.0.1:${httpPort}`,
          close: () => {
            tlsServer.close();
            httpServer.close();
          },
        });
      });
    });
  });
}

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok), detail }); };
const skip = (name, why) => { results.push({ name, ok: null, detail: why }); };

// Sekcja testu (#97): filtr --sekcje, czas, wyjątek jako błąd zamiast przerwania całego testu, --powtorz-bledy.
const czasySekcji = [];
const niestabilne = [];
async function sekcja(id, tytul, fn) {
  if (!SEKCJE.includes(id)) throw new Error(`Sekcja ${id} spoza listy SEKCJE`);
  if (wybraneSekcje && !wybraneSekcje.has(id)) return;
  const start = Date.now();
  const od = results.length;
  let blad = null;
  try { await fn(); } catch (e) { blad = e; }
  const nieudana = () => Boolean(blad) || results.slice(od).some((r) => r.ok === false);
  if (powtorzBledy && nieudana()) {
    const pierwsze = results.splice(od).filter((r) => r.ok === false).map((r) => r.name);
    if (blad) pierwsze.push(`wyjątek: ${blad.message}`);
    blad = null;
    try { await fn(); } catch (e) { blad = e; }
    if (!nieudana()) niestabilne.push({ id, tytul, bledy: pierwsze });
  }
  if (blad) check(`sekcja ${id} (${tytul}) bez wyjątku`, false, String(blad.stack || blad).slice(0, 600));
  czasySekcji.push({ id, tytul, s: Math.round((Date.now() - start) / 100) / 10 });
}

const ALLOWED_HOSTS = new Set(['revagy.pl', 'www.revagy.pl', 'stats.revagy.pl', 'localhost', '127.0.0.1']);

const MATOMO_MOCK_JS = `(function(){
  var q = Array.isArray(window._paq) ? window._paq.slice() : [];
  var prev = [];
  try { prev = JSON.parse(sessionStorage.getItem('__revagy_paq_log') || '[]'); } catch (e) {}
  window.__wyslane = prev.slice();
  function setTestCookies() {
    document.cookie = '_pk_id.1.1fff=test-visitor-1; path=/; SameSite=Lax';
    document.cookie = '_pk_ses.1.1fff=1; path=/; SameSite=Lax';
  }
  function clearPkCookies() {
    try { sessionStorage.setItem('__revagy_delete_cookies_called', '1'); } catch (e) {}
    document.cookie.split(';').forEach(function(pair) {
      var name = pair.split('=')[0].trim();
      if (name.indexOf('_pk_') === 0) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=.revagy.pl';
      }
    });
  }
  function handle(c) {
    window.__wyslane.push(c);
    try { sessionStorage.setItem('__revagy_paq_log', JSON.stringify(window.__wyslane)); } catch (e) {}
    if (Array.isArray(c)) {
      if (c[0] === 'trackPageView') setTestCookies();
      if (c[0] === 'deleteCookies') clearPkCookies();
    }
  }
  q.forEach(handle);
  window._paq = { push: handle };
})();`;

// Microsoft Clarity (T-022): projekt i adres tagu z public/assets/js/clarity.js.
const CLARITY_TAG = 'https://www.clarity.ms/tag/zhlvuu1fed';
const jestClarity = (hostname) => hostname === 'clarity.ms' || hostname.endsWith('.clarity.ms') || hostname === 'c.bing.com';

// Atrapa tagu Clarity: przejmuje kolejkę window.clarity.q i zapisuje każde wywołanie także w sessionStorage,
// żeby wywołanie przy wycofaniu zgody było widoczne po przeładowaniu strony.
const CLARITY_MOCK_JS = `(function(){
  var q = (window.clarity && window.clarity.q) ? Array.prototype.slice.call(window.clarity.q) : [];
  var log = [];
  try { log = JSON.parse(sessionStorage.getItem('__revagy_clarity_log') || '[]'); } catch (e) {}
  function handle(args) {
    log.push(Array.prototype.slice.call(args));
    try { sessionStorage.setItem('__revagy_clarity_log', JSON.stringify(log)); } catch (e) {}
  }
  q.forEach(handle);
  window.clarity = function () { handle(arguments); };
  window.__clarity = log;
})();`;

// Atrapa Turnstile: build z prawdziwym PUBLIC_TURNSTILE_SITEKEY ładuje api.js z challenges.cloudflare.com,
// a test dymny nie wychodzi do internetu. Pełne zachowanie formularza sprawdza tools/test-formularz.cjs.
const TURNSTILE_MOCK_JS = `window.turnstile = {
  render: function () { return 'smoke-widget'; },
  execute: function () {}, reset: function () {}, remove: function () {},
  getResponse: function () { return ''; }, isExpired: function () { return false; }
};`;

async function newPage(browser, viewport, extra = {}, { enforceIsolation = false, allowHttpErrors = false } = {}) {
  const direct = (mapTo || enforceIsolation)
    ? { ignoreHTTPSErrors: true, proxy: { server: 'http://127.0.0.1:9', bypass: 'revagy.pl,www.revagy.pl,stats.revagy.pl,localhost,127.0.0.1' } }
    : {};
  const context = await browser.newContext({
    viewport,
    serviceWorkers: 'block',
    ...direct,
    ...extra,
  });
  // Zgoda marketingowa (piksel Meta, T-20261208-001): domyślnie „nie”, żeby baner marketingowy i piksel nie wchodziły
  // w scenariusze statystyk (także na produkcji z PUBLIC_META_PIXEL_ID). Piksel testuje tools/test-formularz.cjs.
  await context.addInitScript(() => {
    try { if (!localStorage.getItem('revagy-zgoda-marketing')) localStorage.setItem('revagy-zgoda-marketing', 'nie'); } catch { /* brak pamięci */ }
  });
  const page = await context.newPage();
  const log = { errors: [], failed: [], stats: [], clarity: [], blockedExternal: [] };

  page.on('pageerror', (e) => log.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push(`console: ${m.text()}`); });
  page.on('response', (r) => {
    if (allowHttpErrors) return;
    if (r.status() >= 400 && !r.url().includes('stats.revagy.pl')) {
      log.failed.push(`${r.status()} ${r.url()}`);
    }
  });

  // Atrapa Matomo + blokada wyjścia poza harness instalowana przed pierwszą nawigacją
  await context.route('**/*', (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
      return route.continue();
    }
    let parsed;
    try { parsed = new URL(reqUrl); } catch { return route.abort(); }

    if (parsed.hostname === 'stats.revagy.pl') {
      log.stats.push(reqUrl);
      if (parsed.pathname.endsWith('/matomo.js')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/javascript; charset=utf-8',
          body: MATOMO_MOCK_JS,
        });
      }
      return route.fulfill({ status: 204, body: '' });
    }

    if (jestClarity(parsed.hostname)) {
      log.clarity.push(reqUrl);
      if (reqUrl === CLARITY_TAG) {
        return route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: CLARITY_MOCK_JS });
      }
      return route.fulfill({ status: 204, body: '' });
    }

    if (parsed.hostname === 'challenges.cloudflare.com') {
      if (parsed.pathname.endsWith('/api.js')) {
        return route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: TURNSTILE_MOCK_JS });
      }
      return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!doctype html><html lang="pl"><title>Ochrona</title></html>' });
    }

    if (enforceIsolation && !ALLOWED_HOSTS.has(parsed.hostname)) {
      log.blockedExternal.push(reqUrl);
      return route.abort();
    }

    return route.continue();
  });

  return { context, page, log };
}

const PODGLADY = [
  { szer: 1280, viewport: { width: 1280, height: 800 }, extra: {} },
  { szer: 390, viewport: { width: 390, height: 844 }, extra: { hasTouch: true, isMobile: true } },
];

// Wąskie telefony dla strony głównej i podstron (etap 8, T-021): nagłówek, długie słowa i tabele nie mogą rozpychać strony.
// Geometria strony głównej względem bazy zostaje tylko dla PODGLADY (1280 i 390 px).
const WASKIE = [
  { szer: 393, viewport: { width: 393, height: 852 }, extra: { hasTouch: true, isMobile: true } },
  { szer: 375, viewport: { width: 375, height: 667 }, extra: { hasTouch: true, isMobile: true } },
];

/* Czekanie na warunek zamiast stałych pauz (#97, etap 2). Żadna z funkcji nie rzuca po upływie limitu: zwraca
   false, a asercja po niej pokazuje zastany stan. Stała pauza zostaje tylko tam, gdzie test sprawdza, że coś się NIE
   dzieje (brak żądania, panel się nie zamyka), i ma wtedy komentarz z powodem. */

// Warunek w przeglądarce (odpytywany w każdej klatce) prawdziwy przed upływem `limit` ms.
const czekajNa = (page, fn, arg, limit = 5000) => page.waitForFunction(fn, arg, { timeout: limit }).then(() => true, () => false);

// Warunek po stronie Node (np. licznik przechwyconych żądań w `log`) prawdziwy przed upływem `limit` ms.
async function czekajWNode(warunek, limit = 5000) {
  const koniec = Date.now() + limit;
  while (!warunek()) {
    if (Date.now() > koniec) return false;
    await new Promise((ok) => setTimeout(ok, 25));
  }
  return true;
}

// `n` klatek animacji: przeliczone style i układ, obserwatory (IntersectionObserver, ResizeObserver) po wywołaniu.
const poKlatkach = (page, n = 2) => page.evaluate((k) => new Promise((ok) => {
  let i = 0;
  const f = () => (++i >= k ? ok(true) : requestAnimationFrame(f));
  requestAnimationFrame(f);
}), n);

// Koniec skończonych animacji i przejść CSS (nieskończone, np. pasek integracji, są pomijane). Zaczyna po dwóch
// klatkach, żeby objąć przejście wywołane zmianą klasy tuż przed wywołaniem; `limit` chroni przed zawieszeniem.
const poAnimacjach = (page, limit = 3000) => page.evaluate((lim) => new Promise((ok) => {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const skonczone = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && Number.isFinite(a.effect.getComputedTiming().endTime));
    Promise.race([Promise.all(skonczone.map((a) => a.finished.catch(() => null))), new Promise((r) => setTimeout(r, lim))])
      .then(() => requestAnimationFrame(() => ok(true)));
  }));
}), limit);

// Po załadowaniu strony: kroje pisma wczytane, skrypty i obserwatory po pierwszych klatkach. Na koniec animacji
// wejścia nie czekamy (trwają ~1,3 s); test, który ich potrzebuje, woła poAnimacjach sam.
async function poZaladowaniu(page) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await poKlatkach(page);
}

/* Czeka, aż przewijanie strony się zatrzyma (#96): scrollY bez zmian przez `klatki` kolejnych klatek animacji
   (płynne przewijanie `scroll-behavior: smooth` trwa różnie długo zależnie od obciążenia maszyny). Zamiast sztywnej
   pauzy; zwraca false, gdy przewijanie nie ustało w `limit` klatek (asercja po nim pokaże stan). */
const poUstaniuPrzewijania = (page, { klatki = 5, limit = 900, sel = null } = {}) => page.evaluate(([k, lim, s]) => new Promise((ok) => {
  let ostatni = NaN;
  let stale = 0;
  let n = 0;
  const f = () => {
    const y = s ? document.querySelector(s).scrollLeft : window.scrollY;
    stale = y === ostatni ? stale + 1 : 0;
    ostatni = y;
    if (stale >= k) ok(true);
    else if (++n > lim) ok(false);
    else requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}), [klatki, limit, sel]);

const scrollTo = (page, sel, offset = 120) => page.evaluate(([s, o]) => {
  const el = document.querySelector(s);
  window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - o, behavior: 'instant' });
}, [sel, offset]);

/* Przycisk wstrzymania filmu pulpitu (T-045): wymiary celu, położenie w karcie .card-video, brak nachodzenia
   na tekst .card-copy.on-video i to, że w środku przycisku nic go nie przykrywa (stoi nad .card-video::after).
   Uruchamiane w przeglądarce; karta musi być w oknie. */
function pomiarPrzyciskuPulpituWPrzegladarce() {
  const b = document.querySelector('[data-video-pause="dashboard-video"]');
  const karta = b && b.closest('.card-video');
  const tekst = karta && karta.querySelector('.card-copy.on-video');
  if (!b || !karta || !tekst) return { jest: false };
  const r = b.getBoundingClientRect();
  const k = karta.getBoundingClientRect();
  const t = tekst.getBoundingClientRect();
  const traf = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return {
    jest: true,
    w: Math.round(r.width), h: Math.round(r.height),
    wKarcie: r.left >= k.left && r.right <= k.right && r.top >= k.top && r.bottom <= k.bottom,
    prawyGorny: r.left > k.left + k.width / 2 && r.bottom < k.top + k.height / 2,
    nadTekstem: r.bottom <= t.top || r.left >= t.right || r.right <= t.left,
    naWierzchu: Boolean(traf && (traf === b || b.contains(traf))),
  };
}
const pomiarPrzyciskuPulpituOk = (m) => m.jest && m.w >= 44 && m.h >= 44 && m.wKarcie && m.prawyGorny && m.nadTekstem && m.naWierzchu;


/* ---------- T-053 (D-064): pomiary nawigacji w przeglądarce (funkcje samowystarczalne dla page.evaluate) ---------- */
/** Liczba wierszy tekstu każdego widocznego elementu z selektora (łamanie etykiet do 2 linii). */
function wierszeTekstuWPrzegladarce(sel) {
  return [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((el) => {
    const gory = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.textContent.trim()) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const x of r.getClientRects()) if (x.width > 0 && !gory.some((g) => Math.abs(g - x.top) < 4)) gory.push(x.top);
    }
    return { tekst: el.textContent.replace(/\s+/g, ' ').trim(), wiersze: gory.length };
  });
}
/** Zamknięty pasek: szerokość okna, przepełnienie i prostokąty logo, „Konsultacja” i „Menu”. */
function pomiarPaskaWPrzegladarce() {
  const el = (s) => {
    const e = document.querySelector(s);
    if (!e || !e.getClientRects().length) return null;
    const r = e.getBoundingClientRect();
    return { l: Math.round(r.left * 10) / 10, r: Math.round(r.right * 10) / 10, t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), uciete: e.scrollWidth > e.clientWidth + 1 };
  };
  const d = document.documentElement;
  return { okno: window.innerWidth, klient: d.clientWidth, przewijanie: d.scrollWidth - d.clientWidth, wiersz: el('.header-row'), logo: el('.header-row > .logo'), kompakt: el('.cta-kompakt'), menu: el('.menu-toggle') };
}
/** Otwarta nakładka: semantyka, rozmiar, grupy, cele dotykowe, przycisk CTA w oknie, inert tła. */
function pomiarNakladkiWPrzegladarce() {
  const m = document.getElementById('menu-glowne');
  const r = m.getBoundingClientRect();
  const grupy = [...m.querySelectorAll('.nav-item')].map((g) => {
    const b = g.querySelector('button');
    const rb = b.getBoundingClientRect();
    return { etykieta: b.textContent.trim(), rozwinieta: b.getAttribute('aria-expanded'), aktywna: b.classList.contains('jest-aktywna'), h: Math.round(rb.height), lewo: Math.round(g.getBoundingClientRect().left) };
  });
  const linki = [...m.querySelectorAll('.main-nav a')].filter((a) => a.getClientRects().length).map((a) => Math.round(a.getBoundingClientRect().height));
  const cta = [...m.querySelectorAll('.menu-cta a')].map((a) => { const x = a.getBoundingClientRect(); return { tekst: a.textContent.trim(), t: Math.round(x.top), b: Math.round(x.bottom), w: Math.round(x.width), h: Math.round(x.height) }; });
  const zamknij = m.querySelector('.menu-zamknij').getBoundingClientRect();
  const inert = (s) => { const e = document.querySelector(s); return e ? e.inert : null; };
  const d = document.documentElement;
  return {
    rola: m.getAttribute('role'), modal: m.getAttribute('aria-modal'), etykieta: m.getAttribute('aria-label'),
    pokrywa: Math.round(r.top) <= 0 && Math.round(r.left) <= 0 && Math.round(r.right) >= window.innerWidth && Math.round(r.bottom) >= window.innerHeight,
    okno: { w: window.innerWidth, h: window.innerHeight }, grupy, linkiMin: Math.min(...linki), cta,
    zamknij: { w: Math.round(zamknij.width), h: Math.round(zamknij.height) },
    przewijanie: d.scrollWidth - d.clientWidth, przewijanieMenu: m.scrollWidth - m.clientWidth,
    fokusWMenu: m.contains(document.activeElement), fokus: (document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').trim().slice(0, 40)),
    inert: { main: inert('main'), footer: inert('body > footer'), skip: inert('.skip'), okruszki: inert('.okruszki'), baner: inert('.consent') },
    aktualna: Boolean(m.querySelector('.main-nav a[aria-current="page"]')),
  };
}

if (require.main === module) (async () => {
  let harness = null;
  let expectedHarnessRoot = localHarnessArg ? fs.realpathSync(path.resolve(localHarnessArg.slice('--local-harness='.length))) : null;

  const repoRoot = path.join(__dirname, '..');
  const podstrony = wczytajPodstrony(path.join(__dirname, 'podstrony.json'));
  let baza = null;
  let bazaPomin = '';
  let bladBazy = '';
  if (serveArg) {
    // Wskazana, a niedostępna baza to błąd testu, nie pominięcie (T-03). Wynik zapisujemy, a check() wywołujemy
    // po uruchomieniu przeglądarki, razem z pozostałymi kontrolami.
    try {
      baza = wczytajBaze({ repoRoot, log: (m) => console.log(`baza: ${m}`) });
    } catch (e) {
      bladBazy = e.message;
    }
    const distIndex = path.join(path.resolve(serveArg.slice('--serve='.length)), 'index.html');
    if (bladBazy) bazaPomin = `wczytanie bazy nie powiodło się: ${bladBazy}`;
    else if (!baza && !bazaPomin) bazaPomin = 'brak bazy (REVAGY_BAZA_DIST albo REVAGY_BAZA_PLIK; build bazy: node tools/zbuduj-baze.cjs origin/main --wyjscie=<katalog>)';
    else if (baza && fs.existsSync(distIndex) && fs.readFileSync(distIndex, 'utf8') === baza.html) bazaPomin = `baza (${baza.zrodlo}) jest identyczna z bieżącą stroną główną`;
    if (bazaPomin) baza = null;
    harness = await startLocalHarness(serveArg.slice('--serve='.length), { bazaHtml: baza ? baza.html : null });
    baseArg = harness.tlsBase;
    mapTo = '127.0.0.1';
    expectedHarnessRoot = harness.rootDir;
  }

  const base = (baseArg || 'http://localhost:8000').replace(/\/$/, '');
  const baseUrl = new URL(base);
  const host = baseUrl.hostname;
  const production = ['revagy.pl', 'www.revagy.pl'].includes(host);
  const isLocalHarness = Boolean(harness || expectedHarnessRoot);
  const enforceIsolation = Boolean(mapTo || isLocalHarness);

  const launchArgs = [];
  if (mapTo) {
    launchArgs.push(`--host-resolver-rules=MAP revagy.pl ${mapTo}, MAP www.revagy.pl ${mapTo}, MAP stats.revagy.pl ${mapTo}`);
  }
  // Playwright ładowany dopiero tutaj, żeby startLocalHarness dało się testować bez niego (tools/tests/).
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ args: launchArgs });

  try {
    /* ---------- 1. Komputer: brak decyzji + odmowa + przeładowanie + desktop UI ---------- */
    await sekcja('1', 'Komputer: brak decyzji + odmowa + przeładowanie + desktop UI', async () => {
      {
        const { context, page, log } = await newPage(browser, { width: 1440, height: 900 }, {}, { enforceIsolation });
        const res = await page.goto(`${base}/`, { waitUntil: 'load' });
        await poZaladowaniu(page);

        if (isLocalHarness) {
          const hdrs = res.headers();
          check('harness: jawny niepubliczny port (nie 443)', baseUrl.port !== '' && baseUrl.port !== '443', `port=${baseUrl.port}`);
          check('harness: marker lokalnego artefaktu X-Revagy-Local-Harness zgodny', hdrs['x-revagy-local-harness'] === expectedHarnessRoot, `${hdrs['x-revagy-local-harness']} vs ${expectedHarnessRoot}`);
        }

        check('strona główna odpowiada 200', res.status() === 200, String(res.status()));
        check('tytuł zawiera REVAGY', (await page.title()).includes('REVAGY'));
        check('baner zgody widoczny przy pierwszej wizycie', await page.locator('.consent').isVisible());
        // T-024: baner mówi, że statystyki trafiają także do Microsoft Clarity.
        const tekstBanera = (await page.locator('.consent').textContent()).replace(/\s+/g, ' ');
        check('baner zgody wymienia Microsoft Clarity i nie mówi, że dane zostają na naszym serwerze',
          tekstBanera.includes('Microsoft Clarity') && !tekstBanera.includes('zostają na naszym serwerze'), tekstBanera);
        const ld = await page.evaluate(() => {
          const el = document.querySelectorAll('script[type="application/ld+json"]');
          if (el.length !== 1) return { n: el.length };
          try { return { n: el.length, data: JSON.parse(el[0].textContent) }; } catch (e) { return { n: el.length, err: String(e) }; }
        });
        const ldOrg = ld.data && (ld.data['@graph'] || []).find((x) => x['@type'] === 'Organization');
        check('dane strukturalne: 1 blok JSON-LD z Organization REVAGY i profilem LinkedIn',
          ld.n === 1 && ldOrg && ldOrg.name === 'REVAGY' && (ldOrg.sameAs || []).includes('https://www.linkedin.com/company/revagy/'),
          JSON.stringify({ n: ld.n, err: ld.err, org: ldOrg && ldOrg.name }));
        check('formularz kontaktowy w sekcji #kontakt (gdy build ma klucz Turnstile)',
          await page.evaluate(() => {
            const f = document.querySelector('#kontakt #kontakt-form');
            return f ? f.getAttribute('action') === '/api/kontakt' && f.dataset.noticeVersion === 'revagy-2026-11-v1' : !document.querySelector('script[src*="kontakt.js"]');
          }));
        check('adres kanoniczny to https://revagy.pl/', (await page.getAttribute('link[rel=canonical]', 'href')) === 'https://revagy.pl/');

        await page.click('.nav-item >> nth=0 >> .nav-link');
        check('menu rozwijane otwiera się kliknięciem', await page.evaluate(() => document.querySelector('.nav-item').classList.contains('is-open')));
        await page.keyboard.press('Escape');
        check('menu zamyka się klawiszem Esc', await page.evaluate(() => !document.querySelector('.nav-item').classList.contains('is-open')));
        await page.mouse.move(700, 600);

        await page.focus('.nav-item >> nth=1 >> .nav-link');
        await page.keyboard.press('Enter');
        check('menu drugie otwiera się klawiszem Enter', await page.evaluate(() => document.querySelectorAll('.nav-item')[1].classList.contains('is-open')));
        await page.keyboard.press('Escape');

        await scrollTo(page, '#kalkulator');
        await page.fill('#calc-people', '20');
        await page.fill('#calc-hours', '10');
        await page.fill('#calc-rate', '100');
        await page.click('label[for="share-80"]');
        await czekajNa(page, () => ['res-hours', 'res-year', 'res-fte'].map((id) => document.getElementById(id).textContent.replace(/\s/g, '')).join('|') === '693|831000|4,3');
        const calc = await page.evaluate(() => ['res-hours', 'res-year', 'res-fte'].map((id) => document.getElementById(id).textContent.replace(/\s/g, '')));
        check('kalkulator liczy zgodnie ze wzorem (693 h, 831 000 zł, 4,3 etatu)', calc.join('|') === '693|831000|4,3', calc.join('|'));

        await page.evaluate(() => {
          const s = document.querySelectorAll('.story-step')[2];
          window.scrollTo({ top: window.scrollY + s.getBoundingClientRect().top - 250, behavior: 'instant' });
        });
        await czekajNa(page, () => document.querySelectorAll('.pane')[2].classList.contains('is-active'));
        const story = await page.evaluate(() => ({
          pane: [...document.querySelectorAll('.pane')].findIndex((p) => p.classList.contains('is-active')),
          top: Math.round(document.querySelector('.story-stage').getBoundingClientRect().top),
        }));
        check('sekcja procesu: przyklejony ekran pokazuje krok 3', story.pane === 2 && story.top > 60 && story.top < 400, JSON.stringify(story));

        await scrollTo(page, '#zastosowania');
        await poKlatkach(page);
        const before = await page.evaluate(() => document.querySelector('[data-carousel]').scrollLeft);
        await page.click('[data-car-next]');
        await czekajNa(page, (x) => document.querySelector('[data-carousel]').scrollLeft > x + 200, before);
        await poUstaniuPrzewijania(page, { sel: '[data-carousel]' });
        const afterArrow = await page.evaluate(() => document.querySelector('[data-carousel]').scrollLeft);
        check('karuzela przewija się strzałką', afterArrow > before + 200);
        await page.locator('[data-carousel]').focus();
        await page.keyboard.press('ArrowLeft');
        await czekajNa(page, (x) => document.querySelector('[data-carousel]').scrollLeft < x - 100, afterArrow);
        await poUstaniuPrzewijania(page, { sel: '[data-carousel]' });
        check('karuzela obsługuje klawiaturę (ArrowLeft)', (await page.evaluate(() => document.querySelector('[data-carousel]').scrollLeft)) < afterArrow - 100);
        // #115: przerwane przeciąganie myszą (pointercancel, np. puszczenie przycisku poza oknem) nie zostawia karuzeli „przyklejonej”
        {
          const r = await page.evaluate(() => { const b = document.querySelector('[data-carousel]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
          await page.mouse.move(r.x, r.y);
          await page.mouse.down();
          await page.mouse.move(r.x - 80, r.y, { steps: 4 });
          const wTrakcie = await page.evaluate(() => document.querySelector('[data-carousel]').classList.contains('is-drag'));
          await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'mouse' })));
          const poPrzerwaniu = await page.evaluate(() => document.querySelector('[data-carousel]').classList.contains('is-drag'));
          await page.mouse.up();
          check('karuzela: przerwane przeciąganie kończy tryb przeciągania (#115)', wTrakcie && !poPrzerwaniu, JSON.stringify({ wTrakcie, poPrzerwaniu }));
          await poUstaniuPrzewijania(page, { sel: '[data-carousel]' });
        }
        check('pasek integracji jest zapętlony', await page.evaluate(() => document.querySelector('[data-marquee]').children.length === 22));
        const marqueeStan = await page.evaluate(() => {
          const rows = [...document.querySelectorAll('[data-marquee]')];
          return rows.length === 2 && rows.every((r) => {
            const shift = r.style.getPropertyValue('--marquee-shift').trim();
            const items = [...r.children];
            if (items.length !== 22 || !/^-\d+(\.\d+)?px$/.test(shift)) return false;
            const dist = items[0].getBoundingClientRect().left - items[11].getBoundingClientRect().left;
            const odlegloscZgodna = Math.abs(parseFloat(shift) - dist) < 0.5;
            const koloryZgodne = items.slice(0, 11).every((li, i) => getComputedStyle(li).backgroundColor === getComputedStyle(items[i + 11]).backgroundColor);
            return odlegloscZgodna && koloryZgodne;
          });
        });
        check('pasek integracji: --marquee-shift równe rzeczywistej odległości do pierwszego klonu i zgodne kolory pigułek', marqueeStan);

        // Film w hero ma własny przycisk wstrzymania (D-046): zmienia się tylko aria-pressed, nazwa zostaje.
        await page.evaluate(() => window.scrollTo(0, 0));
        await czekajNa(page, () => { const v = document.getElementById('hero-video'); return Boolean(v && !v.paused); });
        const heroPrzed = await page.evaluate(() => { const v = document.getElementById('hero-video'); const b = document.querySelector('[data-video-pause="hero-video"]'); return { jest: Boolean(v && b), paused: v ? v.paused : null, pressed: b ? b.getAttribute('aria-pressed') : null }; });
        await page.click('[data-video-pause="hero-video"]');
        await czekajNa(page, () => document.getElementById('hero-video').paused && document.querySelector('[data-video-pause="hero-video"]').getAttribute('aria-pressed') === 'true');
        const heroPauza = await page.evaluate(() => { const v = document.getElementById('hero-video'); const b = document.querySelector('[data-video-pause="hero-video"]'); return { paused: v.paused, pressed: b.getAttribute('aria-pressed'), label: b.getAttribute('aria-label') }; });
        await page.click('[data-video-pause="hero-video"]');
        await czekajNa(page, () => !document.getElementById('hero-video').paused && document.querySelector('[data-video-pause="hero-video"]').getAttribute('aria-pressed') === 'false');
        const heroWznowienie = await page.evaluate(() => { const v = document.getElementById('hero-video'); const b = document.querySelector('[data-video-pause="hero-video"]'); return { paused: v.paused, pressed: b.getAttribute('aria-pressed') }; });
        check('film w hero: przycisk wstrzymuje i wznawia, zmienia się tylko aria-pressed',
          heroPrzed.jest && heroPrzed.paused === false && heroPrzed.pressed === 'false'
          && heroPauza.paused === true && heroPauza.pressed === 'true' && heroPauza.label === 'Wstrzymaj film w tle'
          && heroWznowienie.paused === false && heroWznowienie.pressed === 'false',
          JSON.stringify({ heroPrzed, heroPauza, heroWznowienie }));
        // Film pulpitu w sekcji „Możliwości” ma własny przycisk wstrzymania (T-045, WCAG 2.2.2): ten sam handler
        // data-video-pause, stała nazwa, zmienia się tylko aria-pressed.
        await scrollTo(page, '.card-video', 200);
        await czekajNa(page, () => { const v = document.getElementById('dashboard-video'); return Boolean(v && !v.paused); }, null, 8000);
        await poAnimacjach(page);
        const stanPulpitu = () => page.evaluate(() => {
          const v = document.getElementById('dashboard-video');
          const b = document.querySelector('[data-video-pause="dashboard-video"]');
          return { jest: Boolean(v && b), paused: v ? v.paused : null, pressed: b ? b.getAttribute('aria-pressed') : null, label: b ? b.getAttribute('aria-label') : null };
        });
        const pulpitPrzed = await stanPulpitu();
        const pulpitMiejsce = await page.evaluate(pomiarPrzyciskuPulpituWPrzegladarce);
        await page.click('[data-video-pause="dashboard-video"]');
        await czekajNa(page, () => document.getElementById('dashboard-video').paused && document.querySelector('[data-video-pause="dashboard-video"]').getAttribute('aria-pressed') === 'true');
        const pulpitPauza = await stanPulpitu();
        await page.click('[data-video-pause="dashboard-video"]');
        await czekajNa(page, () => !document.getElementById('dashboard-video').paused && document.querySelector('[data-video-pause="dashboard-video"]').getAttribute('aria-pressed') === 'false');
        const pulpitWznowienie = await stanPulpitu();
        check('film pulpitu: przycisk wstrzymuje (aria-pressed="true") i wznawia (aria-pressed="false"), nazwa „Wstrzymaj film pulpitu” bez zmian',
          pulpitPrzed.jest && pulpitPrzed.paused === false && pulpitPrzed.pressed === 'false'
          && pulpitPauza.paused === true && pulpitPauza.pressed === 'true' && pulpitPauza.label === 'Wstrzymaj film pulpitu'
          && pulpitWznowienie.paused === false && pulpitWznowienie.pressed === 'false' && pulpitWznowienie.label === 'Wstrzymaj film pulpitu',
          JSON.stringify({ pulpitPrzed, pulpitPauza, pulpitWznowienie }));
        check('film pulpitu (1440): przycisk ≥ 44×44 px w prawym górnym rogu karty, na wierzchu, nie zachodzi na tekst karty',
          pomiarPrzyciskuPulpituOk(pulpitMiejsce), JSON.stringify(pulpitMiejsce));
        // Dojście klawiszem Tab (Shift+Tab i z powrotem), żeby przeglądarka pokazała :focus-visible jak przy klawiaturze.
        await page.focus('[data-video-pause="dashboard-video"]');
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        const fokusPulpitu = await page.evaluate(() => {
          const b = document.querySelector('[data-video-pause="dashboard-video"]');
          const cs = getComputedStyle(b);
          return { aktywny: document.activeElement === b, widoczny: b.matches(':focus-visible'), styl: cs.outlineStyle, szer: cs.outlineWidth };
        });
        check('film pulpitu: przycisk osiągalny klawiszem Tab i ma widoczny obrys fokusu (:focus-visible)',
          fokusPulpitu.aktywny && fokusPulpitu.widoczny && fokusPulpitu.styl !== 'none' && parseFloat(fokusPulpitu.szer) >= 2, JSON.stringify(fokusPulpitu));
        await page.evaluate(() => document.activeElement && document.activeElement.blur());
        await page.evaluate(() => window.scrollTo(0, 0));
        await poKlatkach(page);
        // Baner zgody a „Ustawienia prywatności” (S-11). Gdy baner już stoi (pierwsza wizyta), klik przenosi do niego fokus
        // i niczego nie zamyka. Gdy banera nie ma, klik go otwiera z fokusem, a Escape zamyka i oddaje fokus przyciskowi.
        const banerFokus = await page.evaluate(() => {
          const przycisk = document.querySelector('[data-consent-open]');
          if (!przycisk) return { jest: false };
          const bylOtwarty = Boolean(document.querySelector('.consent'));
          przycisk.focus();
          przycisk.click();
          const baner = document.querySelector('.consent');
          const wBanerze = Boolean(baner) && document.activeElement === baner;
          if (bylOtwarty) return { jest: true, bylOtwarty, wBanerze, ok: wBanerze && Boolean(document.querySelector('.consent')) };
          baner.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          const zamkniety = !document.querySelector('.consent');
          const fokusWrocil = document.activeElement === przycisk;
          return { jest: true, bylOtwarty, wBanerze, zamkniety, fokusWrocil, ok: wBanerze && zamkniety && fokusWrocil };
        });
        check('baner zgody: „Ustawienia prywatności” przenoszą fokus do banera', banerFokus.jest && banerFokus.ok, JSON.stringify(banerFokus));

        await scrollTo(page, '#film');
        await czekajNa(page, () => { const v = [...document.querySelectorAll('video')]; const m = document.querySelector('[data-main-video]'); return v.length === 3 && v.every((x) => /\.(webm|mp4)$/.test(x.currentSrc.split('?')[0])) && Boolean(m && !m.paused && m.readyState >= 2); }, null, 8000);
        const videos = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => ({ src: v.currentSrc.split('/').pop().split('?')[0], ready: v.readyState })));
        check('3 filmy mają wybrane źródło', videos.length === 3 && videos.every((v) => /\.(webm|mp4)$/.test(v.src)), JSON.stringify(videos));
        check('film z agentem odtwarza się w kadrze', await page.evaluate(() => { const v = document.querySelector('[data-main-video]'); return !v.paused && v.readyState >= 2; }));
        await page.click('[data-video-toggle]');
        await czekajNa(page, () => document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'true');
        const pausedAfterToggle = await page.evaluate(() => document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'true');
        const ariaPauza = await page.evaluate(() => { const b = document.querySelector('[data-video-toggle]'); return { label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed') }; });
        await page.click('[data-video-toggle]');
        await czekajNa(page, () => !document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'false');
        const playingAfterToggle = await page.evaluate(() => !document.querySelector('[data-main-video]').paused);
        const ariaWznowienie = await page.evaluate(() => { const b = document.querySelector('[data-video-toggle]'); return { label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed') }; });
        check('przycisk pauzy/wznowienia filmu działa', pausedAfterToggle && playingAfterToggle);
        // T-023: stała nazwa dostępna, stan niesie tylko aria-pressed.
        check('przycisk filmu: nazwa „Wstrzymaj film” bez zmian, aria-pressed true po wstrzymaniu i false po wznowieniu',
          ariaPauza.label === 'Wstrzymaj film' && ariaPauza.pressed === 'true'
          && ariaWznowienie.label === 'Wstrzymaj film' && ariaWznowienie.pressed === 'false',
          JSON.stringify({ ariaPauza, ariaWznowienie }));

        await scrollTo(page, '#pakiety');
        await page.click('button[data-mode="opieka"]');
        check('przełącznik pakietów zmienia zakres', await page.evaluate(() => getComputedStyle(document.querySelector('.m-projekt')).display === 'none' && getComputedStyle(document.querySelector('.m-opieka')).display !== 'none'));

        await scrollTo(page, '#faq');
        await page.click('#qb-3');
        await czekajNa(page, () => document.querySelector('#qa-3').getBoundingClientRect().height > 40);
        check('FAQ rozwija odpowiedź', await page.evaluate(() => document.querySelector('#qa-3').getBoundingClientRect().height > 40));

        await scrollTo(page, '#kontakt');
        const mail = await page.getAttribute('.cta-mail', 'href');
        check('kontakt prowadzi na kontakt@revagy.pl', mail.startsWith('mailto:kontakt@revagy.pl'), mail);
        await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
        await page.click('[data-copy]');
        await czekajNa(page, () => /Skopiowano|kontakt@revagy\.pl/.test(document.querySelector('[data-copy-msg]').textContent));
        check('„Kopiuj adres” potwierdza skopiowanie lub pokazuje adres', /Skopiowano|kontakt@revagy\.pl/.test(await page.textContent('[data-copy-msg]')));
        check('stopka zawiera NIP 7441749535', (await page.textContent('.footer-legal')).includes('7441749535'));
        // #130: pole dotyku linków stopki i „Kopiuj adres” co najmniej 24 px wysokości (WCAG 2.5.8; było 23 px).
        const cele = await page.evaluate(() => [...document.querySelectorAll('.site-footer nav a'), document.querySelector('.form-msg [data-copy]')]
          .filter(Boolean).map((el) => ({ t: el.textContent.trim(), h: Math.round(el.getBoundingClientRect().height * 10) / 10 })));
        const niskie = cele.filter((c) => c.h < 24);
        check(`cele dotykowe: ${cele.length} linków stopki i „Kopiuj adres” ≥ 24 px wysokości (#130)`, cele.length > 10 && niskie.length === 0, JSON.stringify(niskie.slice(0, 5)));

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        check('brak przewijania w poziomie (1440 px)', overflow === 0, String(overflow));
        const cookies = await context.cookies();
        check('bez decyzji: zero ciasteczek i zero żądań do statystyk', cookies.length === 0 && log.stats.length === 0, `ciasteczka=${cookies.length} żądania=${log.stats.length}`);
        const clarityBezZgody = await page.evaluate(() => ({
          znacznik: Boolean(document.querySelector('script[src*="assets/js/clarity.js"]')),
          tag: document.querySelectorAll('script[src*="clarity.ms"]').length,
          fn: typeof window.clarity,
        }));
        check('bez decyzji: clarity.js jest na stronie, ale zero żądań do clarity.ms i brak tagu Clarity',
          clarityBezZgody.znacznik && clarityBezZgody.tag === 0 && clarityBezZgody.fn === 'undefined' && log.clarity.length === 0,
          JSON.stringify({ ...clarityBezZgody, zadania: log.clarity }));

        // Odmowa zgody
        await page.click('[data-consent="nie"]');
        await page.click('.menu-cta a[href="/#kalkulator"]');
        await czekajNa(page, () => localStorage.getItem('revagy-zgoda-analityka') === 'nie' && !document.querySelector('.consent'));
        const stored = await page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka'));
        check('odmowa: baner znika, decyzja zapisana, statystyki milczą', stored === 'nie' && !(await page.locator('.consent').count()) && log.stats.length === 0, `zapis=${stored} żądania=${log.stats.length}`);

        // Przeładowanie po odmowie
        await page.reload({ waitUntil: 'load' });
        await poZaladowaniu(page);
        const storedReload = await page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka'));
        const cookiesReload = await context.cookies();
        check('odmowa po przeładowaniu: baner nie wraca, 0 żądań i 0 ciasteczek', storedReload === 'nie' && (await page.locator('.consent').count()) === 0 && log.stats.length === 0 && cookiesReload.length === 0);
        check('odmowa: zero żądań do clarity.ms (także po przeładowaniu)', log.clarity.length === 0 && (await page.locator('script[src*="clarity.ms"]').count()) === 0, log.clarity.join(' | '));

        check('brak błędów JS i naruszeń CSP', log.errors.length === 0, log.errors.join(' | '));
        check('brak nieudanych żądań', log.failed.length === 0 && log.blockedExternal.length === 0, [...log.failed, ...log.blockedExternal].join(' | '));
        await context.close();
      }
    });

    /* ---------- 2. Komputer: zgoda, zdarzenia, zapamiętana zgoda po reloadzie i wycofanie ---------- */
    await sekcja('2', 'Komputer: zgoda, zdarzenia, zapamiętana zgoda po reloadzie i wycofanie', async () => {
      {
        const { context, page, log } = await newPage(browser, { width: 1440, height: 900 }, {}, { enforceIsolation });
        await page.goto(`${base}/`, { waitUntil: 'load' });
        await zgodaNaStatystyki(page);
        // Po zgodzie czekamy na pierwsze wywołanie trackera; poza produkcją sprawdzamy brak ładowania, więc zostaje stała pauza.
        if (production) await czekajNa(page, () => (window.__wyslane || []).some((c) => c[0] === 'trackPageView'));
        else await page.waitForTimeout(800);
        await page.click('.hero-cta .btn-light');
        await scrollTo(page, '#kalkulator');
        await poKlatkach(page);
        await page.fill('#calc-people', '15');
        await page.dispatchEvent('#calc-people', 'input');
        // Debounce 2000 ms w analytics.js: na produkcji czekamy na samo zdarzenie, poza nią (brak trackera) stała pauza.
        if (production) await czekajNa(page, () => (window.__wyslane || []).some((c) => c[1] === 'Kalkulator' && c[2] === 'Ustawienia'), null, 6000);
        else await page.waitForTimeout(2300);
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
        await poKlatkach(page, 3);
        await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
        await poKlatkach(page);

        const paq = await page.evaluate(() => (window.__wyslane || (Array.isArray(window._paq) ? window._paq : [])).map((c) => c.slice(0, 4).join(' › ')));

        if (production) {
          const matomoReqs = log.stats.filter((u) => u.endsWith('/matomo.js'));
          const matomoScripts = await page.locator('script[src*="matomo.js"]').count();
          check('zgoda: dokładnie jedno ładowanie matomo.js', matomoReqs.length === 1 && matomoScripts === 1, `reqs=${matomoReqs.length} scripts=${matomoScripts}`);
          check('zgoda: dokładnie jeden trackPageView na ładowanie', paq.filter((c) => c.startsWith('trackPageView')).length === 1, paq.filter((c) => c.startsWith('trackPageView')).join(' | '));
          check('zgoda: zapisane kliknięcie w przycisk hero', paq.some((c) => c.startsWith('trackEvent › Klik › hero')), paq.filter((c) => c.includes('Klik')).join(' | '));
          check('zgoda: zapisany widok sekcji i głębokość przewinięcia', paq.some((c) => c.includes('Sekcja › Widok')) && paq.some((c) => c.includes('Przewinięcie')), `${paq.length} wywołań`);
          check('zgoda: zapisane ustawienia kalkulatora i czas sekcji', paq.some((c) => c.includes('Kalkulator › Ustawienia')) && paq.some((c) => c.includes('Sekcja › Czas w kadrze (s)')), paq.filter((c) => c.includes('Kalkulator') || c.includes('Czas w kadrze')).join(' | '));
          check('zgoda: adres trackera i identyfikator strony', paq.includes('setTrackerUrl › https://stats.revagy.pl/matomo.php') && paq.includes('setSiteId › 1'));
          const clarityZgoda = await page.evaluate(() => ({
            tagi: [...document.querySelectorAll('script[src*="clarity.ms"]')].map((x) => x.src),
            wywolania: window.__clarity || [],
          }));
          check('zgoda: tag Clarity wstawiony dokładnie raz i pobrany z www.clarity.ms',
            clarityZgoda.tagi.length === 1 && clarityZgoda.tagi[0] === CLARITY_TAG && log.clarity.filter((u) => u === CLARITY_TAG).length === 1,
            JSON.stringify({ tagi: clarityZgoda.tagi, zadania: log.clarity }));
          check('zgoda: Clarity dostaje sygnał zgody analitycznej (consentv2, bez zgody reklamowej)',
            clarityZgoda.wywolania.some((c) => c[0] === 'consentv2' && c[1] && c[1].analytics_Storage === 'granted' && c[1].ad_Storage === 'denied'),
            JSON.stringify(clarityZgoda.wywolania));

          // #113: po powrocie na kartę sekcja, która cały czas jest w kadrze, znowu nalicza czas
          // Sekcja kalkulatora wypełnia kadr (próg 0,3), więc jest „w kadrze” przez cały test i IntersectionObserver
          // nie wysyła dla niej nowych zdarzeń. Kolejność: powrót (start pomiaru) → ukrycie (zamknięcie pomiaru)
          // → powrót → 1,3 s → ukrycie. Bez poprawki drugi powrót nie startuje pomiaru i ostatnie ukrycie nic nie wysyła.
          await scrollTo(page, '#kalkulator');
          await poKlatkach(page);
          const czasyKalkulatora = async () => (await page.evaluate(() => (window.__wyslane || []).map((c) => c.slice(0, 4).join(' › '))))
            .filter((c) => c.includes('Czas w kadrze') && c.includes('kalkulator')).length;
          await page.evaluate(() => {
            window.__ustawWidocznosc = (ukryta) => {
              Object.defineProperty(document, 'hidden', { configurable: true, get: () => ukryta });
              Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (ukryta ? 'hidden' : 'visible') });
              document.dispatchEvent(new Event('visibilitychange'));
            };
            window.__ustawWidocznosc(false);
          });
          await page.waitForTimeout(300); // celowo: czas w kadrze liczony w sekundach (#113)
          await page.evaluate(() => { window.__ustawWidocznosc(true); window.__ustawWidocznosc(false); });
          const przedPowrotem = await czasyKalkulatora();
          await page.waitForTimeout(1300); // celowo: ≥ 1 s w kadrze, inaczej analytics.js nic nie wysyła
          await page.evaluate(() => { window.__ustawWidocznosc(true); window.__ustawWidocznosc(false); delete document.hidden; delete document.visibilityState; });
          const poPowrocie = await czasyKalkulatora();
          check('zgoda: po powrocie na kartę czas w kadrze liczy się dalej (#113)', poPowrocie > przedPowrotem, `kalkulator: przed=${przedPowrotem} po=${poPowrocie}`);

          // Zapamiętana zgoda po reloadzie
          log.stats.length = 0;
          log.clarity.length = 0;
          await page.evaluate(() => { sessionStorage.removeItem('__revagy_paq_log'); sessionStorage.removeItem('__revagy_clarity_log'); });
          await page.reload({ waitUntil: 'load' });
          await czekajWNode(() => log.clarity.length >= 1 && log.stats.some((u) => u.endsWith('/matomo.js')));
          await czekajNa(page, () => (window.__wyslane || []).some((c) => c[0] === 'trackPageView'));
          check('zapamiętana zgoda: tag Clarity wstawiony ponownie dokładnie raz',
            (await page.locator('script[src*="clarity.ms"]').count()) === 1 && log.clarity.filter((u) => u === CLARITY_TAG).length === 1,
            log.clarity.join(' | '));
          const paqAfterReload = await page.evaluate(() => (window.__wyslane || []).map((c) => c.slice(0, 4).join(' › ')));
          const matomoScriptsReload = await page.locator('script[src*="matomo.js"]').count();
          check('zapamiętana zgoda: brak ponownego banera i brak podwójnej inicjalizacji',
            (await page.locator('.consent').count()) === 0 &&
            log.stats.filter((u) => u.endsWith('/matomo.js')).length === 1 &&
            matomoScriptsReload === 1 &&
            paqAfterReload.filter((c) => c.startsWith('trackPageView')).length === 1,
            `reqs=${log.stats.length} scripts=${matomoScriptsReload}`);

          // Ciasteczka testowe ustawione przed wycofaniem
          const cookiesBeforeWithdraw = (await context.cookies()).filter((c) => c.name.startsWith('_pk_'));
          check('zgoda: ciasteczka _pk_* obecne przed wycofaniem', cookiesBeforeWithdraw.length >= 2, cookiesBeforeWithdraw.map((c) => c.name).join(','));

          // #112: ciasteczka Clarity (zapisane jak przez tag: domena nadrzędna i sam host) znikają po wycofaniu zgody
          const hostCiastek = new URL(page.url()).hostname;
          await context.addCookies([
            { name: '_clck', value: 'test', domain: `.${hostCiastek}`, path: '/', expires: Math.floor(Date.now() / 1000) + 86400 },
            { name: '_clsk', value: 'test', domain: hostCiastek, path: '/', expires: Math.floor(Date.now() / 1000) + 3600 },
          ]);
          // Wycofanie zgody przez Ustawienia prywatności w stopce
          await page.click('footer [data-consent-open]');
          check('po decyzji można otworzyć Ustawienia prywatności ze stopki', await page.locator('.consent').isVisible());
          log.stats.length = 0;
          log.clarity.length = 0;
          await Promise.all([
            page.waitForNavigation({ waitUntil: 'load' }),
            page.click('[data-consent="nie"]'),
          ]);
          await poZaladowaniu(page);
          const afterWithdraw = await page.evaluate(() => ({
            choice: localStorage.getItem('revagy-zgoda-analityka'),
            deleteCalled: sessionStorage.getItem('__revagy_delete_cookies_called'),
          }));
          const pkAfterWithdraw = (await context.cookies()).filter((c) => c.name.startsWith('_pk_'));
          check('wycofanie zgody: kod strony wywołał deleteCookies, symulacja Matomo usunęła _pk_*, brak żądań po przeładowaniu',
            afterWithdraw.choice === 'nie' &&
            afterWithdraw.deleteCalled === '1' &&
            pkAfterWithdraw.length === 0 &&
            log.stats.length === 0 &&
            (await page.locator('.consent').count()) === 0,
            JSON.stringify({ afterWithdraw, pkLen: pkAfterWithdraw.length, statsReqs: log.stats.length }));
          const clarityPoWycofaniu = await page.evaluate(() => ({
            wywolania: JSON.parse(sessionStorage.getItem('__revagy_clarity_log') || '[]'),
            tagi: document.querySelectorAll('script[src*="clarity.ms"]').length,
          }));
          const clarityCiastka = (await context.cookies()).filter((c) => c.name === '_clck' || c.name === '_clsk');
          check('wycofanie zgody: ciasteczka Clarity _clck i _clsk usunięte (#112)', clarityCiastka.length === 0,
            clarityCiastka.map((c) => `${c.name}@${c.domain}`).join(','));
          check('wycofanie zgody: wywołane clarity("consent", false), po przeładowaniu zero żądań do clarity.ms',
            clarityPoWycofaniu.wywolania.some((c) => c[0] === 'consent' && c[1] === false) && clarityPoWycofaniu.tagi === 0 && log.clarity.length === 0,
            JSON.stringify({ ...clarityPoWycofaniu, zadania: log.clarity }));
        } else {
          check('poza domeną produkcyjną tracker się nie ładuje mimo zgody', log.stats.length === 0 && paq.length === 0, `żądania=${log.stats.length} paq=${paq.length}`);
          check('poza domeną produkcyjną Clarity się nie ładuje mimo zgody', log.clarity.length === 0, log.clarity.join(' | '));
        }

        check('zgoda: brak błędów JS i naruszeń CSP', log.errors.length === 0, log.errors.join(' | '));
        await context.close();
      }

      await sprawdzPomiarWiedzy({ browser, newPage, base, enforceIsolation, isLocalHarness, production, check, skip });
    });

    /* ---------- 3. Host poza revagy.pl / www.revagy.pl (gdy uruchomiono --serve) ---------- */
    await sekcja('3', 'Host poza revagy.pl / www.revagy.pl (gdy uruchomiono --serve)', async () => {
      if (harness) {
        const { context, page, log } = await newPage(browser, { width: 1280, height: 800 }, {}, { enforceIsolation: true });
        await page.goto(`${harness.httpBase}/`, { waitUntil: 'load' });
        await zgodaNaStatystyki(page);
        await page.waitForTimeout(700); // celowo: sprawdzamy brak żądań do trackera
        const paqLen = await page.evaluate(() => (Array.isArray(window._paq) ? window._paq.length : -1));
        const choice = await page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka'));
        check('hostname poza revagy.pl/www.revagy.pl: tracker zablokowany mimo lokalnej zgody', choice === 'tak' && log.stats.length === 0 && paqLen === 0, `choice=${choice} stats=${log.stats.length} paq=${paqLen}`);
        check('hostname poza revagy.pl/www.revagy.pl: Clarity zablokowane mimo lokalnej zgody', log.clarity.length === 0, log.clarity.join(' | '));
        check('hostname nieprodukcyjny: brak błędów JS', log.errors.length === 0, log.errors.join(' | '));
        await context.close();
      }
    });

    /* ---------- 4. Podstrony, 404, endpointy SEO, .git 403, Range ---------- */
    await sekcja('4', 'Podstrony, 404, endpointy SEO, .git 403, Range', async () => {
      {
        const { context, page, log } = await newPage(browser, { width: 1280, height: 900 }, {}, { enforceIsolation });
        const res = await page.goto(`${base}/polityka-prywatnosci.html`, { waitUntil: 'load' });
        check('polityka prywatności odpowiada 200', res.status() === 200);
        check('polityka podaje administratora i NIP', await page.evaluate(() => document.body.textContent.includes('Dawid Skibicki') && document.body.textContent.includes('7441749535')));
        await page.click('[data-consent="nie"]');
        await page.click('main [data-consent-open]');
        check('„Ustawienia prywatności” otwierają baner ponownie', await page.locator('.consent').isVisible());
        check('polityka: brak błędów', log.errors.length === 0 && log.failed.length === 0, [...log.errors, ...log.failed].join(' | '));

        const kontaktRes = await page.goto(`${base}/kontakt.html`, { waitUntil: 'load' });
        const kontaktState = await page.evaluate(() => ({
          form: Boolean(document.querySelector('#kontakt-form')),
          kontaktJs: Boolean(document.querySelector('script[src*="kontakt.js"]')),
          mail: Boolean(document.querySelector('a.cta-mail[href^="mailto:kontakt@revagy.pl"]')),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        }));
        check('podstrona /kontakt.html: 200, e-mail, formularz gdy jest klucz, 0 overflow',
          kontaktRes.status() === 200 && kontaktState.mail && kontaktState.form === kontaktState.kontaktJs && kontaktState.overflow === 0,
          JSON.stringify(kontaktState));
        // #669: scena kontaktu stoi tuż pod ścieżką nawigacji, a „Wybierz termin” mieści się w pierwszym ekranie.
        for (const [w, h] of [[390, 844], [1440, 900]]) {
          await page.setViewportSize({ width: w, height: h });
          const uklad = await page.evaluate(() => {
            const r = (s) => document.querySelector(s).getBoundingClientRect();
            return { odstep: r('#kontakt .cta').top - r('.okruszki').bottom, dolPrzycisku: r('#kontakt a.btn').bottom + scrollY };
          });
          check(`kontakt ${w}: scena bez pustego odstępu pod ścieżką nawigacji, „Wybierz termin” bez przewijania (#669)`,
            Math.abs(uklad.odstep) <= 1 && uklad.dolPrzycisku <= h, JSON.stringify(uklad));
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        check('kontakt: brak błędów', log.errors.length === 0 && log.failed.length === 0, [...log.errors, ...log.failed].join(' | '));

        // #120: na /kontakt.html formularz jest w pierwszym ekranie; Turnstile ładuje się dopiero przy interakcji.
        if (kontaktState.form) {
          await page.waitForTimeout(1500); // celowo: Turnstile NIE może się załadować bez interakcji
          const ts = () => page.evaluate(() => Boolean(document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/"]')));
          const widacOdWejscia = await page.evaluate(() => { const r = document.querySelector('#kontakt-form').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
          const przed = await ts();
          await page.focus('#kontakt-form [name="name"]');
          await page.waitForFunction(() => Boolean(document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/"]')), null, { timeout: 5000 }).catch(() => {});
          const po = await ts();
          check('kontakt: Turnstile nie ładuje się przy samym wejściu (formularz widoczny), tylko po fokusie w formularzu (#120)',
            widacOdWejscia && !przed && po, JSON.stringify({ widacOdWejscia, przed, po }));
        }

        const lostRes = await page.goto(`${base}/nie/ma/takiej-strony`, { waitUntil: 'load' });
        const custom = await page.evaluate(() => document.body.textContent.includes('BŁĄD 404'));
        if (custom) {
          check('nieistniejący adres: kod 404 i własna strona błędu ze stylami', lostRes.status() === 404 && await page.evaluate(() => getComputedStyle(document.querySelector('.lost')).borderRadius !== '0px'), String(lostRes.status()));
          await page.goto(`${base}/dla-frm.html`, { waitUntil: 'load' });
          await page.waitForSelector('[data-podpowiedz]:not([hidden])', { timeout: 5000 }).catch(() => {});
          const cel = await page.evaluate(() => { const p = document.querySelector('[data-podpowiedz]'); return p && !p.hidden && p.querySelector('a').getAttribute('href'); });
          check('strona 404 podpowiada najbliższy adres: /dla-frm.html → /dla-firm.html (#343)', cel === '/dla-firm.html', String(cel));
        } else {
          skip('własna strona 404', 'ten serwer nie ma skonfigurowanej strony 404 (sprawdzane na nginx / --serve)');
        }

        // S-04 (T-047): pierwsze wejście z kampanii przez stronę 404 i politykę prywatności zapisuje fg_first_touch,
        // a przejście na stronę główną go nie nadpisuje (formularz wyśle źródło pierwszego wejścia).
        for (const [adres, sciezka] of [['/nie/ma/takiej-strony?utm_source=smoke-404', '/nie/ma/takiej-strony'], ['/polityka-prywatnosci.html?utm_source=smoke-polityka', '/polityka-prywatnosci.html']]) {
          const { context: ctxW, page: pw } = await newPage(browser, { width: 1280, height: 900 }, {}, { enforceIsolation });
          const czytaj = () => pw.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('fg_first_touch')); } catch (e) { return `błąd: ${e.message}`; } });
          await pw.goto(`${base}${adres}`, { waitUntil: 'load' });
          await czekajNa(pw, () => Boolean(sessionStorage.getItem('fg_first_touch')));
          const pierwszy = await czytaj();
          await pw.goto(`${base}/?utm_source=drugie-wejscie`, { waitUntil: 'load' });
          await czekajNa(pw, () => Boolean(sessionStorage.getItem('fg_first_touch')));
          const poGlownej = await czytaj();
          const zrodlo = new URL(adres, 'https://x').searchParams.get('utm_source');
          check(`${sciezka}: wejście z utm_source zapisuje fg_first_touch, strona główna go nie nadpisuje (S-04)`,
            Boolean(pierwszy && pierwszy.utm_source === zrodlo && pierwszy.landing_path === sciezka) && JSON.stringify(poGlownej) === JSON.stringify(pierwszy),
            JSON.stringify({ pierwszy, poGlownej }));
          await ctxW.close();
        }

        const seoChecks = await page.evaluate(async () => {
          const get = async (u, hdrs) => {
            const r = await fetch(u, hdrs ? { headers: hdrs } : undefined);
            return { status: r.status, ct: r.headers.get('content-type') || '', range: r.headers.get('content-range') || '' };
          };
          return {
            robots: await get('/robots.txt'),
            bing: await get('/BingSiteAuth.xml'),
            sitemap: await get('/sitemap.xml'),
            manifest: await get('/site.webmanifest'),
            llms: await get('/llms.txt'),
            llmsFull: await get('/llms-full.txt'),
            git: await get('/.git/config'),
            mp4: await get('/assets/video/hero-flow.mp4', { Range: 'bytes=0-1023' }),
          };
        });
        check('robots.txt, sitemap.xml i site.webmanifest odpowiadają 200',
          seoChecks.robots.status === 200 &&
          seoChecks.sitemap.status === 200 &&
          seoChecks.manifest.status === 200 &&
          (!(isLocalHarness || production) || seoChecks.manifest.ct.includes('application/manifest+json')),
          JSON.stringify({ robots: seoChecks.robots.status, sitemap: seoChecks.sitemap.status, manifest: seoChecks.manifest }));
        check('BingSiteAuth.xml odpowiada 200 jako XML', seoChecks.bing.status === 200 && /xml/.test(seoChecks.bing.ct), JSON.stringify(seoChecks.bing));
        const kluczIndexNow = fs.readdirSync(path.join(repoRoot, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
        const plikKlucza = kluczIndexNow ? await page.evaluate(async (u) => {
          const r = await fetch(u);
          return { status: r.status, ct: r.headers.get('content-type') || '', body: (await r.text()).trim() };
        }, `/${kluczIndexNow}`) : null;
        check('plik klucza IndexNow odpowiada 200 jako tekst z samym kluczem',
          plikKlucza && plikKlucza.status === 200 && plikKlucza.ct.startsWith('text/plain') && `${plikKlucza.body}.txt` === kluczIndexNow,
          JSON.stringify({ plik: kluczIndexNow, ...plikKlucza }));
        check('llms.txt i llms-full.txt odpowiadają 200 jako tekst',
          seoChecks.llms.status === 200 && seoChecks.llmsFull.status === 200 &&
          seoChecks.llms.ct.startsWith('text/plain') && seoChecks.llmsFull.ct.startsWith('text/plain'),
          JSON.stringify({ llms: seoChecks.llms, llmsFull: seoChecks.llmsFull }));
        if (isLocalHarness || production) {
          check('.git/config zwraca 403', seoChecks.git.status === 403, String(seoChecks.git.status));
          check('hero-flow.mp4 obsługuje Range 206 i video/mp4',
            seoChecks.mp4.status === 206 && seoChecks.mp4.ct.includes('video/mp4') && seoChecks.mp4.range.startsWith('bytes 0-1023/'),
            JSON.stringify(seoChecks.mp4));
        }
        await context.close();
      }
    });

    /* ---------- 5. Telefon (390×844) ---------- */
    await sekcja('5', 'Telefon (390×844)', async () => {
      {
        const { context, page, log } = await newPage(browser, { width: 390, height: 844 }, { hasTouch: true, isMobile: true }, { enforceIsolation });
        await page.goto(`${base}/`, { waitUntil: 'load' });
        await poZaladowaniu(page);
        // Pierwsza wizyta (D-114): panel nad paskiem REVAGY, w układzie strony; po decyzji pasek wraca na samą górę.
        const uklad = () => page.evaluate(() => {
          const r = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
          const k = r('.consent'); const p = r('.site-header'); const h = r('h1');
          return { y: window.scrollY, okno: window.innerHeight, panel: k && [Math.round(k.top), Math.round(k.bottom)], pasek: Math.round(p.top), h1: Math.round(h.bottom) };
        });
        const przed = await uklad();
        const [odm, zg] = await page.evaluate(() => ['nie', 'tak'].map((d) => { const b = document.querySelector(`.consent [data-consent="${d}"]`); const c = getComputedStyle(b); const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), c.backgroundColor, c.color].join(); }));
        check('telefon, pierwsza wizyta: panel zgód od góry, pod nim pasek REVAGY, hasło na pierwszym ekranie, bez pól wyboru',
          Boolean(przed.panel) && przed.panel[0] === 0 && przed.pasek === przed.panel[1] && przed.h1 <= 664 && !(await page.locator('.consent [data-zgoda-pole]').count()), JSON.stringify(przed));
        check('telefon: „Odrzucam” i „Zgadzam się” mają ten sam rozmiar i kolory', odm === zg, `${odm} | ${zg}`);
        await page.click('[data-consent="nie"]');
        const po = await uklad();
        check('telefon: po decyzji panel znika, pasek REVAGY na samej górze', po.panel === null && po.pasek === 0 && po.y === 0, JSON.stringify(po));
        await poKlatkach(page);
        await page.click('.menu-toggle');
        await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
        await poAnimacjach(page);
        check('telefon: menu się otwiera', await page.evaluate(() => document.querySelector('.site-header').classList.contains('menu-open')));
        await page.click('.menu-cta a[href="/#kalkulator"]');
        await poUstaniuPrzewijania(page);
        check('telefon: menu zamyka się po wyborze', await page.evaluate(() => !document.querySelector('.site-header').classList.contains('menu-open')));
        const fit = await page.evaluate(() => {
          const d = document.querySelector('.device').getBoundingClientRect();
          return { left: Math.round(d.left), right: Math.round(d.right), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
        });
        check('telefon: ekran procesu mieści się, brak przewijania w poziomie', fit.left >= 12 && fit.right <= 378 && fit.over === 0, JSON.stringify(fit));
        await scrollTo(page, '.card-video', 120);
        await poAnimacjach(page);
        const pulpitTelefon = await page.evaluate(pomiarPrzyciskuPulpituWPrzegladarce);
        check('telefon: przycisk filmu pulpitu ≥ 44×44 px w prawym górnym rogu karty, na wierzchu, nie zachodzi na tekst karty',
          pomiarPrzyciskuPulpituOk(pulpitTelefon), JSON.stringify(pulpitTelefon));
        check('telefon: brak błędów', log.errors.length === 0 && log.failed.length === 0, [...log.errors, ...log.failed].join(' | '));
        await context.close();
      }
    });

    /* ---------- 6. Geometria strony głównej względem bazy (tylko --serve) ---------- */
    await sekcja('6', 'Geometria strony głównej względem bazy (tylko --serve)', async () => {
      if (harness && baza) {
        let pominiete = [];
        try { pominiete = wczytajGeometrie(repoRoot); } catch (e) { check('geometria: plik wyjątków geometrii czytelny', false, e.message); }
        for (const { viewport, extra } of PODGLADY) {
          const pomiar = async (adres) => {
            const { context, page } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
            await page.goto(`${base}${adres}`, { waitUntil: 'load' });
            await poZaladowaniu(page);
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            await poKlatkach(page);
            const w = await page.evaluate(zmierzWysokosciWPrzegladarce);
            await context.close();
            return w;
          };
          const wynik = porownajWysokosci(await pomiar(BAZA_PATH), await pomiar('/'), pominiete);
          check(`geometria ${viewport.width}×${viewport.height}: wysokości nagłówka, sekcji i stopki równe bazie (${baza.zrodlo})${wynik.pominiete.length ? `, pominięte: ${wynik.pominiete.join(', ')}` : ''}`,
            wynik.problemy.length === 0, wynik.problemy.slice(0, 10).join(' | '));
        }
      } else if (harness && bladBazy) {
        check('geometria strony głównej: wczytanie bazy', false, bladBazy);
      } else if (harness) {
        skip('geometria strony głównej względem bazy', bazaPomin);
      }
    });

    /* ---------- 7. Zrzuty strony głównej (--zrzuty) ---------- */
    await sekcja('7', 'Zrzuty strony głównej (--zrzuty)', async () => {
      if (zrzutyDir) {
        fs.mkdirSync(zrzutyDir, { recursive: true });
        for (const { szer, viewport, extra } of PODGLADY) {
          const { context, page } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
          await page.goto(`${base}/`, { waitUntil: 'load' });
          await poZaladowaniu(page);
          await page.screenshot({ path: path.join(zrzutyDir, nazwaZrzutu('/', szer)), fullPage: true });
          await context.close();
        }
      }
    });

    /* ---------- 8. Podstrony z tools/podstrony.json ---------- */
    await sekcja('8', 'Podstrony z tools/podstrony.json', async () => {
      if (podstrony.length) {
        // Identyfikatory strony głównej (cele odnośników ./#sekcja) i wzorce stylów w obu szerokościach.
        const wzorce = {};
        let idsGlownej = [];
        for (const { szer, viewport, extra } of PODGLADY) {
          wzorce[szer] = [];
          for (const adres of ['/', '/kontakt.html', '/polityka-prywatnosci.html']) {
            const { context, page } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
            await page.goto(`${base}${adres}`, { waitUntil: 'load' });
            await poZaladowaniu(page);
            wzorce[szer].push(await page.evaluate(zbierzStyleWPrzegladarce));
            if (adres === '/' && !idsGlownej.length) idsGlownej = await page.evaluate(() => [...document.querySelectorAll('[id]')].map((e) => e.id));
            await context.close();
          }
        }

        let izolacjaAppJs = false; // #111: sprawdzane raz, na pierwszej podstronie z FAQ
        for (const strona of podstrony) {
          const adres = `/${strona.plik}`;
          const p = strona.plik;
          for (const { szer, viewport, extra } of PODGLADY) {
            const { context, page, log } = await newPage(browser, viewport, extra, { enforceIsolation });
            const res = await page.goto(`${base}${adres}`, { waitUntil: 'load' });
            await poZaladowaniu(page);
            check(`${p} (${szer}): odpowiada 200`, res && res.status() === 200, res ? String(res.status()) : 'brak odpowiedzi');
            // Baner zgody nie może zasłaniać przycisków filmu i menu.
            if (await page.locator('[data-consent="nie"]').count()) await page.click('[data-consent="nie"]');

            if (szer === 1280) {
              const adresy = await page.evaluate(() => ({
                canonical: document.querySelector('link[rel=canonical]') && document.querySelector('link[rel=canonical]').getAttribute('href'),
                ogUrl: document.querySelector('meta[property="og:url"]') && document.querySelector('meta[property="og:url"]').getAttribute('content'),
              }));
              check(`${p}: adres kanoniczny i og:url to ${adresKanoniczny(p)}`, adresy.canonical === adresKanoniczny(p) && adresy.ogUrl === adresKanoniczny(p), JSON.stringify(adresy));
              const hrefs = await page.evaluate(() => [...document.querySelectorAll('body > header a[href], body > footer a[href]')].map((a) => a.getAttribute('href')));
              const menu = sprawdzMenuHref(hrefs, idsGlownej);
              check(`${p}: nagłówek i stopka prowadzą do /#sekcja na stronie głównej`, menu.length === 0, menu.join(' | '));
              check(`${p}: stopka zawiera NIP 7441749535`, await page.evaluate(() => { const f = document.querySelector('footer'); return Boolean(f && f.textContent.includes('7441749535')); }));

              // FAQ: drugie pytanie rozwija się i zwija (app.js, [data-faq] .qa)
              const liczbaQa = await page.locator('[data-faq] .qa').count();
              if (liczbaQa >= 2) {
                const stanQa = () => page.evaluate(() => {
                  const q = document.querySelectorAll('[data-faq] .qa')[1];
                  return { open: q.classList.contains('is-open'), aria: q.querySelector('button').getAttribute('aria-expanded') };
                });
                const przed = await stanQa();
                await page.locator('[data-faq] .qa').nth(1).locator('button').click();
                await czekajNa(page, () => document.querySelectorAll('[data-faq] .qa')[1].classList.contains('is-open'));
                const po = await stanQa();
                await page.locator('[data-faq] .qa').nth(1).locator('button').click();
                await czekajNa(page, () => !document.querySelectorAll('[data-faq] .qa')[1].classList.contains('is-open'));
                const znow = await stanQa();
                check(`${p}: FAQ — pytanie rozwija się i zwija`, !przed.open && przed.aria === 'false' && po.open && po.aria === 'true' && !znow.open && znow.aria === 'false',
                  JSON.stringify({ przed, po, znow }));
              } else {
                skip(`${p}: FAQ — rozwijanie`, `na stronie jest ${liczbaQa} pytań`);
              }

              // #111: sekcja strony bez kompletu elementów (karuzela bez przycisków, pusty kalkulator) nie wyłącza FAQ
              if (liczbaQa >= 2 && !izolacjaAppJs) {
                izolacjaAppJs = true;
                const { context: ctxI, page: pi, log: logI } = await newPage(browser, viewport, extra, { enforceIsolation });
                // Elementy wstawiane przed <main> w trakcie parsowania, zanim wykona się app.js (defer).
                await pi.addInitScript(() => {
                  const mo = new MutationObserver(() => {
                    const m = document.querySelector('main');
                    if (!m) return;
                    mo.disconnect();
                    m.insertAdjacentHTML('beforebegin', '<div data-carousel><div></div></div><input id="calc-people" type="hidden">');
                  });
                  mo.observe(document, { childList: true, subtree: true });
                });
                await pi.goto(`${base}${adres}`, { waitUntil: 'load' });
                await poKlatkach(pi);
                await pi.locator('[data-faq] .qa').nth(1).locator('button').click();
                await czekajNa(pi, () => document.querySelectorAll('[data-faq] .qa')[1].classList.contains('is-open'));
                const otwarte = await pi.evaluate(() => document.querySelectorAll('[data-faq] .qa')[1].classList.contains('is-open'));
                check(`${p}: karuzela bez przycisków i niepełny kalkulator nie wyłączają FAQ ani nie dają błędów JS (#111)`,
                  otwarte && logI.errors.length === 0, JSON.stringify({ otwarte, bledy: logI.errors }));
                await ctxI.close();
              }

              // Pierwsze wejście (wejscie.js): zapis fg_first_touch, bez nadpisania przy kolejnym wejściu w tej samej sesji
              {
                const { context: ctxW, page: pw } = await newPage(browser, viewport, extra, { enforceIsolation });
                const czytaj = () => pw.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('fg_first_touch')); } catch (e) { return `błąd: ${e.message}`; } });
                await pw.goto(`${base}${adres}?utm_source=test-wejscie`, { waitUntil: 'load' });
                await czekajNa(pw, () => Boolean(sessionStorage.getItem('fg_first_touch')));
                const pierwszy = await czytaj();
                await pw.goto(`${base}${adres}?utm_source=drugie-wejscie`, { waitUntil: 'load' });
                await czekajNa(pw, () => Boolean(sessionStorage.getItem('fg_first_touch')));
                const drugi = await czytaj();
                check(`${p}: wejście z utm_source zapisuje fg_first_touch ze ścieżką podstrony`,
                  Boolean(pierwszy && pierwszy.utm_source === 'test-wejscie' && pierwszy.landing_path === adres), JSON.stringify(pierwszy));
                check(`${p}: drugie wejście nie nadpisuje fg_first_touch`, JSON.stringify(drugi) === JSON.stringify(pierwszy), JSON.stringify(drugi));
                await ctxW.close();
              }
            }

            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            check(`${p} (${szer}): brak przewijania w poziomie`, overflow === 0, String(overflow));

            if (szer === 390) {
              const ok = await page.locator('.menu-toggle').count() && await page.locator('#menu-glowne').count();
              let otwarte = false;
              let zamkniete = false;
              if (ok) {
                await page.click('.menu-toggle');
                await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
                otwarte = await page.evaluate(() => document.querySelector('.site-header').classList.contains('menu-open'));
                await page.click('.menu-zamknij');
                await czekajNa(page, () => !document.querySelector('.site-header').classList.contains('menu-open'));
                await poAnimacjach(page);
                zamkniete = await page.evaluate(() => !document.querySelector('.site-header').classList.contains('menu-open'));
              }
              check(`${p} (390): menu mobilne otwiera się i zamyka`, ok && otwarte && zamkniete, JSON.stringify({ ok: Boolean(ok), otwarte, zamkniete }));
              const tabeleDwu = await page.evaluate(() => {
                const tabele = [...document.querySelectorAll('.doc-table table')].filter((t) => t.querySelectorAll('thead th').length === 2);
                return tabele.map((t) => {
                  const wrap = t.closest('.doc-table');
                  const thead = t.querySelector('thead');
                  const wiersze = [...t.querySelectorAll('tbody tr')];
                  const wiersz = wiersze[0];
                  const th = wiersz ? wiersz.querySelector('th[scope="row"]') : null;
                  const td = wiersz ? wiersz.querySelector('td') : null;
                  const r0 = th ? th.getBoundingClientRect() : null;
                  const r1 = td ? td.getBoundingClientRect() : null;
                  const semantyka = Boolean(thead && getComputedStyle(thead).display !== 'none')
                    && wiersze.length > 0
                    && wiersze.every((tr) => tr.children.length === 2 && tr.children[0].tagName === 'TH' && tr.children[0].getAttribute('scope') === 'row' && tr.children[1].tagName === 'TD');
                  return {
                    over: wrap ? wrap.scrollWidth - wrap.clientWidth : -1,
                    pionowo: Boolean(r0 && r1 && r1.top >= r0.bottom - 1 && Math.abs(r0.left - r1.left) <= 1),
                    semantyka,
                  };
                });
              });
              if (tabeleDwu.length) {
                check(`${p} (390): tabela 2-kolumnowa w układzie pionowym, z semantyką th[scope=row] i bez przewijania w poziomie`,
                  tabeleDwu.every((t) => t.over === 0 && t.pionowo && t.semantyka), JSON.stringify(tabeleDwu));
              }
            }

            // Miejsce na film
            const ramka = await page.evaluate(() => {
              const f = document.querySelector('.film');
              if (!f) return null;
              const r = f.getBoundingClientRect();
              return { w: r.width, h: r.height, film: Boolean(f.querySelector('video[data-main-video]')) };
            });
            // "film": null w tools/podstrony.json: strona bez filmu, ramki ma nie być (bez dalszych sprawdzeń filmu).
            const ocenaRamki = ocenRamkeFilmu(strona.film, ramka);
            if (!ocenaRamki.dalej) {
              check(`${p} (${szer}): ${ocenaRamki.nazwa}`, ocenaRamki.ok, ocenaRamki.detail);
            } else {
              check(`${p} (${szer}): ramka .film ma proporcje 16:9 (±1 px)`, proporcje16x9(ramka.w, ramka.h), `${ramka.w}×${ramka.h}`);
              await scrollTo(page, '.film');
              if (!ramka.film) {
                await page.waitForFunction(() => { const i = document.querySelector('.film img'); return i && i.complete; }, null, { timeout: 8000 }).catch(() => {});
                const img = await page.evaluate(() => { const i = document.querySelector('.film img'); return i ? { complete: i.complete, nw: i.naturalWidth, nh: i.naturalHeight } : null; });
                check(`${p} (${szer}): stan „kadr” — obraz załadowany`, img && img.complete && img.nw > 0 && img.nh > 0, JSON.stringify(img));
              } else if (szer === 1280) {
                await czekajNa(page, () => { const v = document.querySelector('[data-main-video]'); return Boolean(v && !v.paused && v.readyState >= 2); }, null, 8000);
                const v = await page.evaluate(() => { const x = document.querySelector('[data-main-video]'); return { src: x.currentSrc.split('/').pop().split('?')[0], paused: x.paused, ready: x.readyState }; });
                check(`${p}: stan „film” — wybrane źródło i odtwarzanie w kadrze`, /\.(webm|mp4)$/.test(v.src) && !v.paused && v.ready >= 2, JSON.stringify(v));
                await page.click('[data-video-toggle]');
                await czekajNa(page, () => document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'true');
                const pauza = await page.evaluate(() => document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'true');
                const ariaPauza = await page.evaluate(() => { const b = document.querySelector('[data-video-toggle]'); return { label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed') }; });
                await page.click('[data-video-toggle]');
                await czekajNa(page, () => !document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'false');
                const wznowienie = await page.evaluate(() => !document.querySelector('[data-main-video]').paused);
                const ariaWznowienie = await page.evaluate(() => { const b = document.querySelector('[data-video-toggle]'); return { label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed') }; });
                check(`${p}: stan „film” — przycisk pauzy/wznowienia działa`, pauza && wznowienie, JSON.stringify({ pauza, wznowienie }));
                // T-023: stała nazwa dostępna, stan niesie tylko aria-pressed.
                check(`${p}: stan „film” — nazwa przycisku „Wstrzymaj film” bez zmian, aria-pressed true po wstrzymaniu i false po wznowieniu`,
                  ariaPauza.label === 'Wstrzymaj film' && ariaPauza.pressed === 'true'
                  && ariaWznowienie.label === 'Wstrzymaj film' && ariaWznowienie.pressed === 'false',
                  JSON.stringify({ ariaPauza, ariaWznowienie }));
                // Odpowiedź 206 na zakres bajtów dla obu źródeł filmu (plan 5, test etapu filmowego).
                const zakresy = await page.evaluate(async () => {
                  const out = {};
                  for (const src of [...document.querySelectorAll('[data-main-video] source')].map((x) => x.getAttribute('src'))) {
                    const r = await fetch(src, { headers: { Range: 'bytes=0-1023' } });
                    out[src] = { status: r.status, ct: r.headers.get('content-type') || '', range: r.headers.get('content-range') || '' };
                  }
                  return out;
                });
                const zrodlaFilmu = Object.entries(zakresy);
                check(`${p}: stan „film” — źródła filmu odpowiadają 206 na zakres bajtów`,
                  zrodlaFilmu.length === 2 && zrodlaFilmu.every(([src, r]) => r.status === 206 && r.range.startsWith('bytes 0-1023/') && r.ct.includes(src.split('?')[0].endsWith('.webm') ? 'video/webm' : 'video/mp4')),
                  JSON.stringify(zakresy));
              }
            }

            check(`${p} (${szer}): clarity.js na stronie, bez zgody zero żądań do clarity.ms`,
              (await page.locator('script[src*="assets/js/clarity.js"]').count()) === 1 && log.clarity.length === 0, log.clarity.join(' | '));
            check(`${p} (${szer}): brak błędów JS i nieudanych żądań`, log.errors.length === 0 && log.failed.length === 0 && log.blockedExternal.length === 0,
              [...log.errors, ...log.failed, ...log.blockedExternal].join(' | '));
            await context.close();

            // Ograniczony ruch: wyliczone style, zrzut i wstrzymany film
            {
              const { context: ctx, page: pg } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
              await pg.goto(`${base}${adres}`, { waitUntil: 'load' });
              await poZaladowaniu(pg);
              const roz = roznicaStylow(wzorce[szer], await pg.evaluate(zbierzStyleWPrzegladarce));
              const nowe = [...roz.kolory.map((x) => `kolor ${x}`), ...roz.kroje.map((x) => `krój ${x}`), ...roz.rozmiary.map((x) => `rozmiar ${x}`)];
              check(`${p} (${szer}): kolory, kroje i rozmiary pisma są podzbiorem strony głównej, kontaktu i polityki`, nowe.length === 0, nowe.slice(0, 12).join(' | '));
              if (zrzutyDir) {
                // Kadr ma loading="lazy": bez przewinięcia do ramki pełny zrzut pokazałby ją pustą.
                if (ramka && !ramka.film) {
                  await scrollTo(pg, '.film');
                  await pg.waitForFunction(() => { const i = document.querySelector('.film img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
                  await pg.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
                  await poKlatkach(pg);
                }
                await pg.screenshot({ path: path.join(zrzutyDir, nazwaZrzutu(p, szer)), fullPage: true });
              }
              if (szer === 1280 && ramka && ramka.film) {
                await scrollTo(pg, '.film');
                await pg.waitForTimeout(1200); // celowo: przy ograniczonym ruchu film NIE może ruszyć
                check(`${p}: przy ograniczonym ruchu film jest wstrzymany`, await pg.evaluate(() => document.querySelector('[data-main-video]').paused));
              }
              await ctx.close();
            }
          }
        }
      } else {
        skip('podstrony z tools/podstrony.json', 'lista jest pusta');
      }
    });

    /* ---------- 8b. Wąskie telefony: strona główna i podstrony (393×852, 375×667) ---------- */
    await sekcja('8b', 'Wąskie telefony: strona główna i podstrony (393×852, 375×667)', async () => {
      // Wąskie telefony: brak przewijania w poziomie i pełny zrzut (--zrzuty), przy ograniczonym ruchu.
      for (const p of ['/', ...podstrony.map((x) => x.plik)]) {
        const adres = p === '/' ? '/' : `/${p}`;
        for (const { szer, viewport, extra } of WASKIE) {
          const { context: ctx, page: pg } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
          await pg.goto(`${base}${adres}`, { waitUntil: 'load' });
          await poZaladowaniu(pg);
          // Przy przewijaniu: do trzech najgłębszych elementów, których prawy brzeg wychodzi poza okno (znacznik, klasy, px).
          const poziomo = await pg.evaluate(() => {
            const okno = document.documentElement.clientWidth;
            const over = document.documentElement.scrollWidth - okno;
            if (over <= 0) return { over, poza: [] };
            const wystaje = [...document.body.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > okno + 0.5);
            const najglebsze = wystaje.filter((e) => !wystaje.some((x) => x !== e && e.contains(x)));
            const poza = najglebsze.slice(0, 3).map((e) => {
              const klasy = typeof e.className === 'string' && e.className.trim() ? `.${e.className.trim().split(/\s+/).join('.')}` : '';
              return `${e.tagName.toLowerCase()}${klasy} prawy brzeg ${Math.round(e.getBoundingClientRect().right)} px`;
            });
            return { over, poza };
          });
          check(`${p} (${szer}): brak przewijania w poziomie`, poziomo.over === 0,
            poziomo.poza.length ? `${poziomo.over} px; poza oknem ${szer} px: ${poziomo.poza.join(' | ')}` : String(poziomo.over));
          if (zrzutyDir) {
            // Kadr ma loading="lazy": bez przewinięcia do ramki pełny zrzut pokazałby ją pustą.
            const zKadrem = await pg.evaluate(() => Boolean(document.querySelector('.film img')));
            if (zKadrem) {
              await scrollTo(pg, '.film');
              await pg.waitForFunction(() => { const i = document.querySelector('.film img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
              await pg.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
              await poKlatkach(pg);
            }
            await pg.screenshot({ path: path.join(zrzutyDir, nazwaZrzutu(p, szer)), fullPage: true });
          }
          await ctx.close();
        }
      }
    });

    /* ---------- 8c. Przyciski pierwszego ekranu na telefonie (T-037, przegląd PR #49) ---------- */
    await sekcja('8c', 'Przyciski pierwszego ekranu na telefonie (T-037, przegląd PR #49)', async () => {
      // Finanse i sprzedaż mają najdłuższy tekst nad przyciskami. Kryterium etapu A3: oba przyciski pierwszego ekranu
      // (.hero-cta w #wstep) w całości w oknie 360×844 i 390×844, po wczytaniu krojów, przy ograniczonym ruchu.
      // Baner zgody (.consent) jest ukryty na czas pomiaru; to, że go zasłania, jest raportowane osobno i nie jest błędem.
      const PRZYCISKI = [
        { szer: 360, viewport: { width: 360, height: 844 } },
        { szer: 390, viewport: { width: 390, height: 844 } },
      ];
      for (const p of ['finanse.html', 'sprzedaz.html'].filter((x) => podstrony.some((s) => s.plik === x))) {
        for (const { szer, viewport } of PRZYCISKI) {
          const { context: ctx, page: pg } = await newPage(browser, viewport, { hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, { enforceIsolation });
          await pg.goto(`${base}/${p}`, { waitUntil: 'load' });
          await poZaladowaniu(pg);
          const zbanerem = await pg.evaluate(() => {
            const b = document.querySelector('.consent');
            if (!b || !b.getBoundingClientRect().height) return [];
            const r = b.getBoundingClientRect();
            return [...document.querySelectorAll('#wstep .hero-cta .btn')].map((x) => x.getBoundingClientRect()).map((x, i) => (x.bottom > r.top && x.top < r.bottom ? i + 1 : 0)).filter(Boolean);
          });
          await pg.addStyleTag({ content: '.consent { display: none !important; }' });
          const btn = await pg.evaluate(() => [...document.querySelectorAll('#wstep .hero-cta .btn')].map((x) => {
            const r = x.getBoundingClientRect();
            return { gora: Math.round(r.top), dol: Math.round(r.bottom) };
          }));
          const h = viewport.height;
          check(`${p} (${szer}×${h}): dwa przyciski pierwszego ekranu`, btn.length === 2, String(btn.length));
          btn.forEach((b, i) => check(`${p} (${szer}×${h}): przycisk ${i + 1} w całości na pierwszym ekranie`, b.gora >= 0 && b.dol <= h, `góra ${b.gora} px, dół ${b.dol} px, okno ${h} px`));
          if (zbanerem.length) console.log(`UWAGA     ${p} (${szer}×${h}): baner zgody zasłania przycisk ${zbanerem.join(' i ')} (znana pozycja P0, T-026; nie jest błędem tego testu)`);
          await ctx.close();
        }
      }
    });

    /* ---------- 8c2. Etykieta i przycisk pauzy w hero strony głównej (T-20261224-456) ---------- */
    await sekcja('8c2', 'Etykieta i przycisk pauzy w hero strony głównej (T-20261224-456)', async () => {
      // Przycisk stoi na wysokości etykiety nad h1. Etykieta ma być cała w hero, z tekstem w swoim tle, i nie bliżej niż 12 px od przycisku.
      for (const [szer, wys] of [[320, 568], [360, 640], [390, 844], [410, 800], [411, 800], [844, 390], [1440, 900]]) {
        const { context: ctx, page: pg } = await newPage(browser, { width: szer, height: wys }, { reducedMotion: 'reduce' }, { enforceIsolation });
        await pg.goto(`${base}/`, { waitUntil: 'load' });
        await poZaladowaniu(pg);
        const m = await pg.evaluate(() => {
          const e = document.querySelector('.hero-content > .chip');
          const zakres = document.createRange();
          zakres.selectNodeContents(e);
          const [chip, btn, hero, tekst] = [e, document.querySelector('.hero-toggle'), document.querySelector('.hero'), zakres].map((x) => x.getBoundingClientRect());
          return {
            poziomo: Math.round(btn.left - chip.right), pionowo: Math.round(Math.max(btn.top - chip.bottom, chip.top - btn.bottom)),
            wHero: chip.left >= hero.left && chip.right <= hero.right,
            tekstWTle: tekst.top >= chip.top && tekst.bottom <= chip.bottom && tekst.left >= chip.left && tekst.right <= chip.right,
            przycisk: Math.round(Math.min(btn.width, btn.height)),
          };
        });
        check(`/ (${szer}×${wys}): etykieta w hero czytelna i co najmniej 12 px od przycisku pauzy`,
          Math.max(m.poziomo, m.pionowo) >= 12 && m.wHero && m.tekstWTle && m.przycisk >= 44, JSON.stringify(m));
        await ctx.close();
      }
    });

    /* ---------- 8d. Panel zgód przy pierwszej wizycie (T-039, D-056, D-114) ---------- */
    await sekcja('8d', 'Panel zgód przy pierwszej wizycie (T-039, D-056, D-114)', async () => {
      // Telefon (do 900 px): od razu nad paskiem REVAGY, w układzie strony, i odjeżdża przy przewijaniu. Komputer: prawa połowa okna.
      for (const p of ['/', ...['finanse.html', 'sprzedaz.html'].filter((x) => podstrony.some((s) => s.plik === x)).map((x) => `/${x}`)]) {
        for (const szer of [360, 390]) {
          const { context: ctx, page: pg } = await newPage(browser, { width: szer, height: 844 }, { hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, { enforceIsolation });
          await pg.goto(`${base}${p}`, { waitUntil: 'load' });
          await poZaladowaniu(pg);
          const przed = await pg.evaluate(() => { const b = document.querySelector('.consent'); const r = b && b.getBoundingClientRect(); return r && { gora: Math.round(r.top), dol: Math.round(r.bottom), pasek: Math.round(document.querySelector('.site-header').getBoundingClientRect().top) }; });
          await pg.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
          await poKlatkach(pg);
          const po = await pg.evaluate(() => ({ dol: Math.round(document.querySelector('.consent').getBoundingClientRect().bottom), pasek: Math.round(document.querySelector('.site-header').getBoundingClientRect().top) }));
          check(`${p} (${szer}×844): panel zgód od razu nad paskiem REVAGY, po przewinięciu odjeżdża, pasek zostaje`,
            Boolean(przed) && przed.gora === 0 && przed.dol === przed.pasek && przed.dol <= 200 && po.dol <= 0 && po.pasek === 0, JSON.stringify({ przed, po }));
          await ctx.close();
        }
      }
      {
        const { context: ctx, page: pg } = await newPage(browser, { width: 1280, height: 800 }, {}, { enforceIsolation });
        await pg.goto(`${base}/`, { waitUntil: 'load' });
        await poZaladowaniu(pg);
        const r = await pg.evaluate(() => { const b = document.querySelector('.consent'); return b ? Math.round(b.getBoundingClientRect().left) : null; });
        check('/ (1280×800): baner zgody od razu, w prawej połowie okna', r !== null && r > 640, String(r));
        await ctx.close();
      }
      // Fokus klawiatury nie chowa się pod otwartym banerem (WCAG 2.4.11): 60 kolejnych Tabów, żaden element poza banerem
      // nie nachodzi na baner (T-039).
      for (const [szer, wys] of [[1280, 800], [390, 844]]) {
        const { context: ctx, page: pg } = await newPage(browser, { width: szer, height: wys }, szer < 900 ? { hasTouch: true, isMobile: true, reducedMotion: 'reduce' } : { reducedMotion: 'reduce' }, { enforceIsolation });
        await pg.goto(`${base}/`, { waitUntil: 'load' });
        await poZaladowaniu(pg);
        if (szer < 900) {
          // Na telefonie do dołu okna przypięty jest tylko panel otwarty ze stopki.
          await pg.locator('footer [data-consent-open]').click();
          await pg.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.skip').focus({ preventScroll: true }); });
        }
        const zasloniete = [];
        for (let k = 0; k < 60; k++) {
          await pg.keyboard.press('Tab');
          const z = await pg.evaluate(() => {
            const b = document.querySelector('.consent'); const a = document.activeElement;
            if (!b || !a || b.contains(a) || a === document.body) return null;
            const x = a.getBoundingClientRect(); const y = b.getBoundingClientRect();
            return x.bottom > y.top && x.top < y.bottom && x.right > y.left && x.left < y.right ? (a.textContent || a.tagName).trim().slice(0, 30) : null;
          });
          if (z) zasloniete.push(z);
        }
        check(`/ (${szer}×${wys}): fokus klawiatury nie chowa się pod banerem zgody`, zasloniete.length === 0, zasloniete.join(' | '));
        await ctx.close();
      }
    });

    /* ---------- 8e. Wydruk i zapis podstron do PDF (#470) ---------- */
    await sekcja('8e', 'Wydruk i zapis podstron do PDF (#470)', async () => {
      // Bez przewijania, z otwartym banerem zgody: na wydruku jest cały tekst <main>, ciemny na białym, a baneru i menu nie ma.
      for (const p of ['/dla-firm.html', '/przed-decyzja.html', '/wdrozenia/umowy-bez-przepisywania.html']) {
        const { context: ctx, page: pg } = await newPage(browser, { width: 1280, height: 900 }, {}, { enforceIsolation });
        await pg.goto(`${base}${p}`, { waitUntil: 'load' });
        await poZaladowaniu(pg);
        await pg.waitForSelector('.consent');
        await pg.emulateMedia({ media: 'print' });
        const m = await pg.evaluate(() => {
          const zle = [];
          let razem = 0;
          for (const e of document.querySelectorAll('main :is(h1, h2, h3, h4, p, li, td, th, summary, dt, dd, figcaption, blockquote)')) {
            if (!e.textContent.trim()) continue;
            razem += 1;
            let krycie = 1;
            for (let x = e; x; x = x.parentElement) krycie *= Number(getComputedStyle(x).opacity);
            const kolor = getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number);
            const jasny = kolor.reduce((s, k) => s + k, 0) > 520;
            if (krycie < 0.99 || !e.getBoundingClientRect().height || !e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }) || jasny) {
              zle.push(e.textContent.trim().slice(0, 40));
            }
          }
          const widoczne = ['.consent', '.site-header', '.site-footer'].filter((s) => document.querySelector(s)?.checkVisibility());
          return { razem, zle: zle.length, przyklady: zle.slice(0, 3), widoczne };
        });
        check(`${p}: wydruk zawiera cały tekst strony, bez baneru, menu i stopki`,
          m.razem > 20 && m.zle === 0 && m.widoczne.length === 0, JSON.stringify(m));
        await ctx.close();
      }
    });

    /* ---------- 8f. Bardzo wąski telefon, 320 px: nic nie wychodzi poza ekran (#476) ---------- */
    await sekcja('8f', 'Bardzo wąski telefon, 320 px (#476)', async () => {
      // Wszystkie strony z mapy witryny. Szerokość 320 px to też komputer 1280 px przy powiększeniu 400% (WCAG 1.4.10).
      // Sam brak przewijania nie wystarcza: hero strony głównej ucina treść (overflow), więc mierzymy też teksty i przyciski.
      const { context: ctx, page: pierwsza } = await newPage(browser, { width: 320, height: 640 }, { reducedMotion: 'reduce' }, { enforceIsolation });
      await pierwsza.goto(`${base}/`, { waitUntil: 'load' });
      const mapa = await pierwsza.evaluate(async () => (await fetch('/sitemap.xml')).text());
      const strony = [...mapa.matchAll(/<loc>\s*https:\/\/[^/<]+([^<\s]*)\s*<\/loc>/g)].map((m) => m[1] || '/');
      const kolejka = [...strony];
      const zle = [];
      const karty = [pierwsza, ...(await Promise.all([1, 2, 3].map(() => ctx.newPage())))];
      await Promise.all(karty.map(async (pg) => {
        for (let adres = kolejka.pop(); adres; adres = kolejka.pop()) {
          await pg.goto(`${base}${adres}`, { waitUntil: 'load' });
          await poZaladowaniu(pg);
          const uciete = await pg.evaluate(() => {
            const ekran = document.documentElement.clientWidth;
            const wynik = document.documentElement.scrollWidth > ekran ? [`strona przewija się w bok (${document.documentElement.scrollWidth} px)`] : [];
            // Taśma logotypów i kontenery z własnym przewijaniem (tabele, karuzele) wychodzą poza ekran celowo.
            const celowo = (el) => {
              for (let a = el.parentElement; a && a.tagName !== 'MAIN'; a = a.parentElement) {
                if (a.classList.contains('marquee-row') || /auto|scroll/.test(getComputedStyle(a).overflowX)) return true;
              }
              return false;
            };
            for (const el of document.querySelectorAll('main :is(h1, h2, h3, p, li, .btn)')) {
              const r = el.getBoundingClientRect();
              if (r.width && r.height && (r.right > ekran + 1 || r.left < -1) && !celowo(el)) {
                wynik.push(`${el.tagName.toLowerCase()} „${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}” ${Math.round(r.left)}–${Math.round(r.right)} px`);
              }
            }
            return wynik;
          });
          if (uciete.length) zle.push(`${adres}: ${uciete.slice(0, 3).join(', ')}`);
        }
      }));
      await ctx.close();
      check(`320 px: ${strony.length} stron z mapy witryny bez przewijania w bok i bez uciętych tekstów i przycisków w <main>`, strony.length > 50 && zle.length === 0, zle.join(' | '));
    });

    /* ---------- 8g. Skróty do działów na liście wdrożeń (#671, #625 pkt 14) ---------- */
    await sekcja('8g', 'Skróty do działów na liście wdrożeń (#671)', async () => {
      for (const [w, h, dotyk] of [[320, 700, true], [390, 844, true], [768, 1024, true], [1440, 900, false]]) {
        const { context: ctx, page: pg } = await newPage(browser, { width: w, height: h }, { reducedMotion: 'reduce', ...(dotyk ? { hasTouch: true, isMobile: true } : {}) }, { enforceIsolation });
        await pg.goto(`${base}/wdrozenia.html`, { waitUntil: 'load' });
        await poZaladowaniu(pg);
        const m = await pg.evaluate(() => ({
          wysokosci: [...document.querySelectorAll('#lista .chip-filtr')].map((e) => Math.round(e.getBoundingClientRect().height)),
          nadmiar: document.documentElement.scrollWidth - window.innerWidth,
        }));
        const wysokoscOk = m.wysokosci.length > 0 && m.wysokosci.every((x) => (dotyk ? x >= 44 : x === 34));
        check(`wdrożenia ${w}: skróty do działów ${dotyk ? 'mają co najmniej 44 px na dotyk' : 'z myszą zostają 34 px'}, bez przewijania w bok`, wysokoscOk && m.nadmiar <= 0, JSON.stringify(m));
        // skok do działu i do karty ze starej kotwicy: cel tuż pod paskiem, bez podwójnego odstępu
        const odstepy = await pg.evaluate(() => {
          const cele = [...document.querySelectorAll('#lista .chip-filtr')].map((a) => a.hash.slice(1)).concat([...document.querySelectorAll('.lista-wdrozen .dowod[id]')].map((e) => e.id));
          return cele.map((id) => {
            const cel = document.getElementById(id);
            cel.scrollIntoView({ behavior: 'instant' });
            return [id, Math.round(cel.getBoundingClientRect().top - document.querySelector('.header-row').getBoundingClientRect().bottom)];
          });
        });
        check(`wdrożenia ${w}: po skoku dział i karta stoją 0–32 px pod paskiem`, odstepy.length > 0 && odstepy.every(([, o]) => o >= 0 && o <= 32), JSON.stringify(odstepy));
        await ctx.close();
      }
    });

    /* ---------- 9. Nawigacja, stopka i okruszki (T-053, D-064) ---------- */
    await sekcja('9', 'Nawigacja, stopka i okruszki (T-053, D-064)', async () => {
      {
        const STRONY = ['index.html', 'kontakt.html', 'polityka-prywatnosci.html', '404.html', ...podstrony.map((x) => x.plik)];
        const naStrone = (plik) => (plik === 'index.html' ? '/' : `/${plik}`);
        const otworz = async (viewport, adres, { extra = {}, zgoda = 'nie', js = true } = {}) => {
          const o = await newPage(browser, viewport, { ...extra, javaScriptEnabled: js }, { enforceIsolation });
          if (zgoda) await o.context.addInitScript((z) => { try { localStorage.setItem('revagy-zgoda-analityka', z); } catch { /* brak pamięci */ } }, zgoda);
          o.res = await o.page.goto(`${base}${adres}`, { waitUntil: 'load' });
          if (js) await poZaladowaniu(o.page);
          return o;
        };
        const stan = (page) => page.evaluate(() => ({
          otwarte: document.querySelector('.site-header').classList.contains('menu-open'),
          panele: [...document.querySelectorAll('.nav-item')].map((g) => g.classList.contains('is-open')),
          rozwiniete: [...document.querySelectorAll('.nav-item > button')].map((b) => b.getAttribute('aria-expanded')),
        }));

        // 9a. Surowy HTML (SSR, bez JS) wszystkich 17 stron i strony 404 pod zagnieżdżonym adresem
        {
          const { context, page } = await otworz({ width: 1280, height: 800 }, '/');
          const pobierz = (u) => page.evaluate(async (x) => { const r = await fetch(x, { redirect: 'manual' }); return { status: r.status, html: await r.text() }; }, u);
          const surowe = {};
          for (const plik of STRONY) surowe[plik] = await pobierz(plik === '404.html' ? '/nie-ma/takiej/strony' : naStrone(plik));
          // #126/#127: plakat sceny podstrony (element LCP na komputerze) bez loading="lazy", z fetchpriority="high".
          const kadryZle = [];
          let kadrow = 0;
          for (const [plik, { html }] of Object.entries(surowe)) {
            for (const m of html.matchAll(/<div class="scena-kadr">([\s\S]*?)<\/div>/g)) {
              kadrow += 1;
              const w = m[1];
              if (/loading="lazy"/.test(w) || !/fetchpriority="high"/.test(w)) kadryZle.push(plik);
            }
          }
          check(`scena podstron: ${kadrow} plakatów bez lazy, z fetchpriority="high" (#126, #127)`, kadrow >= 4 && kadryZle.length === 0, kadryZle.join(', '));
          const idsGlownej = [...surowe['index.html'].html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
          const adresy = new Set();
          for (const { html } of Object.values(surowe)) {
            for (const m of html.matchAll(/<a\b[^>]*\shref="(\/[^"#]*)[^"]*"/g)) adresy.add(m[1] || '/');
          }
          const statusy = {};
          for (const a of adresy) statusy[a] = (await page.evaluate(async (x) => (await fetch(x, { method: 'HEAD' })).status, a));
          const istnieje = (p) => statusy[p] === 200;
          check('nawigacja SSR: 404 pod zagnieżdżonym adresem odpowiada 404', surowe['404.html'].status === 404, String(surowe['404.html'].status));
          // #123: przewijana poziomo tabela (.doc-table) jest osiągalna z klawiatury i ma nazwę (axe scrollable-region-focusable).
          const tabeleBezDostepu = [];
          let tabel = 0;
          for (const [plik, { html }] of Object.entries(surowe)) {
            for (const m of html.matchAll(/<div\b[^>]*\bclass="doc-table[^"]*"[^>]*>/g)) {
              tabel += 1;
              const t = m[0];
              if (!/\stabindex="0"/.test(t) || !/\srole="region"/.test(t) || !/\saria-(label="[^"]+"|labelledby="[^"]+")/.test(t)) tabeleBezDostepu.push(`${plik}: ${t}`);
            }
          }
          check(`tabele: ${tabel} kontenerów .doc-table z tabindex="0", role="region" i nazwą (#123)`, tabel > 0 && tabeleBezDostepu.length === 0, tabeleBezDostepu.join(' | '));
          for (const plik of STRONY) {
            const { html } = surowe[plik];
            const problemy = [
              ...sprawdzNawigacjeSsr(html, { plik, adres: plik === '404.html' ? '/nie-ma/takiej/strony' : undefined, idsGlownej, istnieje }),
              ...sprawdzOkruszkiSsr(html, { plik }),
            ];
            check(`nawigacja SSR ${plik}: skip link, 1 <nav>, adresy z src/config/nawigacja.mjs, stopka 5 kolumn, 0 martwych odnośników${plik === '404.html' ? ' (pod /nie-ma/takiej/strony)' : ''}, okruszki 1:1 z BreadcrumbList`,
              problemy.length === 0, problemy.slice(0, 6).join(' | '));
          }
          const martwe = Object.entries(statusy).filter(([, st]) => st !== 200);
          check(`nawigacja SSR: wszystkie ${adresy.size} lokalne adresy nagłówków i stopek odpowiadają 200`, martwe.length === 0, JSON.stringify(martwe));
          // #128: og:image wskazuje istniejący obraz o wymiarach z og:image:width/height; podstrony z filmem mają własny kadr.
          const ogZle = [];
          let ogWlasne = 0;
          for (const plik of STRONY.filter((x) => x !== '404.html')) {
            const { html } = surowe[plik];
            const meta = (w) => { const m = new RegExp(`<meta property="${w}" content="([^"]+)"`).exec(html); return m ? m[1] : null; };
            const obraz = meta('og:image');
            if (!obraz || !obraz.startsWith('https://revagy.pl/')) { ogZle.push(`${plik}: ${obraz}`); continue; }
            const sciezka = obraz.slice('https://revagy.pl'.length);
            if (sciezka !== '/assets/img/og.jpg') ogWlasne += 1;
            const wym = await page.evaluate((u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = () => ok(null); i.src = u; }), sciezka);
            if (!wym || String(wym[0]) !== meta('og:image:width') || String(wym[1]) !== meta('og:image:height')) ogZle.push(`${plik}: ${sciezka} ${JSON.stringify(wym)} vs ${meta('og:image:width')}×${meta('og:image:height')}`);
          }
          check(`udostępnianie: og:image istnieje i ma podane wymiary, ${ogWlasne} podstron z własnym kadrem (#128)`, ogZle.length === 0 && ogWlasne >= 8, ogZle.join(' | '));
          await context.close();
        }

        // 9b. Desktop 1024, 1280, 1440: pasek 72 px, etykiety w jednym wierszu, pełnoszerokie jasne panele, maszyna stanów
        for (const szer of [1024, 1280, 1440]) {
          const { context, page, log } = await otworz({ width: szer, height: 900 }, '/finanse.html');
          const pasek = await page.evaluate(() => {
            const h = document.querySelector('body > header');
            const row = h.querySelector('.header-row');
            const prost = (s) => [...h.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; });
            return { wiersz: Math.round(row.getBoundingClientRect().height), naglowek: Math.round(h.getBoundingClientRect().height), elementy: prost('.header-row > .logo, .main-nav > *, .menu-cta > a'), przewijanie: document.documentElement.scrollWidth - document.documentElement.clientWidth };
          });
          const nachodza = pasek.elementy.some((a, i) => i > 0 && a[0] < pasek.elementy[i - 1][1] - 0.5);
          check(`nawigacja ${szer}: pasek 72 px, elementy w jednym wierszu bez nachodzenia i bez przewijania w poziomie`,
            pasek.wiersz === 72 && !nachodza && pasek.przewijanie === 0 && pasek.elementy.every(([, r]) => r <= szer), JSON.stringify(pasek));
          const wiersze = await page.evaluate(wierszeTekstuWPrzegladarce, '.main-nav > .nav-item > .nav-link, .main-nav > a, .menu-cta > a');
          check(`nawigacja ${szer}: etykiety paska i CTA w jednym wierszu`, wiersze.length === 6 && wiersze.every((w) => w.wiersze === 1), JSON.stringify(wiersze));
          await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
          await poKlatkach(page);
          const przyklejony = await page.evaluate(() => Math.round(document.querySelector('body > header').getBoundingClientRect().top));
          check(`nawigacja ${szer}: pasek przyklejony po przewinięciu`, przyklejony === 0, String(przyklejony));
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await page.mouse.move(szer / 2, 600);

          // trzy panele: podgląd po najechaniu (~100 ms), pełna szerokość, jasne tło, bez przyciemnienia strony
          for (let i = 0; i < 3; i++) {
            await page.mouse.move(szer / 2, 700);
            await czekajNa(page, () => [...document.querySelectorAll('.nav-item')].every((g) => !g.classList.contains('is-open')));
            await poAnimacjach(page);
            const b = await page.locator('.nav-item > .nav-link').nth(i).boundingBox();
            await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
            const odRazu = (await stan(page)).panele[i];
            await czekajNa(page, (k) => { const p = document.querySelectorAll('.nav-panel')[k]; const cs = getComputedStyle(p); return document.querySelectorAll('.nav-item')[k].classList.contains('is-open') && cs.visibility === 'visible' && Number(cs.opacity) === 1; }, i);
            await poAnimacjach(page);
            const panel = await page.evaluate((k) => {
              const p = document.querySelectorAll('.nav-panel')[k];
              const r = p.getBoundingClientRect();
              const h = document.querySelector('body > header').getBoundingClientRect();
              const cs = getComputedStyle(p);
              const pod = document.elementFromPoint(window.innerWidth / 2, Math.min(window.innerHeight - 5, r.bottom + 60));
              return { otwarty: document.querySelectorAll('.nav-item')[k].classList.contains('is-open'), aria: document.querySelectorAll('.nav-item > .nav-link')[k].getAttribute('aria-expanded'),
                l: Math.round(r.left), w: Math.round(r.width), klient: document.documentElement.clientWidth, gora: Math.round(r.top), dolNaglowka: Math.round(h.bottom), tlo: cs.backgroundColor, krycie: cs.opacity,
                linki: p.querySelectorAll('a').length, nakladka: Boolean(pod && pod.closest('header')) };
            }, i);
            check(`nawigacja ${szer}: panel ${i + 1} — podgląd po ~100 ms, pełna szerokość, jasne tło, ${NAWIGACJA_D064.grupy[i].linki.length} odnośniki, bez nakładki`,
              !odRazu && panel.otwarty && panel.aria === 'true' && panel.l === 0 && panel.w === panel.klient && Math.abs(panel.gora - panel.dolNaglowka) <= 1
              && panel.tlo === 'rgb(255, 255, 255)' && panel.krycie === '1' && panel.linki === NAWIGACJA_D064.grupy[i].linki.length && !panel.nakladka, JSON.stringify({ odRazu, ...panel }));
            if (szer === 1280 && zrzutyDir) await page.screenshot({ path: path.join(zrzutyDir, `nawigacja-${szer}-panel-${i + 1}.png`) });
          }
          // przełączenie między grupami bez pustej klatki (z otwartego podglądem panelu 3 na grupę 1)
          // Deterministycznie (#96): start dopiero przy w pełni widocznym panelu 3 i bez klasy nav-bez-animacji;
          // kursor jednym krokiem na przycisk grupy 1 (pointerleave grupy 3 i pointerenter grupy 1 w tym samym zdarzeniu,
          // bez przejścia przez szczelinę zależnego od timera zamknięcia 120 ms); ocena po zebraniu wszystkich 30 klatek,
          // a nie po sztywnej pauzie (wolna maszyna rysuje mniej klatek w tym samym czasie).
          await page.waitForFunction(() => {
            const p = document.querySelectorAll('.nav-panel')[2];
            const cs = getComputedStyle(p);
            return document.querySelectorAll('.nav-item')[2].classList.contains('is-open') && cs.visibility === 'visible' && Number(cs.opacity) === 1
              && !document.querySelector('body > header').classList.contains('nav-bez-animacji');
          }, null, { timeout: 5000 }).catch(() => {});
          await page.evaluate(() => {
            window.__klatki = [];
            const f = () => {
              const k = [...document.querySelectorAll('.nav-panel')].map((p) => { const cs = getComputedStyle(p); return cs.visibility === 'visible' ? Number(cs.opacity) : 0; });
              window.__klatki.push(Math.max(...k));
              if (window.__klatki.length < 30) requestAnimationFrame(f);
            };
            requestAnimationFrame(f);
          });
          const b0 = await page.locator('.nav-item > .nav-link').nth(0).boundingBox();
          await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
          await page.waitForFunction(() => window.__klatki.length >= 30, null, { timeout: 10000 }).catch(() => {});
          const klatki = await page.evaluate(() => window.__klatki);
          check(`nawigacja ${szer}: przełączenie panelu najechaniem bez pustej klatki`, klatki.length >= 10 && Math.min(...klatki) >= 0.99, JSON.stringify(klatki.map((x) => Math.round(x * 100) / 100)));
          // mostek szczeliny: z przycisku w dół do panelu
          const link0 = await page.locator('#panel-rozwiazania a').first().boundingBox();
          await page.mouse.move(link0.x + 10, link0.y + link0.height / 2, { steps: 8 });
          await page.waitForTimeout(400); // celowo: panel NIE może się zamknąć (timer zamknięcia 120 ms)
          check(`nawigacja ${szer}: przejście myszą z przycisku do panelu nie zamyka podglądu`, (await stan(page)).panele[0], JSON.stringify(await stan(page)));
          // Escape przy nieruchomym kursorze nad przyciskiem: zamyka, fokus na przycisku, bez ponownego otwarcia
          await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
          await poKlatkach(page, 3);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(400); // celowo: Escape NIE może ponownie otworzyć panelu
          const poEsc = await page.evaluate(() => ({ otwarte: document.querySelector('.nav-item').classList.contains('is-open'), fokus: document.activeElement === document.querySelector('.nav-item > .nav-link') }));
          check(`nawigacja ${szer}: Escape zamyka podgląd mimo kursora nad przyciskiem i oddaje fokus przyciskowi`, !poEsc.otwarte && poEsc.fokus, JSON.stringify(poEsc));
          await page.mouse.move(szer / 2, 700);
          await poKlatkach(page, 3);
          // #76: Escape przy kursorze poza grupą nie wycisza podglądu — pierwsze najechanie otwiera panel
          await page.focus('.nav-item >> nth=0 >> .nav-link');
          await page.keyboard.press('Enter');
          const poEnterDaleko = (await stan(page)).panele[0];
          await page.keyboard.press('Escape');
          await czekajNa(page, () => [...document.querySelectorAll('.nav-item')].every((g) => !g.classList.contains('is-open')));
          const poEscDaleko = await stan(page);
          await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2, { steps: 4 });
          await czekajNa(page, () => document.querySelectorAll('.nav-item')[0].classList.contains('is-open'));
          const poNajechaniuEsc = await stan(page);
          check(`nawigacja ${szer}: po Escape z kursorem poza grupą pierwsze najechanie otwiera podgląd (#76)`,
            poEnterDaleko && poEscDaleko.panele.every((x) => !x) && poNajechaniuEsc.panele.join() === 'true,false,false' && poNajechaniuEsc.rozwiniete[0] === 'true',
            JSON.stringify({ poEnterDaleko, poEscDaleko, poNajechaniuEsc }));
          await page.mouse.click(5, 700);
          await czekajNa(page, () => [...document.querySelectorAll('.nav-item')].every((g) => !g.classList.contains('is-open')));
          // przypięcie kliknięciem: wyjście myszy nie zamyka, najechanie innej grupy nie podmienia, drugi klik zamyka
          await page.click('.nav-item >> nth=0 >> .nav-link');
          await page.mouse.move(szer / 2, 700);
          await page.waitForTimeout(400); // celowo: przypięty panel NIE może się zamknąć
          const przypiety = (await stan(page)).panele[0];
          const b1 = await page.locator('.nav-item > .nav-link').nth(1).boundingBox();
          await page.mouse.move(b1.x + b1.width / 2, b1.y + b1.height / 2);
          await page.waitForTimeout(400); // celowo: najechanie innej grupy NIE może podmienić panelu
          const poNajechaniu = await stan(page);
          await page.click('.nav-item >> nth=0 >> .nav-link');
          await page.mouse.move(szer / 2, 700);
          await czekajNa(page, () => [...document.querySelectorAll('.nav-item')].every((g) => !g.classList.contains('is-open')));
          const poDrugimKliku = await stan(page);
          check(`nawigacja ${szer}: klik przypina panel, najechanie innej grupy go nie podmienia, ponowny klik zamyka`,
            przypiety && poNajechaniu.panele.join() === 'true,false,false' && poDrugimKliku.panele.every((x) => !x), JSON.stringify({ przypiety, poNajechaniu, poDrugimKliku }));
          // fokus klawiatury w panelu otwartym podglądem: wyjście myszy nie zamyka
          await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2);
          await czekajNa(page, () => document.querySelectorAll('.nav-item')[0].classList.contains('is-open'));
          await page.focus('#panel-rozwiazania a');
          await page.mouse.move(szer / 2, 700);
          await page.waitForTimeout(400); // celowo: fokus w panelu — NIE może się zamknąć
          check(`nawigacja ${szer}: fokus klawiatury w panelu — wyjście myszy nie zamyka`, (await stan(page)).panele[0], JSON.stringify(await stan(page)));
          await page.mouse.click(5, 700);
          await czekajNa(page, () => [...document.querySelectorAll('.nav-item')].every((g) => !g.classList.contains('is-open')));
          check(`nawigacja ${szer}: klik poza nagłówkiem zamyka panel`, (await stan(page)).panele.every((x) => !x), JSON.stringify(await stan(page)));
          // klawiatura W3C: Tab przechodzi po pasku bez otwierania; Enter otwiera, Spacja zamyka
          await page.focus('.header-row > .logo');
          const kolejnosc = [];
          for (let k = 0; k < 6; k++) {
            await page.keyboard.press('Tab');
            kolejnosc.push(await page.evaluate(() => document.activeElement.textContent.replace(/\s+/g, ' ').trim()));
          }
          const poTab = await stan(page);
          check(`nawigacja ${szer}: Tab przechodzi po pasku w kolejności D-064 bez otwierania paneli`,
            JSON.stringify(kolejnosc) === JSON.stringify(['Rozwiązania', 'Dla działów', 'Wiedza', 'Przykłady wdrożeń', 'Policz oszczędność czasu', 'Umów konsultację']) && poTab.panele.every((x) => !x),
            JSON.stringify({ kolejnosc, poTab }));
          await page.focus('.nav-item >> nth=2 >> .nav-link');
          await page.keyboard.press('Enter');
          const poEnter = await stan(page);
          await page.keyboard.press('Tab');
          const wPanelu = await page.evaluate(() => document.activeElement.closest('#panel-wiedza') !== null);
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Space');
          const poSpacji = await stan(page);
          check(`nawigacja ${szer}: Enter otwiera (aria-expanded="true"), Tab wchodzi do panelu, Spacja zamyka`,
            poEnter.panele[2] && poEnter.rozwiniete[2] === 'true' && wPanelu && !poSpacji.panele[2] && poSpacji.rozwiniete[2] === 'false', JSON.stringify({ poEnter, wPanelu, poSpacji }));
          // stan aktywny: /finanse.html w grupie „Dla działów”
          const aktywny = await page.evaluate(() => {
            const a = document.querySelector('.main-nav a[aria-current="page"]');
            const b = document.querySelector('.nav-link.jest-aktywna');
            const po = b ? getComputedStyle(b, '::after') : null;
            return { href: a && a.getAttribute('href'), grupa: b && b.textContent.trim(), wskaznik: Boolean(po && po.content !== 'none' && parseFloat(po.height) >= 2) };
          });
          check(`nawigacja ${szer}: aria-current="page" na /finanse.html i widoczny wskaźnik grupy „Dla działów”`, aktywny.href === '/finanse.html' && aktywny.grupa === 'Dla działów' && aktywny.wskaznik, JSON.stringify(aktywny));
          check(`nawigacja ${szer}: brak błędów JS`, log.errors.length === 0, log.errors.join(' | '));
          await context.close();
        }

        // 9c. Telefon i tablet: zamknięty pasek, nakładka modalna, focus trap, Escape i przywrócenie przewinięcia
        const MOBILNE = [[320, 568], [360, 640], [390, 844], [430, 932], [768, 1024], [1020, 800], [640, 360], [844, 390]];
        for (const [w, h] of MOBILNE) {
          const poziomo = w > h && h <= 560;
          const { context, page, log } = await otworz({ width: w, height: h }, '/finanse.html', { extra: { hasTouch: true, isMobile: true } });
          const p = await page.evaluate(pomiarPaskaWPrzegladarce);
          const wysokosc = w <= 560 ? 64 : 72;
          const cele = [p.logo, p.kompakt, p.menu];
          check(`nawigacja ${w}×${h}: zamknięty pasek ${wysokosc} px — logo, „Konsultacja” i „Menu” w oknie, cele ≥ 44×44, bez przewijania w poziomie`,
            p.okno === w && p.klient === w && p.przewijanie === 0 && p.wiersz && p.wiersz.h === wysokosc && cele.every(Boolean)
            && cele.every((c) => c.l >= 0 && c.r <= w && !c.uciete) && p.kompakt.h >= 44 && p.kompakt.w >= 44 && p.menu.h >= 44 && p.menu.w >= 44
            && p.logo.r <= p.kompakt.l && p.kompakt.r <= p.menu.l, JSON.stringify(p));
          if (zrzutyDir && [320, 390, 640, 844, 1020].includes(w)) await page.screenshot({ path: path.join(zrzutyDir, `nawigacja-${w}x${h}-zamkniete.png`) });
          await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
          await poKlatkach(page);
          // Dotknięcie w miejscu przycisku (page.click przewijałby przyklejony element do jego miejsca w układzie).
          const przycisk = await page.locator('.menu-toggle').boundingBox();
          await page.mouse.click(przycisk.x + przycisk.width / 2, przycisk.y + przycisk.height / 2);
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await poAnimacjach(page);
          const n = await page.evaluate(pomiarNakladkiWPrzegladarce);
          const ctaOk = n.cta.length === 2 && n.cta.every((c) => c.h >= 44 && c.w >= 44 && c.t >= 0 && c.b <= n.okno.h);
          check(`nawigacja ${w}×${h}: otwarta nakładka role="dialog" aria-modal="true" aria-label="Menu główne" na cały ekran, fokus na „Zamknij”`,
            n.rola === 'dialog' && n.modal === 'true' && n.etykieta === 'Menu główne' && n.pokrywa && n.fokusWMenu && n.zamknij.w >= 44 && n.zamknij.h >= 44, JSON.stringify(n));
          check(`nawigacja ${w}×${h}: pionowe grupy (rozwinięta bieżąca „Dla działów”), cele ≥ 46 px, aria-current, CTA ≥ 44 px w oknie bez przewijania`,
            n.grupy.map((g) => g.rozwinieta).join() === 'false,true,false' && n.grupy[1].aktywna && n.grupy.every((g) => g.h >= 46) && n.linkiMin >= 46 && n.aktualna && ctaOk,
            JSON.stringify({ grupy: n.grupy, linkiMin: n.linkiMin, cta: n.cta }));
          check(`nawigacja ${w}×${h}: inert na <main>, stopce, okruszkach i skip linku; bez przewijania w poziomie`,
            n.inert.main && n.inert.footer && n.inert.skip && n.inert.okruszki && n.przewijanie === 0 && n.przewijanieMenu <= 0, JSON.stringify({ inert: n.inert, przewijanie: n.przewijanie, przewijanieMenu: n.przewijanieMenu }));
          if (poziomo) check(`nawigacja ${w}×${h}: w poziomie grupy w dwóch kolumnach`, new Set(n.grupy.map((g) => g.lewo)).size >= 2, JSON.stringify(n.grupy));
          // rozwinięcie kolejnej grupy bez zwijania bieżącej
          await page.click('.nav-item >> nth=0 >> .nav-link');
          const dwie = await stan(page);
          check(`nawigacja ${w}×${h}: można rozwinąć więcej niż jedną grupę`, dwie.rozwiniete.join() === 'true,true,false', JSON.stringify(dwie));
          if (zrzutyDir && [320, 390, 640, 844, 1020].includes(w)) {
            await poAnimacjach(page);
            await page.screenshot({ path: path.join(zrzutyDir, `nawigacja-${w}x${h}-otwarte.png`) });
          }
          // focus trap
          const wNakladce = [];
          const ile = await page.evaluate(() => [...document.querySelectorAll('#menu-glowne a, #menu-glowne button')].filter((e) => e.getClientRects().length).length);
          for (let k = 0; k < ile + 2; k++) { await page.keyboard.press('Tab'); wNakladce.push(await page.evaluate(() => document.getElementById('menu-glowne').contains(document.activeElement))); }
          for (let k = 0; k < ile + 2; k++) { await page.keyboard.press('Shift+Tab'); wNakladce.push(await page.evaluate(() => document.getElementById('menu-glowne').contains(document.activeElement))); }
          check(`nawigacja ${w}×${h}: Tab i Shift+Tab krążą wyłącznie w nakładce (${ile} elementów)`, wNakladce.every(Boolean), JSON.stringify(wNakladce));
          await page.keyboard.press('Escape');
          await czekajNa(page, () => !document.querySelector('.site-header').classList.contains('menu-open'));
          await poKlatkach(page);
          const poEsc = await page.evaluate(() => ({
            otwarte: document.querySelector('.site-header').classList.contains('menu-open'), fokus: document.activeElement === document.querySelector('.menu-toggle'),
            y: Math.round(window.scrollY), inert: [...document.querySelectorAll('[inert]')].length, overflow: getComputedStyle(document.documentElement).overflowY,
          }));
          check(`nawigacja ${w}×${h}: Escape zamyka, zdejmuje inert, odblokowuje przewijanie, przywraca scrollY i oddaje fokus „Menu”`,
            !poEsc.otwarte && poEsc.fokus && poEsc.y === 300 && poEsc.inert === 0 && poEsc.overflow !== 'hidden', JSON.stringify(poEsc));
          // powiększenie tekstu do 200% (WCAG 1.4.4): nic nie wychodzi poza okno i nie jest ucięte
          if (w <= 390) {
            await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; window.scrollTo({ top: 0, behavior: 'instant' }); });
            await poKlatkach(page);
            const z = await page.evaluate(pomiarPaskaWPrzegladarce);
            const wiersz = await page.evaluate(() => { const r = document.querySelector('.header-row'); return r.scrollWidth - r.clientWidth; });
            // Kryterium dotyczy paska: przy 200% treść strony może sama wymagać przewijania, pasek ma się zawinąć bez ucinania.
            check(`nawigacja ${w}×${h}: tekst 200% — logo, „Konsultacja” i „Menu” w szerokości okna, bez ucięcia, pasek bez przewijania w poziomie`,
              wiersz <= 0 && [z.logo, z.kompakt, z.menu].every((c) => c && c.l >= 0 && c.r <= z.klient && !c.uciete && c.h >= 44), JSON.stringify({ wiersz, ...z }));
          }
          check(`nawigacja ${w}×${h}: brak błędów JS`, log.errors.length === 0, log.errors.join(' | '));
          await context.close();
        }

        // 9d. Baner zgody widoczny (pierwsza wizyta): CTA w otwartym menu trafialne, bez scrollBy z analytics.js
        for (const [w, h] of [[320, 568], [390, 844]]) {
          const { context, page, log } = await otworz({ width: w, height: h }, '/finanse.html', { extra: { hasTouch: true, isMobile: true }, zgoda: null });
          await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
          await czekajNa(page, () => { const b = document.querySelector('.consent'); return Boolean(b && b.getBoundingClientRect().height); });
          const baner = await page.locator('.consent').isVisible().catch(() => false);
          if (zrzutyDir && w === 320) await page.screenshot({ path: path.join(zrzutyDir, `nawigacja-${w}x${h}-baner-zamkniete.png`) });
          await page.evaluate(() => { window.__scrollBy = 0; const o = window.scrollBy.bind(window); window.scrollBy = (...a) => { window.__scrollBy++; return o(...a); }; });
          const przycisk = await page.locator('.menu-toggle').boundingBox();
          await page.mouse.click(przycisk.x + przycisk.width / 2, przycisk.y + przycisk.height / 2);
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await poAnimacjach(page);
          const y0 = await page.evaluate(() => window.scrollY);
          const trafienia = await page.evaluate(() => [...document.querySelectorAll('.menu-cta a')].map((a) => {
            const r = a.getBoundingClientRect();
            const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return Boolean(e && (e === a || a.contains(e)));
          }));
          const ile = await page.evaluate(() => [...document.querySelectorAll('#menu-glowne a, #menu-glowne button')].filter((e) => e.getClientRects().length).length);
          for (let k = 0; k < ile; k++) await page.keyboard.press('Tab');
          const po = await page.evaluate(() => ({ scrollBy: window.__scrollBy, y: window.scrollY, banerInert: document.querySelector('.consent') && document.querySelector('.consent').inert }));
          if (zrzutyDir && w === 320) await page.screenshot({ path: path.join(zrzutyDir, `nawigacja-${w}x${h}-baner-otwarte.png`) });
          check(`nawigacja ${w}×${h} z banerem zgody: baner widoczny, w otwartym menu ma inert, środki obu CTA trafiają w CTA`,
            baner && po.banerInert === true && trafienia.length === 2 && trafienia.every(Boolean), JSON.stringify({ baner, trafienia, po }));
          check(`nawigacja ${w}×${h} z banerem zgody: fokus w menu nie wywołuje window.scrollBy z analytics.js i nie przewija tła`, po.scrollBy === 0 && po.y === y0, JSON.stringify({ y0, ...po }));
          const cta = await page.locator('.menu-cta a[href="/kontakt.html"]').boundingBox();
          await Promise.all([page.waitForURL('**/kontakt.html', { timeout: 10000 }).catch(() => {}), page.mouse.click(cta.x + cta.width / 2, cta.y + cta.height / 2)]);
          check(`nawigacja ${w}×${h} z banerem zgody: klik w środek „Umów konsultację” otwiera /kontakt.html`, new URL(page.url()).pathname === '/kontakt.html', page.url());
          check(`nawigacja ${w}×${h} z banerem zgody: brak błędów JS`, log.errors.length === 0, log.errors.join(' | '));
          await context.close();
        }

        // 9e. Zamykanie: X, kotwica /#kalkulator (strona główna i podstrona), zmiana szerokości, Wstecz
        {
          const widocznyKalkulator = (page) => page.evaluate(() => {
            const k = document.getElementById('kalkulator').getBoundingClientRect();
            const hd = document.querySelector('body > header').getBoundingClientRect();
            return { gora: Math.round(k.top), dolNaglowka: Math.round(hd.bottom), okno: window.innerHeight, otwarte: document.querySelector('.site-header').classList.contains('menu-open'),
              inert: document.querySelectorAll('[inert]').length, overflow: getComputedStyle(document.documentElement).overflowY };
          });
          const ok = (k) => !k.otwarte && k.inert === 0 && k.overflow !== 'hidden' && k.gora >= k.dolNaglowka - 1 && k.gora < k.okno;
          // #96: asercja z odpytywaniem — po ustaniu przewijania odczyt, a gdy jeszcze nie spełnia warunku (np. późne
          // przesunięcie układu po wczytaniu), kolejne odczyty do ~5 s zamiast jednej oceny po sztywnej pauzie.
          const kalkulatorPoPrzewinieciu = async (page) => {
            let k;
            for (let i = 0; i < 25; i++) {
              await poUstaniuPrzewijania(page);
              k = await widocznyKalkulator(page);
              if (ok(k)) break;
              await page.waitForTimeout(200);
            }
            return k;
          };
          // #96: reducedMotion — skok do kotwicy bez płynnego przewijania i bez rotacji listy w hero (app.js). Przy płynnym
          // przewijaniu rotacja listy w hero zmienia wysokość strony nad kalkulatorem o ~17 px w losowym momencie; gdy
          // trafi w trwające przewijanie, sekcja kończy 2 px pod paskiem (odtworzone pod obciążeniem CPU).
          const KOTWICA = { hasTouch: true, isMobile: true, reducedMotion: 'reduce' };
          let { context, page } = await otworz({ width: 390, height: 844 }, '/', { extra: KOTWICA });
          await page.click('.menu-toggle');
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await page.click('.menu-zamknij');
          await czekajNa(page, () => !document.querySelector('.site-header').classList.contains('menu-open') && document.activeElement === document.querySelector('.menu-toggle'));
          const poX = await page.evaluate(() => ({ otwarte: document.querySelector('.site-header').classList.contains('menu-open'), fokus: document.activeElement === document.querySelector('.menu-toggle') }));
          check('nawigacja 390: „Zamknij” (X) zamyka i oddaje fokus „Menu”', !poX.otwarte && poX.fokus, JSON.stringify(poX));
          await page.click('.menu-toggle');
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await page.click('.menu-cta a[href="/#kalkulator"]');
          // #96: zamiast sztywnych 1500 ms czekamy na koniec płynnego przewijania do sekcji
          await page.waitForFunction(() => location.hash === '#kalkulator', null, { timeout: 5000 }).catch(() => {});
          const k1 = await kalkulatorPoPrzewinieciu(page);
          check('nawigacja 390: /#kalkulator na stronie głównej — menu zamknięte, przewijanie odblokowane, kalkulator odsłonięty pod paskiem', ok(k1), JSON.stringify(k1));
          // Wstecz: wraca z #kalkulator i zamyka otwartą nakładkę
          await page.click('.menu-toggle');
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await page.goBack();
          await czekajNa(page, () => !document.querySelector('.site-header').classList.contains('menu-open') && location.hash === '');
          await poKlatkach(page);
          const wstecz = await page.evaluate(() => ({ otwarte: document.querySelector('.site-header').classList.contains('menu-open'), inert: document.querySelectorAll('[inert]').length, overflow: getComputedStyle(document.documentElement).overflowY, hash: location.hash }));
          check('nawigacja 390: Wstecz zamyka nakładkę i sprząta inert oraz blokadę przewijania', !wstecz.otwarte && wstecz.inert === 0 && wstecz.overflow !== 'hidden' && wstecz.hash === '', JSON.stringify(wstecz));
          // zmiana szerokości ponad 1020 px przy otwartej nakładce
          await page.click('.menu-toggle');
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await page.setViewportSize({ width: 1100, height: 844 });
          await czekajNa(page, () => !document.querySelector('.site-header').classList.contains('menu-open'));
          await poKlatkach(page);
          const szeroko = await page.evaluate(() => {
            const a = document.activeElement;
            const r = a && a.getBoundingClientRect();
            return { otwarte: document.querySelector('.site-header').classList.contains('menu-open'), inert: document.querySelectorAll('[inert]').length, overflow: getComputedStyle(document.documentElement).overflowY,
              fokus: a && a !== document.body && r.width > 0 && r.height > 0 && getComputedStyle(a).visibility === 'visible' ? (a.textContent || a.getAttribute('aria-label')).trim() : null };
          });
          check('nawigacja 390 → 1100: zmiana szerokości zamyka nakładkę, zdejmuje inert i przenosi fokus na widoczny element', !szeroko.otwarte && szeroko.inert === 0 && szeroko.overflow !== 'hidden' && Boolean(szeroko.fokus), JSON.stringify(szeroko));
          if (zrzutyDir) {
            for (const sz of [1020, 1021]) {
              await page.setViewportSize({ width: sz, height: 800 });
              await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
              await poAnimacjach(page);
              await page.screenshot({ path: path.join(zrzutyDir, `nawigacja-${sz}x800-prog.png`) });
            }
          }
          await context.close();
          ({ context, page } = await otworz({ width: 390, height: 844 }, '/finanse.html', { extra: KOTWICA }));
          await page.click('.menu-toggle');
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await Promise.all([page.waitForURL('**/#kalkulator', { timeout: 10000 }).catch(() => {}), page.click('.menu-cta a[href="/#kalkulator"]')]);
          await poZaladowaniu(page);
          const k2 = await kalkulatorPoPrzewinieciu(page);
          check('nawigacja 390: /#kalkulator z podstrony — strona główna z kalkulatorem odsłoniętym pod paskiem', new URL(page.url()).pathname === '/' && ok(k2), JSON.stringify({ url: page.url(), ...k2 }));
          await context.close();
        }

        // 9f. Ścieżka konwersji: „Konsultacja” z podstrony z UTM → /kontakt.html → formularz, fg_first_touch zachowany
        for (const [w, h, sel] of [[390, 844, '.cta-kompakt'], [1280, 800, '.menu-cta a[href="/kontakt.html"]']]) {
          const { context, page } = await otworz({ width: w, height: h }, '/finanse.html?utm_source=smoke-nawigacja&utm_medium=test', { extra: w < 900 ? { hasTouch: true, isMobile: true } : {} });
          await Promise.all([page.waitForURL('**/kontakt.html', { timeout: 10000 }).catch(() => {}), page.click(sel)]);
          await poZaladowaniu(page);
          const k = await page.evaluate(() => {
            const f = document.getElementById('kontakt-form');
            const cel = f || document.querySelector('.cta-mail');
            let ft;
            try { ft = JSON.parse(sessionStorage.getItem('fg_first_touch')); } catch (e) { ft = String(e); }
            cel.scrollIntoView({ block: 'center' });
            const r = cel.getBoundingClientRect();
            return { sciezka: location.pathname, formularz: Boolean(f), widoczny: r.width > 0 && r.height > 0 && getComputedStyle(cel).visibility === 'visible', ft };
          });
          check(`nawigacja ${w}: „${w < 900 ? 'Konsultacja' : 'Umów konsultację'}” z podstrony z UTM → /kontakt.html z widocznym formularzem, fg_first_touch z pierwszego wejścia`,
            k.sciezka === '/kontakt.html' && k.widoczny && k.ft && k.ft.utm_source === 'smoke-nawigacja' && k.ft.landing_path === '/finanse.html', JSON.stringify(k));
          await context.close();
        }

        // 9g. Bez JS i z zablokowanym nav.js: każda podstrona z menu osiągalna z <nav> na komputerze i telefonie
        const CELE = [...NAWIGACJA_D064.grupy.flatMap((g, i) => g.linki.map(([et, href]) => ({ et, href, grupa: i }))), { et: NAWIGACJA_D064.bezposredni[0], href: NAWIGACJA_D064.bezposredni[1], grupa: null }];
        for (const tryb of ['bez JS', 'zablokowany nav.js']) {
          for (const [w, h] of [[1280, 800], [390, 844]]) {
            const telefon = w < 900;
            const wyniki = [];
            const { context, page } = await otworz({ width: w, height: h }, '/polityka-prywatnosci.html', { js: tryb !== 'bez JS', extra: telefon ? { hasTouch: true, isMobile: true } : {}, zgoda: 'nie' });
            if (tryb === 'zablokowany nav.js') await context.route('**/assets/js/nav.js*', (r) => r.abort());
            for (const c of CELE) {
              await page.goto(`${base}/polityka-prywatnosci.html`, { waitUntil: 'load' });
              // Bez JS strona nie wykonuje skryptów (także requestAnimationFrame), więc czekanie w przeglądarce jest niemożliwe.
              if (tryb !== 'bez JS') await poKlatkach(page);
              const navJs = await page.evaluate(() => document.querySelector('.site-header').classList.contains('nav-js'));
              if (telefon) {
                await page.click('.menu-toggle');
              } else if (c.grupa !== null) {
                await page.hover(`.nav-item >> nth=${c.grupa} >> .nav-link`);
              }
              if (tryb === 'bez JS') await page.waitForTimeout(250); // celowo: bez JS nie da się czekać w przeglądarce
              else await poAnimacjach(page);
              const link = page.locator(`.main-nav a[href="${c.href}"]`);
              await link.scrollIntoViewIfNeeded().catch(() => {});
              const r = await link.boundingBox();
              const wOknie = Boolean(r && r.x >= 0 && r.x + r.width <= w && r.width > 0);
              await Promise.all([page.waitForURL(`**${c.href}`, { timeout: 5000 }).catch(() => {}), link.click({ timeout: 3000 }).catch(() => {})]);
              wyniki.push({ et: c.et, ok: !navJs && wOknie && new URL(page.url()).pathname === c.href });
            }
            const zle = wyniki.filter((x) => !x.ok).map((x) => x.et);
            check(`nawigacja ${tryb} (${w}×${h}): wszystkie podstrony z menu (${CELE.length}) klikalne z <nav>, odnośniki w oknie`, zle.length === 0, zle.join(' | '));
            await context.close();
          }
        }

        // 9g2. #77: bez JS przyciski grup nie mają aria-expanded / aria-controls (panele są widoczne, stan „zwinięte” byłby
        //      fałszywy); z nav.js każdy przycisk ma aria-expanded="false" i aria-controls wskazujące istniejący panel.
        for (const tryb of ['bez JS', 'zablokowany nav.js', 'z nav.js']) {
          for (const [w, h] of [[1280, 800], [390, 844]]) {
            const telefon = w < 900;
            const { context, page } = await otworz({ width: w, height: h }, '/finanse.html', { js: tryb !== 'bez JS', extra: telefon ? { hasTouch: true, isMobile: true } : {}, zgoda: 'nie' });
            if (tryb === 'zablokowany nav.js') {
              await context.route('**/assets/js/nav.js*', (r) => r.abort());
              await page.goto(`${base}/finanse.html`, { waitUntil: 'load' });
              await poKlatkach(page);
            }
            if (telefon) {
              await page.click('.menu-toggle');
            } else {
              await page.hover('.nav-item >> nth=0 >> .nav-link');
            }
            if (tryb === 'bez JS') {
              await page.waitForTimeout(700); // celowo: bez JS nie da się czekać w przeglądarce
            } else {
              if (tryb === 'z nav.js' && !telefon) await czekajNa(page, () => document.querySelector('.nav-item').classList.contains('is-open'));
              await poAnimacjach(page);
            }
            const d = await page.evaluate(() => ({
              navJs: document.querySelector('.site-header').classList.contains('nav-js'),
              przyciski: [...document.querySelectorAll('.main-nav .nav-item > .nav-link')].map((b) => {
                const p = b.parentElement.querySelector('.nav-panel');
                const cs = getComputedStyle(p);
                return { rozw: b.getAttribute('aria-expanded'), ster: b.getAttribute('aria-controls'), panel: p.id, widoczny: cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) > 0 };
              }),
            }));
            const ok = tryb === 'z nav.js'
              ? d.navJs && d.przyciski.length === 3 && d.przyciski.every((b) => b.ster === b.panel && b.rozw === String(b.widoczny))
              : !d.navJs && d.przyciski.length === 3 && d.przyciski.every((b) => b.rozw === null && b.ster === null) && d.przyciski.some((b) => b.widoczny);
            check(`nawigacja ${tryb} (${w}×${h}): aria-expanded / aria-controls zgodne z widocznością paneli (#77)`, ok, JSON.stringify(d));
            await context.close();
          }
        }

        // 9h. Zagnieżdżony adres 404: kod 404, skip link, pełny nagłówek i stopka, każdy odnośnik prowadzi do istniejącej strony
        {
          const { context, page, res } = await otworz({ width: 390, height: 844 }, '/nie-ma/takiej/strony', { extra: { hasTouch: true, isMobile: true } });
          const d = await page.evaluate(async () => {
            const linki = [...document.querySelectorAll('body > header a[href], body > footer a[href]')].map((a) => a.href).filter((u) => u.startsWith(location.origin));
            const statusy = {};
            for (const u of new Set(linki.map((x) => x.split('#')[0]))) statusy[u] = (await fetch(u, { method: 'HEAD' })).status;
            return { skip: document.body.firstElementChild.matches('a.skip[href="#start"]') && Boolean(document.getElementById('start')), nav: document.querySelectorAll('body > header nav').length, stopka: document.querySelectorAll('body > footer nav').length, linki: linki.length, statusy };
          });
          const zle = Object.entries(d.statusy).filter(([, st]) => st !== 200);
          check('nawigacja: /nie-ma/takiej/strony — 404, skip link, nagłówek z <nav>, stopka 5 kolumn, wszystkie odnośniki 200',
            res.status() === 404 && d.skip && d.nav === 1 && d.stopka === 5 && d.linki >= 20 && zle.length === 0, JSON.stringify({ status: res.status(), ...d, zle }));
          await page.click('.menu-toggle');
          await czekajNa(page, () => document.querySelector('.site-header').classList.contains('menu-open'));
          await Promise.all([page.waitForURL('**/agenci-ai.html', { timeout: 10000 }).catch(() => {}), page.click('.main-nav a[href="/agenci-ai.html"]').catch(() => {})]);
          check('nawigacja: z zagnieżdżonego 404 menu prowadzi do /agenci-ai.html (nie do 404)', new URL(page.url()).pathname === '/agenci-ai.html', page.url());
          await context.close();
        }

        // 9i. CLS nawigacji: przesunięcia z udziałem nagłówka i okruszków = 0; forced-colors i ograniczony ruch.
        // Liczą się przesunięcia po podmianie kroju (T-20261206-041): gdy czcionka dochodzi po pierwszym malowaniu
        // (zależnie od sieci, np. na produkcji), font-display: swap przesuwa napisy menu o kilka px. To osobny temat
        // (metryki krojów zastępczych), więc wpisy do 2 klatek po ostatnim zdarzeniu „loadingdone” są pomijane i podane w opisie.
        for (const [w, h, extra] of [[1280, 800, {}], [390, 844, { hasTouch: true, isMobile: true }]]) {
          for (const adres of ['/', '/finanse.html', '/kontakt.html']) {
            const { context, page } = await newPage(browser, { width: w, height: h }, extra, { enforceIsolation });
            await context.addInitScript(() => {
              try { localStorage.setItem('revagy-zgoda-analityka', 'nie'); } catch { /* brak pamięci */ }
              window.__revagyCzcionki = 0;
              document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(() => requestAnimationFrame(() => {
                window.__revagyCzcionki = Math.max(window.__revagyCzcionki, performance.now());
              })));
            });
            await page.goto(`${base}${adres}`, { waitUntil: 'load' });
            await poZaladowaniu(page);
            await page.waitForTimeout(500); // celowo: okno na przesunięcia układu (CLS)
            const cls = await page.evaluate(() => new Promise((ok) => {
              const wpisy = [];
              new PerformanceObserver((l) => wpisy.push(...l.getEntries())).observe({ type: 'layout-shift', buffered: true });
              setTimeout(() => {
                const granica = window.__revagyCzcionki;
                const zNaglowkiem = wpisy.filter((e) => !e.hadRecentInput && (e.sources || []).some((s) => s.node && s.node.nodeType === 1 && (s.node.closest('body > header') || s.node.closest('.okruszki'))));
                const suma = (l) => l.reduce((a, e) => a + e.value, 0);
                ok({ razem: Math.round(wpisy.reduce((a, e) => a + (e.hadRecentInput ? 0 : e.value), 0) * 10000) / 10000,
                  naglowek: suma(zNaglowkiem.filter((e) => e.startTime > granica)),
                  podmianaKroju: Math.round(suma(zNaglowkiem.filter((e) => e.startTime <= granica)) * 10000) / 10000 });
              }, 300);
            }));
            check(`nawigacja CLS ${adres} (${w}): 0 przesunięć nagłówka i okruszków (CLS strony ${cls.razem}, przy podmianie kroju ${cls.podmianaKroju})`, cls.naglowek === 0, JSON.stringify(cls));
            await context.close();
          }
        }
        // 9j. Wysokość nagłówka strony głównej równa bazie sprzed T-053 (73 px na 1280, 65 px na 390 z obramowaniem 1 px).
        // Porównanie geometrii z bazą (sekcja 6) mierzy stary HTML nagłówka z nowym styles.css, więc dla nagłówka
        // nie jest miarodajne; tu wartości bazy są wpisane wprost (pomiar dist z origin/main b2fadeb).
        for (const [w, h, wys, extra] of [[1280, 800, 73, {}], [390, 844, 65, { hasTouch: true, isMobile: true }]]) {
          const { context, page } = await otworz({ width: w, height: h }, '/', { extra: { ...extra, reducedMotion: 'reduce' } });
          const hh = await page.evaluate(() => Math.round(document.querySelector('body > header').getBoundingClientRect().height * 100) / 100);
          check(`nawigacja: nagłówek strony głównej ${w}×${h} ma ${wys} px jak baza sprzed T-053`, hh === wys, String(hh));
          await context.close();
        }
        {
          const { context, page } = await otworz({ width: 1280, height: 800 }, '/finanse.html', { extra: { forcedColors: 'active', reducedMotion: 'reduce' } });
          await page.click('.nav-item >> nth=0 >> .nav-link');
          await poKlatkach(page);
          const fc = await page.evaluate(() => { const cs = getComputedStyle(document.querySelector('#panel-rozwiazania')); return { ramka: cs.borderBottomStyle, czas: cs.transitionDuration }; });
          check('nawigacja: forced-colors — panel z widoczną ramką; ograniczony ruch — bez animacji panelu', fc.ramka !== 'none' && fc.czas.split(',').every((x) => parseFloat(x) <= 0.01), JSON.stringify(fc));
          await context.close();
        }
      }
    });

  } finally {
    await browser.close();
    if (harness) harness.close();
  }

  const failed = results.filter((r) => r.ok === false);
  for (const r of results) {
    console.log(`${r.ok === null ? 'POMINIĘTY' : r.ok ? 'OK       ' : 'BŁĄD     '} ${r.name}${r.detail && r.ok !== true ? `  [${r.detail}]` : ''}`);
  }
  console.log('\nCzas sekcji (s): ' + czasySekcji.map((c) => `${c.id} ${c.s}`).join(' · '));
  if (wybraneSekcje) console.log(`Uruchomione sekcje: ${[...wybraneSekcje].join(', ')} (filtr --sekcje)`);
  for (const n of niestabilne) {
    console.log(`NIESTABILNA sekcja ${n.id} (${n.tytul}): przeszła dopiero w drugim przebiegu; za pierwszym: ${n.bledy.join(' | ')}`);
  }
  const passed = results.filter((r) => r.ok === true).length;
  console.log(`\n${base}: ${passed} z ${results.length} przeszło, ${failed.length} błędów, ${results.length - passed - failed.length} pominiętych`);
  zakoncz(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); zakoncz(1); });

module.exports = { startLocalHarness, SECURITY_HEADERS, MATOMO_MOCK_JS, CLARITY_MOCK_JS, CLARITY_TAG, BAZA_PATH };
