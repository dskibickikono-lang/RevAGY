'use strict';
/* Wspólne dla testów jednostkowych skryptów public/assets/js (tools/tests/js-*.test.cjs, #101).
   Skrypt działa w prawdziwym Chromium na małej stronie testowej, bez builda i bez sieci: strona i pliki
   /assets/js/* są podawane przez page.route pod adresem https://<host>/… (domyślnie revagy.pl, więc warunki
   „tylko produkcja” w analytics.js i clarity.js działają), a każde inne żądanie jest zapisywane i obsługiwane
   przez `obsluz` (bez niego albo gdy zwróci false: pusta odpowiedź 204). Bez przeglądarki lokalnie testy są pomijane; w CI to błąd (#100).
   Chromium spoza Playwright: CHROMIUM_PATH. */
const fs = require('node:fs');
const path = require('node:path');
const { pominBezBuildu, WYMAGAJ_BUILDU, REPO } = require('./pomoc.cjs');

let chromium = null;
try { ({ chromium } = require('playwright')); } catch { /* brak Playwright */ }

const OPCJE_TESTU = { skip: pominBezBuildu(!chromium, 'brak playwright'), timeout: 120000 };
const JS = path.join(REPO, 'public/assets/js');

/** Uruchamia Chromium raz na plik testów. Zwraca null (i pomija test), gdy przeglądarki brak poza CI. */
async function przegladarka(t) {
  try {
    return await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  } catch (e) {
    if (WYMAGAJ_BUILDU) throw e;
    t.skip(`brak przeglądarki (${e.message.split('\n')[0]})`);
    return null;
  }
}

/** Otwiera stronę testową z podanym <body> i skryptami z public/assets/js.
    opcje: { body, skrypty: ['app.js'], naPoczatku: ['panel-zgody.js'] (zaraz za <body>), poPanelu: '<script>…</script>', atrybuty: { 'app.js': 'data-x="1"' }, adres: '/strona.html?x=1',
             host: 'revagy.pl', kontekst: { viewport, reducedMotion… }, przed: async (page) => {}, obsluz: (route, req) => … }
    Zwraca { page, kontekst, zadania, bledy, karta }: zadania = adresy spoza strony i skryptów, bledy = wyjątki strony,
    karta() = druga karta z tą samą stroną w tej samej przeglądarce ({ page, zadania, bledy }). */
async function otworz(browser, opcje) {
  const host = opcje.host || 'revagy.pl';
  const adres = opcje.adres || '/strona.html';
  const sciezkaStrony = new URL(adres, `https://${host}`).pathname;
  const atrybuty = opcje.atrybuty || {};
  const znaczniki = (lista) => (lista || []).map((s) => `<script src="/assets/js/${s}" ${atrybuty[s] || ''}></script>`).join('\n');
  const skrypty = znaczniki(opcje.skrypty);
  const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>test</title>${opcje.head || ''}</head>
<body>${znaczniki(opcje.naPoczatku)}${opcje.poPanelu || ''}${opcje.body || ''}
${skrypty}</body></html>`;
  const kontekst = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...(opcje.kontekst || {}) });
  const karta = async () => {
    const page = await kontekst.newPage();
    const zadania = [];
    const bledy = [];
    page.on('pageerror', (e) => bledy.push(e.message));
    await page.route('**/*', async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      if (u.hostname === host && u.pathname === sciezkaStrony) {
        return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      }
      if (u.hostname === host && u.pathname.startsWith('/assets/js/')) {
        const plik = path.join(JS, path.basename(u.pathname));
        return route.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: fs.readFileSync(plik) });
      }
      zadania.push(req.url());
      if (opcje.obsluz) {
        // `obsluz` sam odpowiada na żądanie; zwrócone `false` = domyślna pusta odpowiedź 204.
        if ((await opcje.obsluz(route, req)) !== false) return undefined;
      }
      return route.fulfill({ status: 204, body: '' });
    });
    if (opcje.przed) await opcje.przed(page);
    await page.goto(`https://${host}${adres}`, opcje.referer ? { referer: opcje.referer } : {});
    return { page, zadania, bledy };
  };
  return { ...(await karta()), kontekst, karta };
}

module.exports = { OPCJE_TESTU, przegladarka, otworz };
