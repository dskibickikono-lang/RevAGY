'use strict';
/* Testy jednostkowe public/assets/js/podpowiedz-404.js (#343): najbliższy istniejący adres na stronie błędu.
   Prawdziwe Chromium, mapa strony podana w teście (js-pomoc.cjs). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { OPCJE_TESTU, przegladarka, otworz } = require('./js-pomoc.cjs');

const BODY = '<main class="lost-outer"><p data-podpowiedz hidden>Czy chodziło o stronę <a href="/"></a>?</p></main>';
const SCIEZKI = ['/', '/dla-firm.html', '/finanse.html', '/kontakt.html', '/wdrozenia.html', '/en/', '/en/contact.html', '/wiedza/finanse.html',
  '/wiedza/ai-a-rodo.html', '/wiedza/ksef-faktury-kosztowe.html', '/wiedza/obieg-faktur-kosztowych.html'];
const MAPA = `<?xml version="1.0"?><urlset>${SCIEZKI.map((s) => `<url><loc>https://revagy.pl${s}</loc></url>`).join('')}</urlset>`;

test('podpowiedz-404.js: literówki, stare katalogi, polskie znaki, brak podobnego adresu i brak mapy', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  t.after(() => browser.close());
  const podpowiedz = async (adres, mapa = { status: 200, contentType: 'application/xml', body: MAPA }) => {
    const { page, zadania, bledy } = await otworz(browser, { body: BODY, adres, skrypty: ['podpowiedz-404.js'], obsluz: (route) => route.fulfill(mapa) });
    await page.waitForLoadState('networkidle');
    const wynik = await page.$eval('[data-podpowiedz]', (p) => (p.hidden ? null : [p.querySelector('a').getAttribute('href'), p.textContent]));
    assert.deepEqual(zadania, ['https://revagy.pl/sitemap.xml'], 'wpisany adres nigdzie nie wychodzi');
    assert.deepEqual(bledy, []);
    await page.context().close();
    return wynik;
  };

  assert.deepEqual(await podpowiedz('/dla-frm.html?x=1'), ['/dla-firm.html', 'Czy chodziło o stronę revagy.pl/dla-firm.html?']);
  for (const [adres, cel] of [
    ['/dla_firm', '/dla-firm.html'],
    ['/Wdro%C5%BCenia/', '/wdrozenia.html'],
    ['/finanse.php', '/finanse.html'],
    ['/blog/ksef-faktury-kosztowe', '/wiedza/ksef-faktury-kosztowe.html'],
    ['/wiedza/obieg-faktur-kosztowch.html', '/wiedza/obieg-faktur-kosztowych.html'],
    ['/en/contct.html', '/en/contact.html'],
  ]) assert.equal((await podpowiedz(adres) || [])[0], cel, adres);

  for (const adres of ['/wp-login.php', '/zupelnie-inny-temat.html', '/a', '/%E0%A4%A', `/${'x'.repeat(400)}`]) {
    assert.equal(await podpowiedz(adres), null, adres);
  }
  assert.equal(await podpowiedz('/dla-frm.html', { status: 500, body: '' }), null, 'bez mapy strona działa bez podpowiedzi');
});
