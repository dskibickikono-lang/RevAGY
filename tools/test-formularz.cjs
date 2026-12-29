#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const babelParser = require('@babel/parser');
const { chromium } = require('playwright');
const { startLocalHarness, SECURITY_HEADERS, MATOMO_MOCK_JS, CLARITY_MOCK_JS, CLARITY_TAG } = require('./smoke-test.cjs');
const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-form-'));
const dist = path.join(temp, 'dist');
const leadId = 'ld_' + 'a'.repeat(32);
// Publiczne ID piksela Meta (T-20261208-001). Build testowy z pikselem: bez zgody marketingowej zero żądań do domen Meta.
const META_PIXEL = '2699529653836588';
// Strona rezerwacji Google (D-082): ten sam adres w src/config/kontakt.ts (REZERWACJA_TERMINU) i w kontakt.js.
const REZERWACJA = 'https://calendar.app.google/E5uMoi8Bxre3qy8Y6';
const DZIEKUJEMY = 'Dziękujemy, zapytanie dotarło. Odpiszemy w ciągu jednego dnia roboczego. Potwierdzenie wyślemy na podany adres e-mail. Termin rozmowy możesz też wybrać od razu: Wybierz termin';
const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const jestMeta = (hostname) => hostname === 'connect.facebook.net' || hostname === 'www.facebook.com' || hostname.endsWith('.facebook.com') || hostname.endsWith('.facebook.net');
// Atrapa fbevents.js: przejmuje kolejkę fbq, zapisuje wywołania w window.__fbq i ustawia ciasteczko _fbp jak piksel.
const META_MOCK_JS = '(function(){var f=window.fbq;var q=(f&&f.queue)?Array.prototype.slice.call(f.queue):[];window.__fbq=window.__fbq||[];function h(a){window.__fbq.push(JSON.parse(JSON.stringify(Array.prototype.slice.call(a))));}q.forEach(h);f.callMethod=function(){h(arguments);};document.cookie=\'_fbp=fb.1.1700000000000.1234567890; path=/\';})();';
function installTurnstileMock() {
  let token = 'test-turnstile-token';
  let timer = null;
  window.__resets = 0;
  window.turnstile = {
    render(selector, options) {
      window.__turnstileOptions = options;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://challenges.cloudflare.com/test-frame';
      iframe.title = 'Ochrona przed spamem';
      iframe.width = '150'; iframe.height = '140';
      document.querySelector(selector).append(iframe);
      clearTimeout(timer);
      if (window.__failTurnstileErrorCallback) {
        token = '';
        options['error-callback']();
      } else if (window.__holdInitialToken) {
        token = '';
      } else if (window.__delayTurnstileMs) {
        token = '';
        timer = setTimeout(() => {
          token = 'delayed-turnstile-token';
          options.callback(token);
        }, window.__delayTurnstileMs);
      } else {
        token = 'test-turnstile-token';
        options.callback(token);
      }
      return 'test-widget';
    },
    reset() {
      window.__resets++;
      clearTimeout(timer);
      if (window.__failTurnstileErrorCallback) {
        token = '';
        window.__turnstileOptions['error-callback']();
      } else if (window.__delayTurnstileMs) {
        token = '';
        const nextToken = window.__resetTurnstileToken || ('test-turnstile-token-r' + window.__resets);
        timer = setTimeout(() => {
          token = nextToken;
          window.__turnstileOptions.callback(token);
        }, window.__delayTurnstileMs);
      } else if (window.__holdInitialToken) {
        token = '';
      } else {
        token = window.__resetTurnstileToken || ('test-turnstile-token-r' + window.__resets);
        window.__turnstileOptions.callback(token);
      }
    },
    getResponse() { return token; }
  };
}
const mock = `(${installTurnstileMock.toString()})();`;
function payloadHash(body) {
  const normalized = {};
  for (const k of Object.keys(body || {}).sort()) {
    if (k === 'cf-turnstile-response' || k === 't_ms' || k === 'website') continue;
    normalized[k] = body[k];
  }
  return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}
const forbiddenAstNodes = new Set(['OptionalMemberExpression', 'OptionalCallExpression', 'SpreadElement', 'BigIntLiteral', 'PrivateName']);
function findForbiddenSyntax(node, jsRel, hits) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) findForbiddenSyntax(item, jsRel, hits);
    return;
  }
  const loc = node.loc && node.loc.start ? `:${node.loc.start.line}:${node.loc.start.column}` : '';
  if (typeof node.type === 'string') {
    if (forbiddenAstNodes.has(node.type)) hits.push(`${jsRel}${loc} (${node.type})`);
    else if (node.type === 'LogicalExpression' && node.operator === '??') hits.push(`${jsRel}${loc} (LogicalExpression ??)`);
    else if (node.type === 'AssignmentExpression' && ['??=', '||=', '&&='].includes(node.operator)) hits.push(`${jsRel}${loc} (AssignmentExpression ${node.operator})`);
    else if (node.type === 'CatchClause' && node.param === null) hits.push(`${jsRel}${loc} (optional catch {})`);
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k === 'comments' || k === 'tokens' || k === 'leadingComments' || k === 'trailingComments' || k === 'innerComments') continue;
    if (v && typeof v === 'object') findForbiddenSyntax(v, jsRel, hits);
  }
}
let checks = 0;
let formularzZOdnosnika = null;
function ok(name) { checks++; console.log(`OK ${name}`); }
(async () => {
  let browser, harness;
  try {
    execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', dist], {
      cwd: root, env: { ...process.env, PUBLIC_TURNSTILE_SITEKEY: '1x00000000000000000000AA', PUBLIC_META_PIXEL_ID: META_PIXEL }, stdio: 'pipe',
    });
    // Walidator nie porównuje bajtów stron, więc build z testowym kluczem Turnstile przechodzi pełną walidację.
    execFileSync(process.execPath, ['tools/validate-dist.cjs', dist], { cwd: root, stdio: 'pipe' });
    ok('osobny build z formularzem i pełny kontrakt wydania');
    harness = await startLocalHarness(dist);
    browser = await chromium.launch({ args: ['--host-resolver-rules=MAP revagy.pl 127.0.0.1', '--no-proxy-server'] });
    const contexts = [];
    async function setup(options = {}) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true, serviceWorkers: 'block', ...options });
      contexts.push(context);
      const requests = [], errors = [], external = [];
      const idempotency = new Map();
      const state = { code: 503, data: { error: 'queue_full' }, turnstile: 0, failChallenge: false, holdChallenge: false, releaseChallenge: null, hold: false, idempotency };
      await context.addInitScript(() => {
        window.__violations = [];
        window.__accepted = [];
        document.addEventListener('securitypolicyviolation', (event) => window.__violations.push(event.violatedDirective));
        document.addEventListener('lead:accepted', (event) => window.__accepted.push(event.detail));
      });
      await context.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === 'challenges.cloudflare.com') {
          if (url.pathname.includes('api.js')) {
            state.turnstile++;
            if (state.holdChallenge) {
              await new Promise((resolve) => { state.releaseChallenge = resolve; });
            }
            if (state.failChallenge) return route.abort();
            return route.fulfill({ contentType: 'application/javascript', body: mock });
          }
          return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="pl"><title>Ochrona</title></html>' });
        }
        // Microsoft Clarity (T-022) ładuje się po zgodzie: atrapa zamiast clarity.ms, żądania zapisane w stanie.
        if (url.hostname.endsWith('.clarity.ms') || url.hostname === 'c.bing.com') {
          (state.clarity = state.clarity || []).push(url.href);
          return url.href === CLARITY_TAG ? route.fulfill({ contentType: 'application/javascript', body: CLARITY_MOCK_JS }) : route.fulfill({ status: 204, body: '' });
        }
        // Piksel Meta (T-20261208-001): każde żądanie do domen Meta trafia do state.meta; poza scenariuszem zgody ma być puste.
        if (jestMeta(url.hostname)) {
          (state.meta = state.meta || []).push(url.href);
          return url.pathname.endsWith('/fbevents.js') ? route.fulfill({ contentType: 'application/javascript', body: META_MOCK_JS }) : route.fulfill({ status: 204, body: '' });
        }
        // PageView z serwera: 404 jak przed wdrożeniem trasy nginx (część B); strona i formularz mają działać dalej.
        if (url.origin === harness.tlsBase && url.pathname === '/api/capi/pageview') {
          (state.pageviews = state.pageviews || []).push({ body: route.request().postDataJSON(), method: route.request().method(), headers: await route.request().allHeaders() });
          return route.fulfill({ status: 404, contentType: 'text/html', body: 'nie ma' });
        }
        if (url.hostname === 'stats.revagy.pl') return route.fulfill({ contentType: 'application/javascript', body: url.pathname.endsWith('matomo.js') ? MATOMO_MOCK_JS : '' });
        if (url.origin === harness.tlsBase && url.pathname === '/api/kontakt') {
          const reqBody = route.request().postDataJSON();
          const reqHeaders = await route.request().allHeaders();
          requests.push({ body: reqBody, headers: reqHeaders, method: route.request().method() });
          const idemKey = reqHeaders['idempotency-key'];
          const hash = payloadHash(reqBody);
          if (idemKey) {
            const existing = idempotency.get(idemKey);
            if (existing && existing.hash !== hash) {
              return route.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ error: 'idempotency_conflict' }) });
            }
            if (!existing) idempotency.set(idemKey, { hash, accepted: false });
          }
          if (state.hold) return; // Timeout kontrolowany zegarem przeglądarki.
          if (state.code === 'network') return route.abort('failed');
          if (idemKey && state.code === 202) idempotency.set(idemKey, { hash, accepted: true });
          return route.fulfill({ status: state.code, contentType: 'application/json', body: JSON.stringify(state.data) });
        }
        if (url.origin === harness.tlsBase) return route.continue();
        external.push(url.hostname);
        return route.abort();
      });
      const page = await context.newPage();
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (msg) => {
        // Oczekiwane błędy HTTP/sieci są częścią scenariuszy; wyjątki JS i CSP nigdy.
        if (msg.type() === 'error' && !/^Failed to load resource:/.test(msg.text())) errors.push(msg.text());
      });
      return { context, page, state, requests, errors, external };
    }
    const t = await setup();
    const { page, state, requests } = t;
    const response = await page.goto(harness.tlsBase + '/?utm_source=pierwsze&utm_campaign=test%0Akampania&utm_content=' + 'x'.repeat(120));
    assert.equal(response.headers()['content-security-policy'], SECURITY_HEADERS['Content-Security-Policy']);
    await page.waitForTimeout(250);
    assert.equal(state.turnstile, 0);
    assert.equal(await page.locator('#kontakt-form').count(), 1);
    for (const name of ['name', 'email', 'company', 'phone', 'topic', 'company_size', 'message']) {
      const field = page.locator(`#kontakt-${name}`);
      assert.ok(await page.locator(`label[for="kontakt-${name}"]`).textContent());
      assert.equal(await field.getAttribute('aria-invalid'), 'false');
      assert.ok((await field.getAttribute('aria-describedby')).includes(`kontakt-${name}-error`));
    }
    assert.deepEqual(await page.locator('#kontakt-topic option').evaluateAll((opts) => opts.map((o) => o.value)), ['', 'audyt', 'wdrozenie', 'kalkulator-roi', 'inne']);
    assert.equal(await page.locator('#kontakt-form input[type=checkbox]').count(), 0);
    const honey = await page.locator('#kontakt-website').evaluate((el) => ({ left: el.getBoundingClientRect().right, display: getComputedStyle(el).display, tab: el.tabIndex, hidden: el.parentElement.getAttribute('aria-hidden'), auto: el.autocomplete, type: el.type }));
    assert.ok(honey.left < 0);
    assert.notEqual(honey.display, 'none');
    assert.deepEqual([honey.tab, honey.hidden, honey.auto, honey.type], [-1, 'true', 'off', 'text']);
    const expectedNotice = 'Dane z formularza przetwarzamy, żeby odpowiedzieć na Twoje zapytanie (art. 6 ust. 1 lit. b lub f RODO). Administratorem jest Dawid Skibicki, prowadzący działalność pod marką REVAGY. Odbiorcy: Hetzner (serwer), Attio (CRM), Cloudflare Turnstile (ochrona przed spamem), Google (poczta i powiadomienia). Część z nich może przetwarzać dane poza EOG na podstawie standardowych klauzul umownych. Zapytanie przechowujemy przez czas obsługi i do 3 lat po jej zakończeniu. To nie jest zgoda na marketing. Szczegóły: https://revagy.pl/polityka-prywatnosci.html';
    assert.equal(await page.locator('.kontakt-notice').textContent(), expectedNotice);
    assert.equal(await page.locator('.kontakt-notice a').getAttribute('href'), '/polityka-prywatnosci.html');
    ok('etykiety, dostępność, ukryta pułapka, dokładny tekst informacji i leniwe ładowanie');
    await page.locator('#kontakt-name').focus();
    await page.waitForFunction(() => !!window.__turnstileOptions);
    assert.deepEqual(await page.evaluate(() => { const o = window.__turnstileOptions; return [o.sitekey, o.action, o.language, o.appearance]; }), ['1x00000000000000000000AA', 'kontakt-revagy', 'pl', 'interaction-only']);
    await page.locator('#kontakt-name').press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt-email');
    const submit = page.locator('#kontakt-form [type=submit]');
    const status = page.locator('#kontakt-form [data-status]');
    async function send(code, data = {}) {
      state.code = code; state.data = data;
      const count = requests.length;
      await submit.click();
      await page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
      assert.equal(requests.length, count + 1);
    }
    async function fill() {
      await page.locator('#kontakt-name').fill('Osoba Testowa');
      await page.locator('#kontakt-email').fill('test@example.com');
      await page.locator('#kontakt-company').fill('  Firma Testowa  ');
      await page.locator('#kontakt-phone').fill('+48 123 456 789');
      await page.locator('#kontakt-topic').selectOption('audyt');
      await page.locator('#kontakt-company_size').selectOption('50-250');
      await page.locator('#kontakt-message').fill('Przykładowa treść\nDrugi wiersz');
    }
    await submit.click();
    assert.equal(requests.length, 0);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt-name');
    await fill();
    // Wartość ustawiana programowo omija maxlength i sprawdza także walidację JS.
    for (const [name, value] of [['name', 'x'.repeat(121)], ['name', ' x '], ['company', 'x'.repeat(161)], ['company', '   '], ['email', 'x'.repeat(250) + '@example.com'], ['message', 'x'.repeat(4001)]]) {
      const field = page.locator(`#kontakt-${name}`);
      const previous = await field.inputValue();
      await field.evaluate((el, value) => { el.value = value; }, value);
      await submit.click();
      assert.equal(requests.length, 0);
      assert.equal(await field.getAttribute('aria-invalid'), 'true');
      await field.fill(previous);
    }
    const originalMessage = await page.locator('#kontakt-message').inputValue();
    await page.locator('#kontakt-message').fill('\u0001'.repeat(3000));
    await submit.click();
    assert.equal(requests.length, 0);
    assert.equal(await status.textContent(), 'Wiadomość jest za długa.');
    await page.locator('#kontakt-message').fill(originalMessage);
    for (const badPhone of ['abc', '  12345']) {
      await page.locator('#kontakt-phone').fill(badPhone);
      await submit.click();
      assert.equal(requests.length, 0);
      assert.equal(await page.locator('#kontakt-phone').getAttribute('aria-invalid'), 'true');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt-phone');
    }
    await page.locator('#kontakt-phone').fill('+48 123 456 789');
    await send(503, { error: 'queue_full' });
    assert.equal(await page.evaluate(() => window.__resets), 1);
    assert.equal(await status.locator('a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    const first = requests[0];
    assert.equal(first.method, 'POST');
    assert.equal(first.headers.origin, harness.tlsBase);
    assert.match(first.headers['idempotency-key'], /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.equal(first.headers['content-type'], 'application/json');
    assert.deepEqual(Object.keys(first.body).sort(), ['schema_version', 'name', 'email', 'company', 'phone', 'topic', 'company_size', 'message', 'website', 'notice_version', 'cf-turnstile-response', 't_ms', 'utm_source', 'utm_campaign', 'utm_content', 'referrer', 'landing_path'].sort());
    assert.equal(first.body.schema_version, 'lead.v2');
    assert.equal(first.body.company_size, '50-250');
    assert.ok(!Object.hasOwn(first.body, 'volume'));
    assert.equal(first.body.notice_version, 'revagy-2026-11-v1');
    // Conversions API (D-075): bez zgody marketingowej zero pól CAPI w POST /api/kontakt (bramka pomija krok capi).
    for (const pole of ['event_id', 'event_source_url', 'fbp', 'fbc']) assert.ok(!Object.hasOwn(first.body, pole), `bez zgody marketingowej nie wolno wysyłać ${pole}`);
    assert.equal(first.body.company, 'Firma Testowa');
    assert.equal(first.body.website, '');
    assert.equal(first.body['cf-turnstile-response'], 'test-turnstile-token');
    assert.ok(Number.isInteger(first.body.t_ms) && first.body.t_ms >= 0);
    assert.equal(first.body.utm_source, 'pierwsze');
    assert.equal(first.body.utm_campaign, 'testkampania');
    assert.equal(first.body.utm_content.length, 100);
    assert.equal(first.body.landing_path, '/');
    assert.equal(first.body.message, 'Przykładowa treść\nDrugi wiersz');
    assert.ok(Buffer.byteLength(JSON.stringify(first.body)) <= 16384);
    assert.equal(await page.locator('#kontakt-message-count').textContent(), first.body.message.length + ' / 4000 znaków');
    ok('walidacja lokalna, klawiatura i pełny kontrakt JSON/UUID/Origin/UTM');
    for (const [code, data] of [[429, {}], [503, { error: 'challenge_unavailable' }], [403, { error: 'origin_not_allowed' }], [500, {}], [502, {}], ['network', {}]]) {
      const resetsBefore = await page.evaluate(() => window.__resets);
      await send(code, data);
      assert.equal(await page.evaluate(() => window.__resets), resetsBefore + 1);
      // #606: na ekranie 390×844 komunikat o nieudanej wysyłce jest cały w oknie i ma fokus.
      await page.waitForFunction(() => {
        const el = document.querySelector('[data-status]');
        const r = el.getBoundingClientRect();
        return document.activeElement === el && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight;
      }, null, { timeout: 3000 });
      assert.equal(await status.locator('a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
      assert.equal(await page.locator('#kontakt-message').inputValue(), first.body.message);
      assert.equal(requests.at(-1).headers['idempotency-key'], first.headers['idempotency-key']);
      assert.ok(!Object.hasOwn(requests.at(-1).body, 'event_id'));
    }
    await send(400, { error: 'validation', fields: ['email', 'company'] });
    assert.equal(await page.locator('#kontakt-email').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('#kontakt-company').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt-email');
    assert.equal(await page.locator('#kontakt-email').inputValue(), first.body.email);
    await send(413);
    assert.equal(await status.textContent(), 'Wiadomość jest za długa.');
    await send(409, { error: 'notice_outdated' });
    assert.match(await status.textContent(), /^Odśwież stronę i wyślij ponownie/);
    await send(409, { error: 'idempotency_conflict' });
    await send(503);
    assert.notEqual(requests.at(-1).headers['idempotency-key'], first.headers['idempotency-key']);
    assert.ok(!Object.hasOwn(requests.at(-1).body, 'event_id'));
    const conflictKey = requests.at(-1).headers['idempotency-key'];
    await page.locator('#kontakt-message').fill('Zmieniona treść');
    await send(503);
    assert.notEqual(requests.at(-1).headers['idempotency-key'], conflictKey);
    const beforeReset = await page.evaluate(() => window.__resets);
    await send(400, { error: 'challenge_failed' });
    assert.equal(await page.evaluate(() => window.__resets), beforeReset + 1);
    await page.evaluate(() => window.__turnstileOptions['expired-callback']());
    assert.equal(await page.evaluate(() => window.__resets), beforeReset + 2);
    ok('błędy 400/403/409/413/429/5xx i sieci zachowują dane; ponowienia i reset tokenu');
    state.hold = true;
    await page.clock.install();
    await submit.click();
    await page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').disabled);
    assert.equal(await submit.getAttribute('aria-busy'), 'true');
    await page.clock.fastForward(21000);
    await page.waitForFunction(() => !document.querySelector('#kontakt-form [type=submit]').disabled);
    assert.equal(await status.locator('a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    state.hold = false;
    const timeoutKey = requests.at(-1).headers['idempotency-key'];
    await send(202, { ok: true, lead_id: leadId });
    assert.equal(requests.at(-1).headers['idempotency-key'], timeoutKey);
    assert.equal(await status.textContent(), DZIEKUJEMY);
    assert.deepEqual(await status.locator('a').evaluateAll((a) => a.map((x) => [x.getAttribute('href'), x.target, x.rel, x.textContent])),
      [[REZERWACJA, '_blank', 'noopener', 'Wybierz termin']]);
    assert.equal(await page.locator('#kontakt-name').inputValue(), '');
    assert.equal(await page.locator('#kontakt-message-count').textContent(), '0 / 4000 znaków');
    assert.equal(await status.evaluate((el) => document.activeElement === el), true);
    // Bez zgody marketingowej zdarzenie lead:accepted nie niesie event_id (D-075).
    assert.deepEqual(await page.evaluate(() => window.__accepted), [{ lead_id: leadId }]);
    assert.deepEqual(await page.evaluate(() => window._paq), []);
    await fill();
    await send(503);
    assert.notEqual(requests.at(-1).headers['idempotency-key'], timeoutKey);
    assert.ok(!Object.hasOwn(requests.at(-1).body, 'event_id'));
    ok('timeout 20 s, blokada wysyłki, sukces, fokus, zdarzenie i nowy klucz po 202');
    await page.goto(harness.tlsBase + '/?utm_source=drugie#kontakt');
    await page.waitForFunction(() => !!window.__turnstileOptions);
    assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('fg_first_touch')).utm_source), 'pierwsze');
    await fill();
    await page.locator('#kontakt-name').click();
    await page.evaluate(() => { localStorage.setItem('revagy-zgoda-analityka', 'tak'); localStorage.setItem('revagy-zgoda-marketing', 'nie'); });
    await page.reload();
    await page.waitForFunction(() => !!window.__wyslane && !!window.__turnstileOptions);
    await fill();
    await page.locator('label[for="kontakt-name"]').click();
    await page.locator('#kontakt-message').click();
    await send(202, { ok: true, lead_id: leadId });
    await page.clock.fastForward(3500); // zdarzenia czekają 3 s na odsłonę (T-20261228-040); zegar strony jest sztuczny od testu limitu 20 s
    const tracked = await page.evaluate(() => window.__wyslane);
    assert.deepEqual(tracked.filter((x) => x[0] === 'trackEvent' && x[1] === 'Formularz'), [['trackEvent', 'Formularz', 'Przyjęty', `revagy / ${leadId}`]]);
    for (const value of [first.body.name, first.body.email, first.body.company, first.body.phone, first.body.message]) assert.ok(!JSON.stringify(tracked).includes(value));
    // Po zgodzie Clarity dostaje tylko sygnał zgody, bez wartości pól formularza.
    const clarityCalls = await page.evaluate(() => window.__clarity || []);
    assert.ok(clarityCalls.some((c) => c[0] === 'consentv2'), JSON.stringify(clarityCalls));
    for (const value of [first.body.name, first.body.email, first.body.company, first.body.phone, first.body.message]) assert.ok(!JSON.stringify(clarityCalls).includes(value));
    const mobile = await page.locator('#kontakt-form').evaluate((form) => ({ overflow: document.documentElement.scrollWidth - innerWidth, small: [...form.querySelectorAll('input:not([name=website]),select,textarea')].some((el) => parseFloat(getComputedStyle(el).fontSize) < 16) }));
    assert.deepEqual(mobile, { overflow: 0, small: false });
    await page.setViewportSize({ width: 1440, height: 1000 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    ok('pierwszy kontakt w sesji, Matomo wyłącznie po zgodzie bez danych pól, mobile 390×844 i desktop');

    const nojs = await setup({ javaScriptEnabled: false });
    await nojs.page.goto(harness.tlsBase + '/#kontakt');
    assert.ok(await nojs.page.locator('#kontakt noscript a').isVisible());
    assert.ok(await nojs.page.locator('#kontakt .cta-mail').isVisible());
    const old = await setup();
    await old.context.addInitScript(() => { window.fetch = undefined; });
    await old.page.goto(harness.tlsBase + '/#kontakt');
    assert.equal(await old.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    const fail = await setup();
    fail.state.failChallenge = true;
    await fail.page.goto(harness.tlsBase + '/#kontakt');
    await fail.page.waitForSelector('#kontakt-form [data-status] a');
    assert.equal(await fail.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    // Przed wysyłką nie ma komunikatu o nieudanej wysyłce (S-08): jest informacja o ochronie i adres e-mail.
    assert.equal(await fail.page.locator('#kontakt-form [data-status]').textContent(), 'Ochrona przed spamem nie załadowała się, więc formularz może nie zadziałać. Możesz też napisać: kontakt@revagy.pl');
    const turnstileLoadsBeforeRetry = fail.state.turnstile;
    assert.equal(turnstileLoadsBeforeRetry, 1);
    fail.state.failChallenge = false;
    fail.state.code = 202;
    fail.state.data = { ok: true, lead_id: leadId };
    await fail.page.evaluate(() => {
      window.__holdInitialToken = true;
      window.__delayTurnstileMs = 60;
      window.__resetTurnstileToken = 'fresh-after-expire-token';
    });
    await fail.page.evaluate(installTurnstileMock);
    await fail.page.locator('#kontakt-name').fill('Osoba Testowa');
    await fail.page.locator('#kontakt-email').fill('test@example.com');
    await fail.page.locator('#kontakt-company').fill('  Firma Testowa  ');
    await fail.page.locator('#kontakt-topic').selectOption('audyt');
    await fail.page.locator('#kontakt-form [type=submit]').click();
    await fail.page.waitForFunction(() => !!window.__turnstileOptions && document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'true');
    assert.equal(await fail.page.locator('#kontakt-form [data-status]').textContent(), 'Sprawdzamy ochronę przed spamem…');
    assert.equal(await fail.page.locator('script[src*="challenges.cloudflare.com"]').count(), 0);
    assert.equal(fail.state.turnstile, turnstileLoadsBeforeRetry);
    assert.equal(fail.requests.length, 0);
    await fail.page.evaluate(() => window.__turnstileOptions['expired-callback']());
    await fail.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(await fail.page.locator('script[src*="challenges.cloudflare.com"]').count(), 0);
    assert.equal(fail.state.turnstile, turnstileLoadsBeforeRetry);
    assert.equal(await fail.page.evaluate(() => window.__resets), 2);
    assert.equal(fail.requests.length, 1);
    assert.equal(fail.requests[0].body.company, 'Firma Testowa');
    assert.equal(fail.requests[0].body['cf-turnstile-response'], 'fresh-after-expire-token');
    const subpageTouch = await setup();
    subpageTouch.state.code = 202;
    subpageTouch.state.data = { ok: true, lead_id: leadId };
    await subpageTouch.page.goto(harness.tlsBase + '/?utm_source=subpage_landing&utm_campaign=hr');
    await subpageTouch.page.goto(harness.tlsBase + '/kontakt.html');
    await subpageTouch.page.locator('#kontakt-name').fill('Osoba Testowa');
    await subpageTouch.page.locator('#kontakt-email').fill('test@example.com');
    await subpageTouch.page.locator('#kontakt-company').fill('  Firma Testowa  ');
    await subpageTouch.page.locator('#kontakt-topic').selectOption('audyt');
    await subpageTouch.page.locator('#kontakt-form [type=submit]').click();
    await subpageTouch.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(subpageTouch.requests.length, 1);
    assert.equal(subpageTouch.requests[0].body.utm_source, 'subpage_landing');
    assert.equal(subpageTouch.requests[0].body.utm_campaign, 'hr');
    assert.equal(subpageTouch.requests[0].body.landing_path, '/');
    assert.equal(subpageTouch.requests[0].body.company, 'Firma Testowa');
    // #124 (lead.v2): każdy przedział wielkości firmy i „Nie podaję” (brak klucza), opcje zgodne z bramką,
    // odrzucenie pola przez bramkę (400 validation, fields: ['company_size']) zaznacza pole i nie gubi danych.
    {
      const t = await setup();
      t.state.code = 202;
      t.state.data = { ok: true, lead_id: leadId };
      await t.page.goto(harness.tlsBase + '/kontakt.html');
      assert.equal(await t.page.locator('label[for="kontakt-company_size"]').textContent(), 'Ile osób pracuje w Twojej firmie? (opcjonalnie)');
      assert.deepEqual(await t.page.locator('#kontakt-company_size option').evaluateAll((o) => o.map((x) => [x.value, x.textContent])),
        [['', 'Nie podaję'], ['1-49', '1–49 osób'], ['50-250', '50–250 osób'], ['251-1000', '251–1000 osób'], ['1001-plus', 'Powyżej 1000 osób']]);
      assert.equal(await t.page.locator('#kontakt-volume').count(), 0);
      for (const [i, wartosc] of ['1-49', '50-250', '251-1000', '1001-plus', ''].entries()) {
        await t.page.locator('#kontakt-name').fill('Osoba Testowa');
        await t.page.locator('#kontakt-email').fill(`test${i}@example.com`);
        await t.page.locator('#kontakt-company').fill('Firma Testowa');
        await t.page.locator('#kontakt-topic').selectOption('audyt');
        await t.page.locator('#kontakt-company_size').selectOption(wartosc);
        await t.page.locator('#kontakt-form [type=submit]').click();
        await t.page.waitForFunction((n) => window.__accepted.length === n, i + 1);
        const body = t.requests[i].body;
        assert.equal(body.schema_version, 'lead.v2', wartosc);
        assert.ok(!Object.hasOwn(body, 'volume'), wartosc);
        if (wartosc) assert.equal(body.company_size, wartosc);
        else assert.ok(!Object.hasOwn(body, 'company_size'), 'Nie podaję = brak klucza');
      }
      // Wartość spoza listy bramki: bramka odpowiada 400 z polem company_size, strona zaznacza pole.
      await t.page.locator('#kontakt-name').fill('Osoba Testowa');
      await t.page.locator('#kontakt-email').fill('test9@example.com');
      await t.page.locator('#kontakt-company').fill('Firma Testowa');
      await t.page.locator('#kontakt-topic').selectOption('audyt');
      await t.page.locator('#kontakt-company_size').selectOption('50-250');
      t.state.code = 400;
      t.state.data = { ok: false, error: 'validation', fields: ['company_size'] };
      await t.page.locator('#kontakt-form [type=submit]').click();
      await t.page.waitForFunction(() => document.querySelector('#kontakt-company_size').getAttribute('aria-invalid') === 'true');
      assert.equal(await t.page.locator('#kontakt-company_size-error').textContent(), 'Wybierz jedną z podanych wielkości lub „Nie podaję”.');
      assert.equal(await t.page.locator('#kontakt-name').inputValue(), 'Osoba Testowa');
      ok('#124: lead.v2 — 4 przedziały wielkości firmy i „Nie podaję” (bez klucza), bez volume, odrzucenie company_size przez bramkę');
    }
    // T-20261223-030: na zbudowanych stronach (PL i EN) poprawione pole traci oznaczenie bez ponownego wysłania,
    // a przejście z kalkulatora ustawia pusty temat na kalkulator-roi.
    {
      for (const [adres, komunikat] of [['/', 'Sprawdź zaznaczone pola.'], ['/kontakt.html', 'Sprawdź zaznaczone pola.'], ['/en/contact.html', 'Please check the highlighted fields.']]) {
        const t = await setup();
        await t.page.goto(harness.tlsBase + adres);
        const email = t.page.locator('#kontakt-email');
        const topic = t.page.locator('#kontakt-topic');
        const stan = t.page.locator('#kontakt-form [data-status]');
        await t.page.locator('#kontakt-form [type=submit]').click();
        assert.equal(await stan.textContent(), komunikat, adres);
        assert.equal(await email.getAttribute('aria-invalid'), 'true', adres);
        await email.fill('test@example.com');
        assert.equal(await email.getAttribute('aria-invalid'), 'false', adres);
        assert.equal(await t.page.locator('#kontakt-email-error').textContent(), '', adres);
        await t.page.locator('#kontakt-name').fill('Osoba Testowa');
        await t.page.locator('#kontakt-company').fill('Firma Testowa');
        assert.equal(await topic.inputValue(), '', adres);
        if (adres === '/') {
          // #368: wynik zmieniony suwakiem przechodzi do wiadomości; bez zmiany ustawień pole zostaje puste.
          const kalk = t.page.locator('#kalkulator a[href="#kontakt"]');
          await kalk.click();
          assert.equal(await t.page.locator('#kontakt-message').inputValue(), '');
          await t.page.locator('#calc-people').fill('20');
          await kalk.click();
          assert.match(await t.page.locator('#kontakt-message').inputValue(), /^Z kalkulatora: osoby: 20, .+ h miesięcznie, .+ zł rocznie\.$/);
          // #472: pakiet ze strony głównej wpisuje to samo co odnośnik z /dla-firm.html; potem wracamy do kalkulatora.
          for (const pakiet of ['Start', 'Scale']) {
            await t.page.getByRole('link', { name: `Zapytaj o ${pakiet}`, exact: true }).click();
            assert.deepEqual([await topic.inputValue(), await t.page.locator('#kontakt-message').inputValue()], ['wdrozenie', `Pakiet ${pakiet}`]);
          }
          await kalk.click();
        }
        else await topic.selectOption('kalkulator-roi');
        assert.equal(await topic.inputValue(), 'kalkulator-roi', adres);
        assert.equal(await topic.getAttribute('aria-invalid'), 'false', adres);
        assert.equal(await stan.textContent(), '', adres);
        assert.equal(t.requests.length, 0, adres);
        assert.deepEqual(t.errors, [], adres);
        await t.context.close();
      }
      ok('T-20261223-030: poprawione pole bez błędu od razu (główna, kontakt, EN), temat i wynik z kalkulatora (#368)');
    }
    // D-082 i D-081 (karta T-20261212-044): odnośnik „Wybierz termin” na /kontakt.html i wstępne wypełnienie formularza
    // z odnośnika agenta AI (?temat=&wielkosc=&proces=): tylko wartości z list, proces jako tekst do 500 znaków, bez wysyłki.
    {
      const konfig = fs.readFileSync(path.join(root, 'src/config/kontakt.ts'), 'utf8');
      const skrypt = fs.readFileSync(path.join(root, 'public/assets/js/kontakt.js'), 'utf8');
      assert.ok(konfig.includes(`REZERWACJA_TERMINU = '${REZERWACJA}'`), 'adres rezerwacji w src/config/kontakt.ts');
      assert.ok(skrypt.includes(`'${REZERWACJA}'`), 'ten sam adres rezerwacji w kontakt.js');
      assert.ok(/PROCES_Z_ODNOSNIKA_MAX = 500;/.test(konfig) && /\.slice\(0, 500\)/.test(skrypt), 'limit 500 znaków w konfiguracji i skrypcie');
      const t = await setup();
      formularzZOdnosnika = t;
      await t.page.goto(harness.tlsBase + '/kontakt.html');
      const termin = t.page.locator('main a', { hasText: 'Wybierz termin' });
      assert.equal(await termin.count(), 1);
      assert.deepEqual(await termin.evaluate((a) => [a.getAttribute('href'), a.target, a.rel]), [REZERWACJA, '_blank', 'noopener']);
      assert.ok(await termin.isVisible());
      assert.equal(await t.page.locator('iframe[src*="calendar"]').count(), 0);
      assert.equal(await t.page.locator('#kontakt-topic').inputValue(), '');
      assert.equal(await t.page.locator('#kontakt-message').inputValue(), '');
      ok('D-082: „Wybierz termin” na /kontakt.html do strony rezerwacji Google w nowej karcie, bez iframe; bez parametrów pola puste');

      const proces = '<img src=x onerror="window.__xss=1"> Faktury z maila do ERP,\r\nok. 300 miesięcznie\u0000' + 'ą'.repeat(600);
      await t.page.goto(harness.tlsBase + '/kontakt.html?temat=audyt&wielkosc=50-250&proces=' + encodeURIComponent(proces));
      await t.page.waitForTimeout(300);
      const tekst = await t.page.locator('#kontakt-message').inputValue();
      assert.equal(await t.page.locator('#kontakt-topic').inputValue(), 'audyt');
      assert.equal(await t.page.locator('#kontakt-company_size').inputValue(), '50-250');
      assert.equal(Array.from(tekst).length, 500);
      assert.ok(tekst.startsWith('<img src=x onerror="window.__xss=1"> Faktury z maila do ERP,\nok. 300 miesięcznie '), JSON.stringify(tekst.slice(0, 90)));
      assert.ok(!tekst.includes('\u0000') && !tekst.includes('\r'));
      assert.equal(await t.page.locator('#kontakt-message-count').textContent(), `${tekst.length} / 4000 znaków`);
      assert.equal(await t.page.locator('#kontakt-form img').count(), 0);
      assert.equal(await t.page.evaluate(() => window.__xss), undefined);
      assert.equal(await t.page.locator('#kontakt-name').inputValue(), '');
      assert.equal(t.requests.length, 0, 'formularz nie wysyła się sam');
      ok('D-081: ?temat=&wielkosc=&proces= wypełnia temat, wielkość i wiadomość (tekst, do 500 znaków, bez CR i znaków sterujących), nic się nie wysyła');

      await t.page.goto(harness.tlsBase + '/kontakt.html?temat=%3Cb%3E&wielkosc=5000&proces=%20%20');
      await t.page.waitForTimeout(300);
      assert.deepEqual([await t.page.locator('#kontakt-topic').inputValue(), await t.page.locator('#kontakt-company_size').inputValue(), await t.page.locator('#kontakt-message').inputValue()], ['', '', '']);
      await t.page.goto(harness.tlsBase + '/kontakt.html?temat=wdrozenie&wielkosc=1001-plus');
      await t.page.waitForTimeout(300);
      assert.deepEqual([await t.page.locator('#kontakt-topic').inputValue(), await t.page.locator('#kontakt-company_size').inputValue()], ['wdrozenie', '1001-plus']);
      ok('D-081: wartości spoza list i pusty opis pomijane, pola zostają puste');
      // Wypełniony z odnośnika formularz wysyła człowiek: wartości z parametrów trafiają do lead.v2 jak wybrane ręcznie.
      t.state.code = 202;
      t.state.data = { ok: true, lead_id: leadId };
      await t.page.goto(harness.tlsBase + '/kontakt.html?temat=audyt&wielkosc=50-250&proces=' + encodeURIComponent('Obieg faktur kosztowych'));
      await t.page.locator('#kontakt-name').fill('Osoba Testowa');
      await t.page.locator('#kontakt-email').fill('agent@example.com');
      await t.page.locator('#kontakt-company').fill('Firma Testowa');
      await t.page.locator('#kontakt-form [type=submit]').click();
      await t.page.waitForFunction(() => window.__accepted.length === 1);
      const body = t.requests.at(-1).body;
      assert.deepEqual([body.topic, body.company_size, body.message], ['audyt', '50-250', 'Obieg faktur kosztowych']);
      for (const klucz of ['temat', 'wielkosc', 'proces']) assert.ok(!Object.hasOwn(body, klucz), klucz);
      assert.equal(await t.page.locator('#kontakt-form [data-status]').textContent(), DZIEKUJEMY);
      ok('D-081: wysłanie przez człowieka formularza z odnośnika daje lead.v2 z topic, company_size i message; bez pól temat/wielkosc/proces');
    }
    // S-04 (T-047): wejście z kampanii przez stronę błędu 404 albo politykę prywatności, potem formularz na stronie głównej.
    // wejscie.js zapisuje źródło na pierwszej stronie, więc lead dochodzi do CRM z UTM i ścieżką pierwszego wejścia.
    for (const [wejscie, landing, zrodlo] of [
      ['/nie/ma/takiej-strony?utm_source=wejscie_404&utm_campaign=kampania_404', '/nie/ma/takiej-strony', 'wejscie_404'],
      ['/polityka-prywatnosci.html?utm_source=wejscie_polityka&utm_campaign=kampania_polityka', '/polityka-prywatnosci.html', 'wejscie_polityka'],
    ]) {
      const t = await setup();
      t.state.code = 202;
      t.state.data = { ok: true, lead_id: leadId };
      await t.page.goto(harness.tlsBase + wejscie);
      await t.page.waitForFunction(() => Boolean(sessionStorage.getItem('fg_first_touch')));
      await t.page.goto(harness.tlsBase + '/#kontakt');
      await t.page.locator('#kontakt-name').fill('Osoba Testowa');
      await t.page.locator('#kontakt-email').fill('test@example.com');
      await t.page.locator('#kontakt-company').fill('Firma Testowa');
      await t.page.locator('#kontakt-topic').selectOption('audyt');
      await t.page.locator('#kontakt-form [type=submit]').click();
      await t.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
      assert.equal(t.requests.length, 1, `${wejscie}: brak wysłanego formularza`);
      assert.equal(t.requests[0].body.utm_source, zrodlo, `${wejscie}: utm_source`);
      assert.equal(t.requests[0].body.landing_path, landing, `${wejscie}: landing_path`);
    }
    ok('UTM i ścieżka pierwszego wejścia przez stronę 404 i politykę prywatności dochodzą z formularza (wejscie.js, S-04)');
    const privateTab = await setup();
    await privateTab.context.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Test zablokowanej pamięci'); }; });
    await privateTab.page.goto(harness.tlsBase + '/#kontakt');
    await privateTab.page.locator('#kontakt-name').fill('Osoba Testowa');
    await privateTab.page.locator('#kontakt-email').fill('test@example.com');
    await privateTab.page.locator('#kontakt-company').fill('Firma Testowa');
    await privateTab.page.locator('#kontakt-topic').selectOption('inne');
    await privateTab.page.locator('#kontakt-form [type=submit]').click();
    await privateTab.page.waitForSelector('#kontakt-form [data-status] a');
    assert.equal(privateTab.requests.length, 1);
    assert.ok(!Object.hasOwn(privateTab.requests[0].body, 'phone'));
    assert.ok(!Object.hasOwn(privateTab.requests[0].body, 'company_size'));
    assert.equal(privateTab.requests[0].body.message, '');
    ok('brak JavaScript/fetch, błąd ładowania Turnstile + ponowienie z asynchronicznym callbackiem, UTM z podstrony i zablokowana pamięć przeglądarki');

    for (const jsRel of ['public/assets/js/kontakt.js', 'public/assets/js/app.js', 'public/assets/js/nav.js', 'public/assets/js/wejscie.js', 'public/assets/js/panel-zgody.js', 'public/assets/js/analytics.js', 'public/assets/js/clarity.js', 'public/assets/js/podpowiedz-404.js']) {
      const jsCode = fs.readFileSync(path.join(root, jsRel), 'utf8');
      const ast = babelParser.parse(jsCode, { sourceType: 'script' });
      const hits = [];
      findForbiddenSyntax(ast.program, jsRel, hits);
      assert.deepEqual(hits, [], `${jsRel}: wykryto niedozwoloną składnię ES2020+: ${hits.join(', ')}`);
    }
    ok('zgodność składniowa AST app.js, nav.js, kontakt.js, wejscie.js, panel-zgody.js, analytics.js, clarity.js i podpowiedz-404.js (ES2018 / Safari 13)');

    const challengeErr = await setup();
    await challengeErr.context.addInitScript(() => { window.__failTurnstileErrorCallback = true; });
    await challengeErr.page.goto(harness.tlsBase + '/#kontakt');
    await challengeErr.page.waitForFunction(() => !!window.__turnstileOptions);
    assert.equal(await challengeErr.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    assert.equal(await challengeErr.page.locator('#kontakt-form [data-status]').textContent(), 'Ochrona przed spamem nie załadowała się, więc formularz może nie zadziałać. Możesz też napisać: kontakt@revagy.pl');
    assert.equal(await challengeErr.page.locator('#kontakt-challenge-error').textContent(), 'Nie udało się uruchomić ochrony przed spamem.');
    await challengeErr.page.locator('#kontakt-name').fill('Osoba Testowa');
    await challengeErr.page.locator('#kontakt-email').fill('test@example.com');
    await challengeErr.page.locator('#kontakt-company').fill('Firma Testowa');
    await challengeErr.page.locator('#kontakt-topic').selectOption('audyt');
    const errStartedAt = Date.now();
    await challengeErr.page.locator('#kontakt-form [type=submit]').click();
    await challengeErr.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.ok(Date.now() - errStartedAt < 5000, 'submit po error-callback nie powinien czekać 15 s');
    assert.equal(await challengeErr.page.evaluate(() => window.__resets), 1);
    assert.equal(challengeErr.requests.length, 0);
    assert.equal(await challengeErr.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    // Po próbie wysłania komunikat mówi już o nieudanej wysyłce.
    assert.equal(await challengeErr.page.locator('#kontakt-form [data-status]').textContent(), 'Nie udało się wysłać. Spróbuj ponownie albo napisz: kontakt@revagy.pl');
    assert.equal(await challengeErr.page.locator('#kontakt-challenge-error').textContent(), 'Nie udało się uruchomić ochrony przed spamem.');
    await challengeErr.page.evaluate(() => {
      window.__failTurnstileErrorCallback = false;
      window.__delayTurnstileMs = 60000;
    });
    const waiterStartedAt = Date.now();
    await challengeErr.page.locator('#kontakt-form [type=submit]').click();
    await challengeErr.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'true');
    await challengeErr.page.evaluate(() => window.__turnstileOptions['error-callback']());
    await challengeErr.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.ok(Date.now() - waiterStartedAt < 5000, 'error-callback podczas oczekiwania na token powinien od razu przywrócić fallback');
    assert.equal(challengeErr.requests.length, 0);
    assert.equal(await challengeErr.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    challengeErr.state.code = 202;
    challengeErr.state.data = { ok: true, lead_id: leadId };
    await challengeErr.page.evaluate(() => { window.__delayTurnstileMs = 0; });
    await challengeErr.page.locator('#kontakt-form [type=submit]').click();
    await challengeErr.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(challengeErr.requests.length, 1);
    assert.equal(await challengeErr.page.locator('#kontakt-challenge-error').textContent(), '');
    ok('Turnstile error-callback: brak zwisu 15 s, natychmiastowy fallback mailto i czyste ponowienie');

    const lateChallenge = await setup();
    lateChallenge.state.holdChallenge = true;
    lateChallenge.state.code = 202;
    lateChallenge.state.data = { ok: true, lead_id: leadId };
    await lateChallenge.page.clock.install();
    await lateChallenge.page.goto(harness.tlsBase + '/#kontakt');
    await lateChallenge.page.waitForFunction(() => document.querySelectorAll('script[src*="challenges.cloudflare.com"]').length === 1);
    assert.equal(lateChallenge.state.turnstile, 1);
    await lateChallenge.page.clock.fastForward(21000);
    await lateChallenge.page.waitForSelector('#kontakt-form [data-status] a');
    assert.equal(await lateChallenge.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    assert.equal(await lateChallenge.page.locator('script[src*="challenges.cloudflare.com"]').count(), 1);
    assert.equal(lateChallenge.state.turnstile, 1);
    await lateChallenge.page.locator('#kontakt-name').focus();
    await lateChallenge.page.locator('#kontakt-name').fill('Osoba Testowa');
    await lateChallenge.page.locator('#kontakt-email').fill('test@example.com');
    await lateChallenge.page.locator('#kontakt-company').fill('Firma Testowa');
    await lateChallenge.page.locator('#kontakt-topic').selectOption('audyt');
    assert.equal(await lateChallenge.page.locator('script[src*="challenges.cloudflare.com"]').count(), 1);
    assert.equal(lateChallenge.state.turnstile, 1);
    await lateChallenge.page.locator('#kontakt-form [type=submit]').click();
    await lateChallenge.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'true');
    assert.equal(await lateChallenge.page.locator('script[src*="challenges.cloudflare.com"]').count(), 1);
    assert.equal(lateChallenge.state.turnstile, 1);
    lateChallenge.state.holdChallenge = false;
    lateChallenge.state.releaseChallenge();
    await lateChallenge.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(await lateChallenge.page.locator('script[src*="challenges.cloudflare.com"]').count(), 1);
    assert.equal(lateChallenge.state.turnstile, 1);
    assert.equal(await lateChallenge.page.locator('#kontakt-challenge iframe').count(), 1);
    assert.equal(lateChallenge.requests.length, 1);
    assert.equal(lateChallenge.requests[0].body['cf-turnstile-response'], 'test-turnstile-token');
    assert.equal(await lateChallenge.page.locator('#kontakt-form [data-status]').textContent(), DZIEKUJEMY);
    ok('późne ładowanie api.js: brak duplikatu <script>, jedno renderowanie widgetu i udana wysyłka');

    const retryAfterTimeout = await setup();
    await retryAfterTimeout.page.clock.install();
    await retryAfterTimeout.page.goto(harness.tlsBase + '/#kontakt');
    await retryAfterTimeout.page.waitForFunction(() => !!window.__turnstileOptions);
    await retryAfterTimeout.page.locator('#kontakt-name').fill('Osoba Testowa');
    await retryAfterTimeout.page.locator('#kontakt-email').fill('test@example.com');
    await retryAfterTimeout.page.locator('#kontakt-company').fill('Firma Testowa');
    await retryAfterTimeout.page.locator('#kontakt-topic').selectOption('audyt');
    retryAfterTimeout.state.hold = true;
    await retryAfterTimeout.page.locator('#kontakt-form [type=submit]').click();
    await retryAfterTimeout.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'true');
    assert.equal(retryAfterTimeout.requests.length, 1);
    assert.equal(retryAfterTimeout.requests[0].body['cf-turnstile-response'], 'test-turnstile-token');
    const firstTimeoutKey = retryAfterTimeout.requests[0].headers['idempotency-key'];
    await retryAfterTimeout.page.clock.fastForward(21000);
    await retryAfterTimeout.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(await retryAfterTimeout.page.evaluate(() => window.__resets), 1);
    retryAfterTimeout.state.hold = false;
    retryAfterTimeout.state.code = 202;
    retryAfterTimeout.state.data = { ok: true, lead_id: leadId };
    await retryAfterTimeout.page.locator('#kontakt-form [type=submit]').click();
    await retryAfterTimeout.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(retryAfterTimeout.requests.length, 2);
    assert.equal(retryAfterTimeout.requests[1].body['cf-turnstile-response'], 'test-turnstile-token-r1');
    assert.ok(retryAfterTimeout.requests[1].body.t_ms > retryAfterTimeout.requests[0].body.t_ms);
    assert.equal(retryAfterTimeout.requests[1].headers['idempotency-key'], firstTimeoutKey);
    assert.equal(retryAfterTimeout.state.idempotency.get(firstTimeoutKey).accepted, true);
    assert.equal(await retryAfterTimeout.page.locator('#kontakt-form [data-status]').textContent(), DZIEKUJEMY);
    ok('ponowienie po timeout z zrotowanym tokenem Turnstile i nowym t_ms zachowuje Idempotency-Key i przechodzi weryfikację hasza (202)');

    const tokenTimeout = await setup();
    await tokenTimeout.context.addInitScript(() => { window.__failTurnstileErrorCallback = true; });
    await tokenTimeout.page.clock.install();
    await tokenTimeout.page.goto(harness.tlsBase + '/#kontakt');
    await tokenTimeout.page.waitForFunction(() => !!window.__turnstileOptions);
    assert.equal(await tokenTimeout.page.locator('#kontakt-challenge-error').textContent(), 'Nie udało się uruchomić ochrony przed spamem.');
    await tokenTimeout.page.locator('#kontakt-name').fill('Osoba Testowa');
    await tokenTimeout.page.locator('#kontakt-email').fill('test@example.com');
    await tokenTimeout.page.locator('#kontakt-company').fill('Firma Testowa');
    await tokenTimeout.page.locator('#kontakt-topic').selectOption('audyt');
    await tokenTimeout.page.evaluate(() => {
      window.__failTurnstileErrorCallback = false;
      window.__holdInitialToken = true;
    });
    await tokenTimeout.page.locator('#kontakt-form [type=submit]').click();
    await tokenTimeout.page.waitForFunction(() => window.__resets === 1 && document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'true');
    assert.equal(await tokenTimeout.page.locator('#kontakt-challenge-error').textContent(), '');
    await tokenTimeout.page.clock.fastForward(16000);
    await tokenTimeout.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(tokenTimeout.requests.length, 0);
    assert.equal(await tokenTimeout.page.locator('#kontakt-challenge-error').textContent(), 'Potwierdź, że nie jesteś botem, i wyślij ponownie.');
    assert.equal(await tokenTimeout.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    assert.match(await tokenTimeout.page.locator('#kontakt-form [data-status]').textContent(), /^Potwierdź, że nie jesteś botem, i wyślij ponownie\./);
    ok('reset() czyści stary błąd ochrony, a timeout waitForToken(15000) pokazuje komunikat i link mailto');

    const lateIdle = await setup();
    lateIdle.state.holdChallenge = true;
    lateIdle.state.code = 202;
    lateIdle.state.data = { ok: true, lead_id: leadId };
    await lateIdle.page.clock.install();
    await lateIdle.page.goto(harness.tlsBase + '/#kontakt');
    await lateIdle.page.waitForFunction(() => document.querySelectorAll('script[src*="challenges.cloudflare.com"]').length === 1);
    await lateIdle.page.clock.fastForward(21000);
    await lateIdle.page.waitForSelector('#kontakt-form [data-status] a');
    assert.equal(await lateIdle.page.locator('#kontakt-form [data-status] a').getAttribute('href'), 'mailto:kontakt@revagy.pl');
    assert.equal(await lateIdle.page.locator('#kontakt-challenge-error').textContent(), 'Nie udało się uruchomić ochrony przed spamem.');
    lateIdle.state.holdChallenge = false;
    lateIdle.state.releaseChallenge();
    await lateIdle.page.waitForFunction(() => !!window.__turnstileOptions && document.querySelector('#kontakt-challenge iframe'));
    assert.equal(await lateIdle.page.locator('#kontakt-form [data-status]').textContent(), '');
    assert.equal(await lateIdle.page.locator('#kontakt-challenge-error').textContent(), '');
    assert.equal(await lateIdle.page.locator('#kontakt-form [data-status] a').count(), 0);
    await lateIdle.page.locator('#kontakt-name').fill('Osoba Testowa');
    await lateIdle.page.locator('#kontakt-email').fill('test@example.com');
    await lateIdle.page.locator('#kontakt-company').fill('Firma Testowa');
    await lateIdle.page.locator('#kontakt-topic').selectOption('audyt');
    await lateIdle.page.locator('#kontakt-form [type=submit]').click();
    await lateIdle.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    assert.equal(lateIdle.requests.length, 1);
    assert.equal(await lateIdle.page.locator('#kontakt-form [data-status]').textContent(), DZIEKUJEMY);
    ok('późne załadowanie api.js w stanie bezczynności automatycznie czyści błąd preloadu w [data-status] i #kontakt-challenge-error');

    // Piksel Meta i zgoda marketingowa (T-20261208-001) w jednym panelu zgód (#261). Zgoda na statystyki „nie”,
    // decyzja marketingowa jeszcze nie zapadła: „Ustawienia” pokazują oba pola, statystyki odznaczone.
    const mk = await setup({ viewport: { width: 1280, height: 900 } });
    await mk.context.addInitScript(() => { if (!sessionStorage.getItem('__mk')) { sessionStorage.setItem('__mk', '1'); localStorage.setItem('revagy-zgoda-analityka', 'nie'); } });
    await mk.page.goto(harness.tlsBase + '/kontakt.html');
    assert.equal(await mk.page.locator('script[src*="assets/js/analytics.js"]').getAttribute('data-meta-piksel'), META_PIXEL);
    // Pierwszy widok ma tylko przyciski (D-114); pola są w „Ustawieniach”.
    await mk.page.locator('.consent').waitFor();
    assert.equal(await mk.page.locator('.consent [data-zgoda-pole]').count(), 0);
    await mk.page.locator('.consent [data-consent-widok="ustawienia"]').click();
    const poleM = mk.page.locator('.consent [data-zgoda-pole="marketing"]');
    assert.equal(await mk.page.locator('.consent [data-zgoda-pole]').count(), 2);
    assert.equal(await mk.page.locator('.consent [data-zgoda-pole="analityka"]').isChecked(), false);
    assert.equal(await poleM.isChecked(), false);
    // Opisy zwinięte (wariant B): „Szczegóły” rozwija opis i zmienia aria-expanded.
    assert.equal(await mk.page.locator('#consent-opis-marketing').isVisible(), false);
    const szczegolyM = mk.page.locator('.consent [aria-controls="consent-opis-marketing"]');
    await szczegolyM.click();
    assert.equal(await szczegolyM.getAttribute('aria-expanded'), 'true');
    assert.ok((await mk.page.locator('#consent-opis-marketing').innerText()).includes('Conversions API'));
    assert.deepEqual([mk.state.meta || [], mk.state.pageviews || [], await mk.page.evaluate(() => typeof window.fbq)], [[], [], 'undefined']);
    await poleM.check();
    await mk.page.locator('.consent [data-consent-zapisz]').click();
    assert.deepEqual(await mk.page.evaluate(() => [localStorage.getItem('revagy-zgoda-analityka'), localStorage.getItem('revagy-zgoda-marketing'), JSON.parse(localStorage.getItem('revagy-zgoda-meta')).wersja]), ['nie', 'tak', '2026-12']);
    await mk.page.waitForFunction(() => (window.__fbq || []).some((c) => c[0] === 'track' && c[1] === 'PageView'));
    await mk.page.waitForFunction(() => document.cookie.includes('_fbp='));
    const fbqCalls = await mk.page.evaluate(() => window.__fbq);
    assert.deepEqual(fbqCalls.find((c) => c[0] === 'set'), ['set', 'autoConfig', false, META_PIXEL]);
    assert.deepEqual(fbqCalls.find((c) => c[0] === 'init'), ['init', META_PIXEL]);
    const pv = fbqCalls.find((c) => c[1] === 'PageView');
    assert.match(pv[3].eventID, UUID4);
    for (let i = 0; i < 50 && !(mk.state.pageviews || []).length; i++) await mk.page.waitForTimeout(100);
    assert.equal(mk.state.pageviews.length, 1);
    const pvReq = mk.state.pageviews[0];
    assert.equal(pvReq.method, 'POST');
    assert.equal(pvReq.headers['content-type'], 'application/json');
    assert.deepEqual(Object.keys(pvReq.body).sort(), ['event_id', 'event_source_url', 'fbp']);
    assert.equal(pvReq.body.event_id, pv[3].eventID); // deduplikacja piksel ↔ CAPI
    assert.equal(pvReq.body.event_source_url, 'https://revagy.pl/kontakt.html');
    assert.equal(pvReq.body.fbp, 'fb.1.1700000000000.1234567890');
    assert.ok(mk.state.meta.every((u) => u.startsWith('https://connect.facebook.net/')), mk.state.meta.join(' | '));
    ok('zgoda marketingowa: jeden panel, dwa pola ze zwiniętymi opisami w „Ustawieniach”, piksel dopiero po zaznaczeniu i „Zapisz mój wybór”, PageView z tym samym event_id w pikselu i POST /api/capi/pageview (404 nie psuje strony)');
    await mk.page.locator('#kontakt-name').fill('Osoba Testowa');
    await mk.page.locator('#kontakt-email').fill('test@example.com');
    await mk.page.locator('#kontakt-company').fill('Firma Testowa');
    await mk.page.locator('#kontakt-topic').selectOption('audyt');
    // Ponowienie po 503 tym samym kluczem idempotencji niesie ten sam event_id (deduplikacja i brak 409).
    mk.state.code = 503; mk.state.data = { error: 'queue_full' };
    await mk.page.locator('#kontakt-form [type=submit]').click();
    await mk.page.waitForFunction(() => document.querySelector('#kontakt-form [type=submit]').getAttribute('aria-busy') === 'false');
    const mkRetryReq = mk.requests.at(-1);
    assert.match(mkRetryReq.body.event_id, UUID4);
    mk.state.code = 202; mk.state.data = { ok: true, lead_id: leadId };
    await mk.page.locator('#kontakt-form [type=submit]').click();
    await mk.page.waitForFunction(() => window.__accepted.length === 1);
    const mkBody = mk.requests.at(-1).body;
    assert.equal(mk.requests.at(-1).headers['idempotency-key'], mkRetryReq.headers['idempotency-key']);
    assert.equal(mkBody.event_id, mkRetryReq.body.event_id);
    assert.match(mkBody.event_id, UUID4);
    assert.notEqual(mkBody.event_id, pv[3].eventID);
    assert.equal(mkBody.fbp, 'fb.1.1700000000000.1234567890');
    assert.equal(mkBody.event_source_url, 'https://revagy.pl/kontakt.html');
    await mk.page.waitForFunction(() => window.__fbq.some((c) => c[1] === 'Lead'));
    const lead = (await mk.page.evaluate(() => window.__fbq)).filter((c) => c[1] === 'Lead');
    assert.deepEqual(lead, [['track', 'Lead', {}, { eventID: mkBody.event_id }]]);
    const fbqJson = JSON.stringify(await mk.page.evaluate(() => window.__fbq));
    for (const value of ['Osoba Testowa', 'test@example.com', 'Firma Testowa']) assert.ok(!fbqJson.includes(value));
    ok('Lead (tylko po zgodzie marketingowej): event_id i fbp w POST /api/kontakt, ten sam event_id przy ponowieniu, piksel Lead po lead:accepted z tym samym event_id');
    // Cofnięcie zgody z „Ustawień prywatności”: panel ma zaznaczony obecny wybór; odznaczenie Meta i „Zapisz mój wybór”
    // nie zmienia decyzji o statystykach, kasuje _fbp/_fbc i przeładowuje.
    await mk.page.evaluate(() => { document.cookie = '_fbc=fb.1.1700000000000.abc; path=/'; });
    await mk.page.locator('footer [data-consent-open]').click();
    assert.equal(await mk.page.locator('.consent [data-zgoda-pole="marketing"]').isChecked(), true);
    assert.equal(await mk.page.locator('.consent [data-zgoda-pole="analityka"]').isChecked(), false);
    await mk.page.locator('.consent [data-zgoda-pole="marketing"]').uncheck();
    const metaBefore = mk.state.meta.length;
    await Promise.all([mk.page.waitForEvent('load'), mk.page.locator('.consent [data-consent-zapisz]').click()]);
    assert.equal(await mk.page.evaluate(() => localStorage.getItem('revagy-zgoda-analityka')), 'nie'); // statystyki bez zmian
    assert.equal(await mk.page.evaluate(() => localStorage.getItem('revagy-zgoda-marketing')), 'nie');
    assert.equal(await mk.page.evaluate(() => /(^|; )_fb[pc]=/.test(document.cookie)), false);
    await mk.page.waitForTimeout(500);
    assert.equal(mk.state.meta.length, metaBefore);
    assert.equal(await mk.page.evaluate(() => typeof window.fbq), 'undefined');
    assert.equal(await mk.page.locator('.consent').count(), 0);
    // Po cofnięciu zgody marketingowej kolejne wysłanie formularza nie zawiera żadnych pól CAPI (D-075).
    await mk.page.locator('#kontakt-name').fill('Osoba Po Cofnieciu');
    await mk.page.locator('#kontakt-email').fill('po-cofnieciu@example.com');
    await mk.page.locator('#kontakt-company').fill('Firma Testowa');
    await mk.page.locator('#kontakt-topic').selectOption('audyt');
    mk.state.code = 202; mk.state.data = { ok: true, lead_id: leadId };
    await mk.page.locator('#kontakt-form [type=submit]').click();
    await mk.page.waitForFunction(() => window.__accepted.length === 1);
    const poCofnieciu = mk.requests.at(-1).body;
    for (const pole of ['event_id', 'event_source_url', 'fbp', 'fbc']) assert.ok(!Object.hasOwn(poCofnieciu, pole), `po cofnięciu zgody nie wolno wysyłać ${pole}`);
    ok('cofnięcie zgody marketingowej: usunięte _fbp/_fbc, po przeładowaniu zero żądań do Meta i zero pól CAPI w formularzu');
    // Build bez PUBLIC_META_PIXEL_ID (atrybut usunięty z HTML): nawet przy zapisanej zgodzie „tak” brak piksela i banera.
    const bezId = await setup();
    await bezId.context.addInitScript(() => { localStorage.setItem('revagy-zgoda-analityka', 'nie'); localStorage.setItem('revagy-zgoda-marketing', 'tak'); });
    const kontaktBezId = fs.readFileSync(path.join(dist, 'kontakt.html'), 'utf8').replace(/ data-meta-piksel="[0-9]+"/g, '');
    await bezId.page.route(harness.tlsBase + '/kontakt.html', (route) => route.fulfill({
      status: 200, headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/html; charset=utf-8' }, body: kontaktBezId,
    }));
    await bezId.page.goto(harness.tlsBase + '/kontakt.html');
    await bezId.page.waitForTimeout(800);
    assert.equal(await bezId.page.locator('script[data-meta-piksel]').count(), 0);
    assert.deepEqual([bezId.state.meta || [], bezId.state.pageviews || [], await bezId.page.evaluate(() => typeof window.fbq), await bezId.page.locator('.consent').count()], [[], [], 'undefined', 0]);
    await bezId.page.locator('#kontakt-name').fill('Osoba Bez Piksela');
    await bezId.page.locator('#kontakt-email').fill('bez-piksela@example.com');
    await bezId.page.locator('#kontakt-company').fill('Firma Testowa');
    await bezId.page.locator('#kontakt-topic').selectOption('audyt');
    bezId.state.code = 202; bezId.state.data = { ok: true, lead_id: leadId };
    await bezId.page.locator('#kontakt-form [type=submit]').click();
    await bezId.page.waitForFunction(() => window.__accepted.length === 1);
    for (const pole of ['event_id', 'event_source_url', 'fbp', 'fbc']) assert.ok(!Object.hasOwn(bezId.requests.at(-1).body, pole), `bez PUBLIC_META_PIXEL_ID nie wolno wysyłać ${pole}`);
    ok('brak PUBLIC_META_PIXEL_ID: brak piksela, banera marketingowego, POST PageView i pól CAPI w formularzu');
    // #94: zgoda wygasa po 12 miesiącach albo po zmianie wersji panelu. Do nowej decyzji nic nie startuje, panel wraca
    // z niezaznaczonymi polami (#541), a formularz nie wysyła pól CAPI. Decyzja sprzed klucza revagy-zgoda-meta dostaje dzisiejszą datę.
    for (const [opis, metaZgody] of [
      ['po 12 miesiącach', { wersja: '2026-12', data: '2020-01-01' }],
      ['po zmianie wersji panelu', { wersja: '2000-01', data: new Date().toISOString().slice(0, 10) }],
    ]) {
      const wyg = await setup({ viewport: { width: 1280, height: 900 } });
      await wyg.context.addInitScript((m) => {
        if (sessionStorage.getItem('__wyg')) return;
        sessionStorage.setItem('__wyg', '1');
        localStorage.setItem('revagy-zgoda-analityka', 'tak'); localStorage.setItem('revagy-zgoda-marketing', 'tak');
        localStorage.setItem('revagy-zgoda-meta', JSON.stringify(m));
      }, metaZgody);
      await wyg.page.goto(harness.tlsBase + '/kontakt.html');
      await wyg.page.locator('.consent [data-consent-widok="ustawienia"]').click();
      assert.equal(await wyg.page.locator('.consent [data-zgoda-pole="marketing"]').isChecked(), false, opis);
      assert.equal(await wyg.page.locator('.consent [data-zgoda-pole="analityka"]').isChecked(), false, opis);
      assert.deepEqual([wyg.state.meta || [], wyg.state.pageviews || [], await wyg.page.evaluate(() => typeof window.fbq)], [[], [], 'undefined'], opis);
      assert.equal(await wyg.page.evaluate(() => window.revagyZgoda.marketing()), false, opis);
      // „Odrzucam” = obie zgody „nie”, nowa data i wersja.
      await wyg.page.locator('.consent [data-consent="nie"]').click();
      assert.deepEqual(await wyg.page.evaluate(() => [localStorage.getItem('revagy-zgoda-analityka'), localStorage.getItem('revagy-zgoda-marketing'), JSON.parse(localStorage.getItem('revagy-zgoda-meta')).wersja]), ['nie', 'nie', '2026-12'], opis);
      assert.equal(await wyg.page.locator('.consent').count(), 0, opis);
      assert.deepEqual(wyg.errors, []);
      await wyg.context.close();
    }
    const stara = await setup({ viewport: { width: 1280, height: 900 } });
    await stara.context.addInitScript(() => { localStorage.setItem('revagy-zgoda-analityka', 'nie'); localStorage.setItem('revagy-zgoda-marketing', 'nie'); localStorage.removeItem('revagy-zgoda-meta'); });
    await stara.page.goto(harness.tlsBase + '/kontakt.html');
    await stara.page.waitForTimeout(800);
    assert.equal(await stara.page.locator('.consent').count(), 0);
    assert.equal(await stara.page.evaluate(() => JSON.parse(localStorage.getItem('revagy-zgoda-meta')).data), new Date().toISOString().slice(0, 10));
    await stara.context.close();
    ok('zgoda wygasa po 12 miesiącach i po zmianie wersji panelu (#94): panel wraca z niezaznaczonymi polami, nic nie startuje; „Odrzucam” zapisuje obie decyzje; decyzja sprzed panelu zostaje z dzisiejszą datą');
    assert.deepEqual(mk.errors, []);
    assert.deepEqual(mk.external, []);
    assert.deepEqual(await mk.page.evaluate(() => window.__violations), []);
    assert.deepEqual(bezId.errors, []);

    for (const item of [t, nojs, old, fail, formularzZOdnosnika, subpageTouch, privateTab, challengeErr, tokenTimeout, lateChallenge, lateIdle, retryAfterTimeout]) {
      assert.deepEqual(item.errors, []);
      assert.deepEqual(item.external, []);
      assert.deepEqual(item.state.meta || [], [], 'bez zgody marketingowej zero żądań do domen Meta');
      assert.deepEqual(item.state.pageviews || [], [], 'bez zgody marketingowej zero POST /api/capi/pageview');
      if (item !== nojs) assert.deepEqual(await item.page.evaluate(() => window.__violations), []);
    }
    ok('brak błędów JS i naruszeń rzeczywistej CSP; pełna izolacja od usług');
    for (const context of contexts) await context.close();
    console.log(`FORMULARZ OK: ${checks} grup sprawdzeń.`);
  } finally {
    if (browser) await browser.close();
    if (harness) harness.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch((error) => {
  console.error(error.message);
  if (error.stdout) console.error(error.stdout.toString());
  process.exitCode = 1;
});
