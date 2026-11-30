#!/usr/bin/env node
/* Test dymny strony REVAGY w Chromium (Playwright). Kończy się kodem 1, jeśli coś nie przejdzie.

   Lokalnie z wbudowanym serwerem TLS/HTTPS dla dist/ lub site/ (pełne testy zgody i nagłówków):
                    node tools/smoke-test.cjs --serve=dist
                    node tools/smoke-test.cjs --serve=site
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

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const path = require('node:path');
const { wczytajBaze } = require('./lib/baza.cjs');
const { wczytajPodstrony, wczytajGeometrie } = require('./lib/dane.cjs');
const {
  zmierzWysokosciWPrzegladarce, porownajWysokosci, zbierzStyleWPrzegladarce, roznicaStylow,
  sprawdzMenuHref, proporcje16x9, ocenRamkeFilmu, nazwaZrzutu, adresKanoniczny,
} = require('./lib/smoke.cjs');

const args = process.argv.slice(2);
const serveArg = args.find((a) => a.startsWith('--serve='));
const localHarnessArg = args.find((a) => a.startsWith('--local-harness='));
const zrzutyArg = args.find((a) => a.startsWith('--zrzuty='));
const zrzutyDir = zrzutyArg ? path.resolve(zrzutyArg.slice('--zrzuty='.length)) : null;
let mapTo = (args.find((a) => a.startsWith('--map=')) || '').slice(6);
let baseArg = args.find((a) => !a.startsWith('--'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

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
  const certDir = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-smoke-tls-'));
  const keyPath = path.join(certDir, 'key.pem');
  const certPath = path.join(certDir, 'cert.pem');
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
    '-keyout', keyPath, '-out', certPath, '-days', '1',
    '-subj', '/CN=revagy.pl',
    '-addext', 'subjectAltName=DNS:revagy.pl,DNS:www.revagy.pl',
  ], { stdio: 'ignore' });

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

    if (pathname === '/') pathname = '/index.html';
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

  const tlsServer = https.createServer({
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath),
  }, handler);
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
            fs.rmSync(certDir, { recursive: true, force: true });
          },
        });
      });
    });
  });
}

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok), detail }); };
const skip = (name, why) => { results.push({ name, ok: null, detail: why }); };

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

// Po załadowaniu strony: czekamy na kroje pisma i chwilę na skrypty.
async function poZaladowaniu(page, ms = 400) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(ms);
}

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
    else if (!baza && !bazaPomin) bazaPomin = 'brak bazy (REVAGY_BAZA_PLIK, REVAGY_BAZA_REF / GITHUB_BASE_REF, tools/baseline/index.baza.html)';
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
    {
      const { context, page, log } = await newPage(browser, { width: 1440, height: 900 }, {}, { enforceIsolation });
      const res = await page.goto(`${base}/`, { waitUntil: 'load' });
      await page.waitForTimeout(1200);

      if (isLocalHarness) {
        const hdrs = res.headers();
        check('harness: jawny niepubliczny port (nie 443)', baseUrl.port !== '' && baseUrl.port !== '443', `port=${baseUrl.port}`);
        check('harness: marker lokalnego artefaktu X-Revagy-Local-Harness zgodny', hdrs['x-revagy-local-harness'] === expectedHarnessRoot, `${hdrs['x-revagy-local-harness']} vs ${expectedHarnessRoot}`);
      }

      check('strona główna odpowiada 200', res.status() === 200, String(res.status()));
      check('tytuł zawiera REVAGY', (await page.title()).includes('REVAGY'));
      check('baner zgody widoczny przy pierwszej wizycie', await page.locator('.consent').isVisible());
      // T-024: baner mówi, że statystyki trafiają także do Microsoft Clarity.
      const tekstBanera = (await page.locator('.consent').innerText()).replace(/\s+/g, ' ');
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

      await page.hover('.nav-item.has-panel >> nth=0');
      await page.click('.nav-item.has-panel >> nth=0 >> .nav-link');
      check('menu rozwijane otwiera się', await page.evaluate(() => document.querySelector('.nav-item').classList.contains('is-open')));
      await page.keyboard.press('Escape');
      check('menu zamyka się klawiszem Esc', await page.evaluate(() => !document.querySelector('.nav-item').classList.contains('is-open')));

      await page.focus('.nav-item.has-panel >> nth=1 >> .nav-link');
      await page.click('.nav-item.has-panel >> nth=1 >> .nav-link');
      check('menu drugie otwiera się po fokusie/kliku', await page.evaluate(() => document.querySelectorAll('.nav-item.has-panel')[1].classList.contains('is-open')));
      await page.keyboard.press('Escape');

      await scrollTo(page, '#kalkulator');
      await page.fill('#calc-people', '20');
      await page.fill('#calc-hours', '10');
      await page.fill('#calc-rate', '100');
      await page.click('label[for="share-80"]');
      await page.waitForTimeout(700);
      const calc = await page.evaluate(() => ['res-hours', 'res-year', 'res-fte'].map((id) => document.getElementById(id).textContent.replace(/\s/g, '')));
      check('kalkulator liczy zgodnie ze wzorem (693 h, 831 000 zł, 4,3 etatu)', calc.join('|') === '693|831000|4,3', calc.join('|'));

      await page.evaluate(() => {
        const s = document.querySelectorAll('.story-step')[2];
        window.scrollTo({ top: window.scrollY + s.getBoundingClientRect().top - 250, behavior: 'instant' });
      });
      await page.waitForTimeout(500);
      const story = await page.evaluate(() => ({
        pane: [...document.querySelectorAll('.pane')].findIndex((p) => p.classList.contains('is-active')),
        top: Math.round(document.querySelector('.story-stage').getBoundingClientRect().top),
      }));
      check('sekcja procesu: przyklejony ekran pokazuje krok 3', story.pane === 2 && story.top > 60 && story.top < 400, JSON.stringify(story));

      await scrollTo(page, '#zastosowania');
      await page.waitForTimeout(400);
      const before = await page.evaluate(() => document.querySelector('[data-carousel]').scrollLeft);
      await page.click('[data-car-next]');
      await page.waitForTimeout(900);
      const afterArrow = await page.evaluate(() => document.querySelector('[data-carousel]').scrollLeft);
      check('karuzela przewija się strzałką', afterArrow > before + 200);
      await page.locator('[data-carousel]').focus();
      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(700);
      check('karuzela obsługuje klawiaturę (ArrowLeft)', (await page.evaluate(() => document.querySelector('[data-carousel]').scrollLeft)) < afterArrow - 100);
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
      await page.waitForTimeout(600);
      const heroPrzed = await page.evaluate(() => { const v = document.getElementById('hero-video'); const b = document.querySelector('[data-video-pause="hero-video"]'); return { jest: Boolean(v && b), paused: v ? v.paused : null, pressed: b ? b.getAttribute('aria-pressed') : null }; });
      await page.click('[data-video-pause="hero-video"]');
      await page.waitForTimeout(200);
      const heroPauza = await page.evaluate(() => { const v = document.getElementById('hero-video'); const b = document.querySelector('[data-video-pause="hero-video"]'); return { paused: v.paused, pressed: b.getAttribute('aria-pressed'), label: b.getAttribute('aria-label') }; });
      await page.click('[data-video-pause="hero-video"]');
      await page.waitForTimeout(400);
      const heroWznowienie = await page.evaluate(() => { const v = document.getElementById('hero-video'); const b = document.querySelector('[data-video-pause="hero-video"]'); return { paused: v.paused, pressed: b.getAttribute('aria-pressed') }; });
      check('film w hero: przycisk wstrzymuje i wznawia, zmienia się tylko aria-pressed',
        heroPrzed.jest && heroPrzed.paused === false && heroPrzed.pressed === 'false'
        && heroPauza.paused === true && heroPauza.pressed === 'true' && heroPauza.label === 'Wstrzymaj film w tle'
        && heroWznowienie.paused === false && heroWznowienie.pressed === 'false',
        JSON.stringify({ heroPrzed, heroPauza, heroWznowienie }));
      // Film pulpitu w sekcji „Możliwości” ma własny przycisk wstrzymania (T-045, WCAG 2.2.2): ten sam handler
      // data-video-pause, stała nazwa, zmienia się tylko aria-pressed.
      await scrollTo(page, '.card-video', 200);
      await page.waitForTimeout(1200);
      const stanPulpitu = () => page.evaluate(() => {
        const v = document.getElementById('dashboard-video');
        const b = document.querySelector('[data-video-pause="dashboard-video"]');
        return { jest: Boolean(v && b), paused: v ? v.paused : null, pressed: b ? b.getAttribute('aria-pressed') : null, label: b ? b.getAttribute('aria-label') : null };
      });
      const pulpitPrzed = await stanPulpitu();
      const pulpitMiejsce = await page.evaluate(pomiarPrzyciskuPulpituWPrzegladarce);
      await page.click('[data-video-pause="dashboard-video"]');
      await page.waitForTimeout(200);
      const pulpitPauza = await stanPulpitu();
      await page.click('[data-video-pause="dashboard-video"]');
      await page.waitForTimeout(400);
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
      await page.waitForTimeout(300);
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
      await page.waitForTimeout(1500);
      const videos = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => ({ src: v.currentSrc.split('/').pop().split('?')[0], ready: v.readyState })));
      check('3 filmy mają wybrane źródło', videos.length === 3 && videos.every((v) => /\.(webm|mp4)$/.test(v.src)), JSON.stringify(videos));
      check('film z agentem odtwarza się w kadrze', await page.evaluate(() => { const v = document.querySelector('[data-main-video]'); return !v.paused && v.readyState >= 2; }));
      await page.click('[data-video-toggle]');
      await page.waitForTimeout(200);
      const pausedAfterToggle = await page.evaluate(() => document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'true');
      const ariaPauza = await page.evaluate(() => { const b = document.querySelector('[data-video-toggle]'); return { label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed') }; });
      await page.click('[data-video-toggle]');
      await page.waitForTimeout(200);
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
      await page.waitForTimeout(700);
      check('FAQ rozwija odpowiedź', await page.evaluate(() => document.querySelector('#qa-3').getBoundingClientRect().height > 40));

      await scrollTo(page, '#kontakt');
      const mail = await page.getAttribute('.cta-mail', 'href');
      check('kontakt prowadzi na kontakt@revagy.pl', mail.startsWith('mailto:kontakt@revagy.pl'), mail);
      await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      await page.click('[data-copy]');
      await page.waitForTimeout(300);
      check('„Kopiuj adres” potwierdza skopiowanie lub pokazuje adres', /Skopiowano|kontakt@revagy\.pl/.test(await page.textContent('[data-copy-msg]')));
      check('stopka zawiera NIP 7441749535', (await page.textContent('.footer-legal')).includes('7441749535'));

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check('brak przewijania w poziomie (1440 px)', overflow === 0, String(overflow));
      const cookies = await context.cookies();
      check('bez decyzji: zero ciasteczek i zero żądań do statystyk', cookies.length === 0 && log.stats.length === 0, `ciasteczka=${cookies.length} żądania=${log.stats.length}`);
      const clarityBezZgody = await page.evaluate(() => ({
        znacznik: Boolean(document.querySelector('script[src^="assets/js/clarity.js"]')),
        tag: document.querySelectorAll('script[src*="clarity.ms"]').length,
        fn: typeof window.clarity,
      }));
      check('bez decyzji: clarity.js jest na stronie, ale zero żądań do clarity.ms i brak tagu Clarity',
        clarityBezZgody.znacznik && clarityBezZgody.tag === 0 && clarityBezZgody.fn === 'undefined' && log.clarity.length === 0,
        JSON.stringify({ ...clarityBezZgody, zadania: log.clarity }));

      // Odmowa zgody
      await page.click('[data-consent="nie"]');
      await page.click('a.btn-dark[href="#kontakt"]');
      await page.waitForTimeout(500);
      const stored = await page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka'));
      check('odmowa: baner znika, decyzja zapisana, statystyki milczą', stored === 'nie' && !(await page.locator('.consent').count()) && log.stats.length === 0, `zapis=${stored} żądania=${log.stats.length}`);

      // Przeładowanie po odmowie
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(500);
      const storedReload = await page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka'));
      const cookiesReload = await context.cookies();
      check('odmowa po przeładowaniu: baner nie wraca, 0 żądań i 0 ciasteczek', storedReload === 'nie' && (await page.locator('.consent').count()) === 0 && log.stats.length === 0 && cookiesReload.length === 0);
      check('odmowa: zero żądań do clarity.ms (także po przeładowaniu)', log.clarity.length === 0 && (await page.locator('script[src*="clarity.ms"]').count()) === 0, log.clarity.join(' | '));

      check('brak błędów JS i naruszeń CSP', log.errors.length === 0, log.errors.join(' | '));
      check('brak nieudanych żądań', log.failed.length === 0 && log.blockedExternal.length === 0, [...log.failed, ...log.blockedExternal].join(' | '));
      await context.close();
    }

    /* ---------- 2. Komputer: zgoda, zdarzenia, zapamiętana zgoda po reloadzie i wycofanie ---------- */
    {
      const { context, page, log } = await newPage(browser, { width: 1440, height: 900 }, {}, { enforceIsolation });
      await page.goto(`${base}/`, { waitUntil: 'load' });
      await page.click('[data-consent="tak"]');
      await page.waitForTimeout(800);
      await page.click('.hero-cta .btn-light');
      await scrollTo(page, '#kalkulator');
      await page.waitForTimeout(1200);
      await page.fill('#calc-people', '15');
      await page.dispatchEvent('#calc-people', 'input');
      await page.waitForTimeout(2300); // debounce 2000ms w analytics.js
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await page.waitForTimeout(600);
      await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      await page.waitForTimeout(200);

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

        // Zapamiętana zgoda po reloadzie
        log.stats.length = 0;
        log.clarity.length = 0;
        await page.evaluate(() => { sessionStorage.removeItem('__revagy_paq_log'); sessionStorage.removeItem('__revagy_clarity_log'); });
        await page.reload({ waitUntil: 'load' });
        await page.waitForTimeout(800);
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

        // Wycofanie zgody przez Ustawienia prywatności w stopce
        await page.click('footer [data-consent-open]');
        check('po decyzji można otworzyć Ustawienia prywatności ze stopki', await page.locator('.consent').isVisible());
        log.stats.length = 0;
        log.clarity.length = 0;
        await Promise.all([
          page.waitForNavigation({ waitUntil: 'load' }),
          page.click('[data-consent="nie"]'),
        ]);
        await page.waitForTimeout(600);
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

    /* ---------- 3. Host poza revagy.pl / www.revagy.pl (gdy uruchomiono --serve) ---------- */
    if (harness) {
      const { context, page, log } = await newPage(browser, { width: 1280, height: 800 }, {}, { enforceIsolation: true });
      await page.goto(`${harness.httpBase}/`, { waitUntil: 'load' });
      await page.click('[data-consent="tak"]');
      await page.waitForTimeout(700);
      const paqLen = await page.evaluate(() => (Array.isArray(window._paq) ? window._paq.length : -1));
      const choice = await page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka'));
      check('hostname poza revagy.pl/www.revagy.pl: tracker zablokowany mimo lokalnej zgody', choice === 'tak' && log.stats.length === 0 && paqLen === 0, `choice=${choice} stats=${log.stats.length} paq=${paqLen}`);
      check('hostname poza revagy.pl/www.revagy.pl: Clarity zablokowane mimo lokalnej zgody', log.clarity.length === 0, log.clarity.join(' | '));
      check('hostname nieprodukcyjny: brak błędów JS', log.errors.length === 0, log.errors.join(' | '));
      await context.close();
    }

    /* ---------- 4. Podstrony, 404, endpointy SEO, .git 403, Range ---------- */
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
      check('kontakt: brak błędów', log.errors.length === 0 && log.failed.length === 0, [...log.errors, ...log.failed].join(' | '));

      const lostRes = await page.goto(`${base}/nie/ma/takiej-strony`, { waitUntil: 'load' });
      const custom = await page.evaluate(() => document.body.textContent.includes('BŁĄD 404'));
      if (custom) {
        check('nieistniejący adres: kod 404 i własna strona błędu ze stylami', lostRes.status() === 404 && await page.evaluate(() => getComputedStyle(document.querySelector('.lost')).borderRadius !== '0px'), String(lostRes.status()));
      } else {
        skip('własna strona 404', 'ten serwer nie ma skonfigurowanej strony 404 (sprawdzane na nginx / --serve)');
      }

      // S-04 (T-047): pierwsze wejście z kampanii przez stronę 404 i politykę prywatności zapisuje fg_first_touch,
      // a przejście na stronę główną go nie nadpisuje (formularz wyśle źródło pierwszego wejścia).
      for (const [adres, sciezka] of [['/nie/ma/takiej-strony?utm_source=smoke-404', '/nie/ma/takiej-strony'], ['/polityka-prywatnosci.html?utm_source=smoke-polityka', '/polityka-prywatnosci.html']]) {
        const { context: ctxW, page: pw } = await newPage(browser, { width: 1280, height: 900 }, {}, { enforceIsolation });
        const czytaj = () => pw.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('fg_first_touch')); } catch (e) { return `błąd: ${e.message}`; } });
        await pw.goto(`${base}${adres}`, { waitUntil: 'load' });
        await pw.waitForTimeout(300);
        const pierwszy = await czytaj();
        await pw.goto(`${base}/?utm_source=drugie-wejscie`, { waitUntil: 'load' });
        await pw.waitForTimeout(300);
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

    /* ---------- 5. Telefon (390×844) ---------- */
    {
      const { context, page, log } = await newPage(browser, { width: 390, height: 844 }, { hasTouch: true, isMobile: true }, { enforceIsolation });
      await page.goto(`${base}/`, { waitUntil: 'load' });
      await page.waitForTimeout(600);
      // Na telefonie baner pojawia się dopiero po przewinięciu (T-039): przewijamy, odrzucamy, wracamy na górę.
      await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
      await page.click('[data-consent="nie"]');
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(300);
      await page.click('.menu-toggle');
      await page.waitForTimeout(400);
      check('telefon: menu się otwiera', await page.evaluate(() => !document.querySelector('#mobile-menu').hidden));
      await page.click('#mobile-menu a[href="#proces"]');
      await page.waitForTimeout(1000);
      check('telefon: menu zamyka się po wyborze', await page.evaluate(() => document.querySelector('#mobile-menu').hidden));
      const fit = await page.evaluate(() => {
        const d = document.querySelector('.device').getBoundingClientRect();
        return { left: Math.round(d.left), right: Math.round(d.right), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      check('telefon: ekran procesu mieści się, brak przewijania w poziomie', fit.left >= 12 && fit.right <= 378 && fit.over === 0, JSON.stringify(fit));
      await scrollTo(page, '.card-video', 120);
      await page.waitForTimeout(500);
      const pulpitTelefon = await page.evaluate(pomiarPrzyciskuPulpituWPrzegladarce);
      check('telefon: przycisk filmu pulpitu ≥ 44×44 px w prawym górnym rogu karty, na wierzchu, nie zachodzi na tekst karty',
        pomiarPrzyciskuPulpituOk(pulpitTelefon), JSON.stringify(pulpitTelefon));
      check('telefon: brak błędów', log.errors.length === 0 && log.failed.length === 0, [...log.errors, ...log.failed].join(' | '));
      await context.close();
    }

    /* ---------- 6. Geometria strony głównej względem bazy (tylko --serve) ---------- */
    if (harness && baza) {
      let pominiete = [];
      try { pominiete = wczytajGeometrie(repoRoot); } catch (e) { check('geometria: plik etapu czytelny', false, e.message); }
      for (const { viewport, extra } of PODGLADY) {
        const pomiar = async (adres) => {
          const { context, page } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
          await page.goto(`${base}${adres}`, { waitUntil: 'load' });
          await poZaladowaniu(page, 600);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await page.waitForTimeout(200);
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

    /* ---------- 7. Zrzuty strony głównej (--zrzuty) ---------- */
    if (zrzutyDir) {
      fs.mkdirSync(zrzutyDir, { recursive: true });
      for (const { szer, viewport, extra } of PODGLADY) {
        const { context, page } = await newPage(browser, viewport, { ...extra, reducedMotion: 'reduce' }, { enforceIsolation });
        await page.goto(`${base}/`, { waitUntil: 'load' });
        await poZaladowaniu(page, 600);
        await page.screenshot({ path: path.join(zrzutyDir, nazwaZrzutu('/', szer)), fullPage: true });
        await context.close();
      }
    }

    /* ---------- 8. Podstrony z tools/podstrony.json ---------- */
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

      for (const strona of podstrony) {
        const adres = `/${strona.plik}`;
        const p = strona.plik;
        for (const { szer, viewport, extra } of PODGLADY) {
          const { context, page, log } = await newPage(browser, viewport, extra, { enforceIsolation });
          const res = await page.goto(`${base}${adres}`, { waitUntil: 'load' });
          await poZaladowaniu(page, 600);
          check(`${p} (${szer}): odpowiada 200`, res && res.status() === 200, res ? String(res.status()) : 'brak odpowiedzi');
          // Baner zgody nie może zasłaniać przycisków filmu i menu.
          if (await page.locator('[data-consent="nie"]').count()) await page.click('[data-consent="nie"]');

          if (szer === 1280) {
            const adresy = await page.evaluate(() => ({
              canonical: document.querySelector('link[rel=canonical]') && document.querySelector('link[rel=canonical]').getAttribute('href'),
              ogUrl: document.querySelector('meta[property="og:url"]') && document.querySelector('meta[property="og:url"]').getAttribute('content'),
            }));
            check(`${p}: adres kanoniczny i og:url to ${adresKanoniczny(p)}`, adresy.canonical === adresKanoniczny(p) && adresy.ogUrl === adresKanoniczny(p), JSON.stringify(adresy));
            const hrefs = await page.evaluate(() => [...document.querySelectorAll('header .main-nav a[href], #mobile-menu a[href]')].map((a) => a.getAttribute('href')));
            const menu = sprawdzMenuHref(hrefs, idsGlownej);
            check(`${p}: menu w nagłówku prowadzi do ./#sekcja na stronie głównej`, menu.length === 0, menu.join(' | '));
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
              await page.waitForTimeout(300);
              const po = await stanQa();
              await page.locator('[data-faq] .qa').nth(1).locator('button').click();
              await page.waitForTimeout(300);
              const znow = await stanQa();
              check(`${p}: FAQ — pytanie rozwija się i zwija`, !przed.open && przed.aria === 'false' && po.open && po.aria === 'true' && !znow.open && znow.aria === 'false',
                JSON.stringify({ przed, po, znow }));
            } else {
              skip(`${p}: FAQ — rozwijanie`, `na stronie jest ${liczbaQa} pytań`);
            }

            // Pierwsze wejście (wejscie.js): zapis fg_first_touch, bez nadpisania przy kolejnym wejściu w tej samej sesji
            {
              const { context: ctxW, page: pw } = await newPage(browser, viewport, extra, { enforceIsolation });
              const czytaj = () => pw.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('fg_first_touch')); } catch (e) { return `błąd: ${e.message}`; } });
              await pw.goto(`${base}${adres}?utm_source=test-wejscie`, { waitUntil: 'load' });
              await pw.waitForTimeout(300);
              const pierwszy = await czytaj();
              await pw.goto(`${base}${adres}?utm_source=drugie-wejscie`, { waitUntil: 'load' });
              await pw.waitForTimeout(300);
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
            const ok = await page.locator('.menu-toggle').count() && await page.locator('#mobile-menu').count();
            let otwarte = false;
            let zamkniete = false;
            if (ok) {
              await page.click('.menu-toggle');
              await page.waitForTimeout(400);
              otwarte = await page.evaluate(() => !document.querySelector('#mobile-menu').hidden);
              await page.click('.menu-toggle');
              await page.waitForTimeout(400);
              zamkniete = await page.evaluate(() => document.querySelector('#mobile-menu').hidden);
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
              await page.waitForTimeout(1500);
              const v = await page.evaluate(() => { const x = document.querySelector('[data-main-video]'); return { src: x.currentSrc.split('/').pop().split('?')[0], paused: x.paused, ready: x.readyState }; });
              check(`${p}: stan „film” — wybrane źródło i odtwarzanie w kadrze`, /\.(webm|mp4)$/.test(v.src) && !v.paused && v.ready >= 2, JSON.stringify(v));
              await page.click('[data-video-toggle]');
              await page.waitForTimeout(200);
              const pauza = await page.evaluate(() => document.querySelector('[data-main-video]').paused && document.querySelector('[data-video-toggle]').getAttribute('aria-pressed') === 'true');
              const ariaPauza = await page.evaluate(() => { const b = document.querySelector('[data-video-toggle]'); return { label: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed') }; });
              await page.click('[data-video-toggle]');
              await page.waitForTimeout(200);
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
            (await page.locator('script[src^="assets/js/clarity.js"]').count()) === 1 && log.clarity.length === 0, log.clarity.join(' | '));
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
                await pg.waitForTimeout(300);
              }
              await pg.screenshot({ path: path.join(zrzutyDir, nazwaZrzutu(p, szer)), fullPage: true });
            }
            if (szer === 1280 && ramka && ramka.film) {
              await scrollTo(pg, '.film');
              await pg.waitForTimeout(1200);
              check(`${p}: przy ograniczonym ruchu film jest wstrzymany`, await pg.evaluate(() => document.querySelector('[data-main-video]').paused));
            }
            await ctx.close();
          }
        }
      }
    } else {
      skip('podstrony z tools/podstrony.json', 'lista jest pusta');
    }

    /* ---------- 8b. Wąskie telefony: strona główna i podstrony (393×852, 375×667) ---------- */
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
            await pg.waitForTimeout(300);
          }
          await pg.screenshot({ path: path.join(zrzutyDir, nazwaZrzutu(p, szer)), fullPage: true });
        }
        await ctx.close();
      }
    }

    /* ---------- 8c. Przyciski pierwszego ekranu na telefonie (T-037, przegląd PR #49) ---------- */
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

    /* ---------- 8d. Baner zgody przy pierwszej wizycie (T-039, D-056) ---------- */
    // Telefon (do 900 px): bez przewinięcia baneru nie ma, po przewinięciu o 400 px jest. Komputer: baner w prawej połowie okna.
    for (const p of ['/', ...['finanse.html', 'sprzedaz.html'].filter((x) => podstrony.some((s) => s.plik === x)).map((x) => `/${x}`)]) {
      for (const szer of [360, 390]) {
        const { context: ctx, page: pg } = await newPage(browser, { width: szer, height: 844 }, { hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, { enforceIsolation });
        await pg.goto(`${base}${p}`, { waitUntil: 'load' });
        await poZaladowaniu(pg, 800);
        const przed = await pg.locator('.consent').count();
        await pg.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
        await pg.waitForTimeout(800);
        const po = await pg.locator('.consent').isVisible().catch(() => false);
        check(`${p} (${szer}×844): baner zgody dopiero po przewinięciu`, przed === 0 && po, `przed przewinięciem: ${przed}, po: ${po}`);
        await ctx.close();
      }
    }
    {
      const { context: ctx, page: pg } = await newPage(browser, { width: 1280, height: 800 }, {}, { enforceIsolation });
      await pg.goto(`${base}/`, { waitUntil: 'load' });
      await poZaladowaniu(pg, 800);
      const r = await pg.evaluate(() => { const b = document.querySelector('.consent'); return b ? Math.round(b.getBoundingClientRect().left) : null; });
      check('/ (1280×800): baner zgody od razu, w prawej połowie okna', r !== null && r > 640, String(r));
      await ctx.close();
    }
    // Fokus klawiatury nie chowa się pod otwartym banerem (WCAG 2.4.11): 60 kolejnych Tabów, żaden element poza banerem
    // nie nachodzi na baner (T-039).
    for (const [szer, wys] of [[1280, 800], [390, 844]]) {
      const { context: ctx, page: pg } = await newPage(browser, { width: szer, height: wys }, szer < 900 ? { hasTouch: true, isMobile: true, reducedMotion: 'reduce' } : { reducedMotion: 'reduce' }, { enforceIsolation });
      await pg.goto(`${base}/`, { waitUntil: 'load' });
      await poZaladowaniu(pg, 800);
      if (szer < 900) {
        await pg.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
        await pg.waitForTimeout(800);
        await pg.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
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
  } finally {
    await browser.close();
    if (harness) harness.close();
  }

  const failed = results.filter((r) => r.ok === false);
  for (const r of results) {
    console.log(`${r.ok === null ? 'POMINIĘTY' : r.ok ? 'OK       ' : 'BŁĄD     '} ${r.name}${r.detail && r.ok !== true ? `  [${r.detail}]` : ''}`);
  }
  const passed = results.filter((r) => r.ok === true).length;
  console.log(`\n${base}: ${passed} z ${results.length} przeszło, ${failed.length} błędów, ${results.length - passed - failed.length} pominiętych`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

module.exports = { startLocalHarness, SECURITY_HEADERS, MATOMO_MOCK_JS, CLARITY_MOCK_JS, CLARITY_TAG, BAZA_PATH };
