'use strict';
/* Testy jednostkowe public/assets/js/nav.js (#101): maszyna stanów menu głównego (T-053, D-064).
   Komputer (1280 px): przejęcie od wariantu bez JS, przełączanie i przypinanie paneli, najwyżej jeden otwarty panel,
   podgląd po najechaniu, Escape z powrotem fokusu, klik poza menu. Telefon (390 px): nakładka modalna, inert tła
   (także elementów dodanych później), focus trap, Escape, kotwica, zmiana szerokości.
   Prawdziwe Chromium, nagłówek o strukturze z src/components/Naglowek.astro (js-pomoc.cjs). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { OPCJE_TESTU, przegladarka, otworz } = require('./js-pomoc.cjs');

// Minimalny CSS: na komputerze menu jest częścią paska, panel widać tylko w otwartej grupie.
const CSS = `<style>
  .nav-panel { display: none; } .nav-item.is-open .nav-panel { display: block; }
  @media (min-width: 1021px) { .nav-item { position: relative; display: inline-block; } .nav-panel { position: absolute; top: 100%; left: 0; background: #fff; } }
  @media (min-width: 1021px) { #menu-glowne[popover] { display: block; position: static; inset: auto; } .menu-toggle { display: none; } }
  .site-header { position: sticky; top: 0; background: #fff; z-index: 2; } main { height: 3000px; }
</style>`;

const grupa = (id, etykieta, linki, aktywna) => `
      <div class="nav-item">
        <button class="nav-link${aktywna ? ' jest-aktywna' : ''}" type="button">${etykieta}</button>
        <div class="nav-panel" id="panel-${id}"><ul>${linki.map((l) => `<li><a href="${l}">${l}</a></li>`).join('')}</ul></div>
      </div>`;

function naglowek({ aktywna = null } = {}) {
  return `
<a class="skip" href="#tresc">Przejdź do treści</a>
<header class="site-header" id="top">
  <div class="header-row">
    <a class="logo" href="/">REVAGY</a>
    <div class="menu-glowne" id="menu-glowne" popover>
      <div class="menu-gora"><a class="logo" href="/">REVAGY</a>
        <button class="menu-zamknij" type="button" popovertarget="menu-glowne" popovertargetaction="hide" aria-label="Zamknij menu">x</button></div>
      <nav class="main-nav" aria-label="Główna nawigacja">
        ${grupa('uslugi', 'Usługi', ['/finanse.html', '/sprzedaz.html'], aktywna === 'uslugi')}
        ${grupa('firma', 'Firma', ['/dla-firm.html', '/kontakt.html'], aktywna === 'firma')}
        ${grupa('wiedza', 'Wiedza', ['/wiedza.html', '/strona.html#kalkulator'], aktywna === 'wiedza')}
        <a class="nav-link nav-bezposredni" href="/wdrozenia.html">Przykłady wdrożeń</a>
      </nav>
      <div class="menu-cta"><a class="btn" href="/#kontakt">Konsultacja</a></div>
    </div>
    <div class="header-actions">
      <a class="btn cta-kompakt" href="/#kontakt">Konsultacja</a>
      <button class="menu-toggle" type="button" popovertarget="menu-glowne" aria-controls="menu-glowne" aria-label="Otwórz menu">Menu</button>
    </div>
  </div>
</header>
<main id="tresc"><p><a id="w-tresci" href="/x.html">link w treści</a></p></main>
<footer><a href="/polityka-prywatnosci.html">Polityka</a></footer>`;
}

const KOMPUTER = { viewport: { width: 1280, height: 800 } };
const TELEFON = { viewport: { width: 390, height: 844 }, hasTouch: true };

const stanGrup = (page) => page.$$eval('#menu-glowne .nav-item', (it) => it.map((i) => ({
  otwarta: i.classList.contains('is-open'),
  expanded: i.querySelector('.nav-link').getAttribute('aria-expanded'),
  tabindex: Array.from(i.querySelectorAll('.nav-panel a'), (a) => a.getAttribute('tabindex')),
})));
const otwarte = async (page) => (await stanGrup(page)).map((g) => g.otwarta);
const aktywny = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return el ? (el.getAttribute('aria-label') || el.textContent.trim()) : null;
});

test('nav.js: menu na komputerze i nakładka na telefonie', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  t.after(() => browser.close());
  const strona = (kontekst, opcje = {}) => otworz(browser, { head: CSS, body: naglowek(opcje), skrypty: ['nav.js'], kontekst, ...opcje });

  await t.test('start: przejęcie od wariantu bez JS (popover manual, bez popovertarget, stan przycisków, Tab poza panelami)', async () => {
    const { page, bledy } = await strona(KOMPUTER);
    assert.equal(await page.getAttribute('#menu-glowne', 'popover'), 'manual');
    assert.equal(await page.$eval('.site-header', (h) => h.classList.contains('nav-js')), true);
    for (const sel of ['.menu-toggle', '.menu-zamknij']) {
      assert.equal(await page.getAttribute(sel, 'popovertarget'), null, sel);
      assert.equal(await page.getAttribute(sel, 'popovertargetaction'), null, sel);
    }
    assert.equal(await page.getAttribute('.menu-toggle', 'aria-expanded'), 'false');
    assert.deepEqual(await page.$$eval('.nav-item .nav-link', (b) => b.map((x) => x.getAttribute('aria-controls'))), ['panel-uslugi', 'panel-firma', 'panel-wiedza']);
    assert.deepEqual(await stanGrup(page), [0, 1, 2].map(() => ({ otwarta: false, expanded: 'false', tabindex: ['-1', '-1'] })));
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('komputer: klik otwiera i przypina panel, drugi klik zamyka; otwarta najwyżej jedna grupa', async () => {
    const { page } = await strona(KOMPUTER);
    await page.click('.nav-item:nth-child(1) .nav-link');
    assert.deepEqual(await stanGrup(page), [
      { otwarta: true, expanded: 'true', tabindex: [null, null] },
      { otwarta: false, expanded: 'false', tabindex: ['-1', '-1'] },
      { otwarta: false, expanded: 'false', tabindex: ['-1', '-1'] },
    ]);
    // Przypięty panel nie zamyka się po wyjściu kursora.
    await page.mouse.move(640, 700);
    await page.waitForTimeout(250);
    assert.deepEqual(await otwarte(page), [true, false, false]);
    await page.click('.nav-item:nth-child(2) .nav-link');
    assert.deepEqual(await otwarte(page), [false, true, false]);
    await page.click('.nav-item:nth-child(2) .nav-link');
    assert.deepEqual(await otwarte(page), [false, false, false]);
    await page.context().close();
  });

  await t.test('komputer: klawiatura (Enter) przełącza panel, Tab po pasku niczego nie otwiera', async () => {
    const { page } = await strona(KOMPUTER);
    await page.focus('.nav-item:nth-child(1) .nav-link');
    await page.keyboard.press('Tab');
    assert.equal(await aktywny(page), 'Firma', 'zamknięty panel jest poza kolejnością Tab');
    assert.deepEqual(await otwarte(page), [false, false, false]);
    await page.keyboard.press('Enter');
    assert.deepEqual(await otwarte(page), [false, true, false]);
    await page.keyboard.press('Tab');
    assert.equal(await aktywny(page), '/dla-firm.html', 'otwarty panel jest w kolejności Tab');
    await page.focus('.nav-item:nth-child(2) .nav-link');
    await page.keyboard.press('Enter');
    assert.deepEqual(await otwarte(page), [false, false, false], 'Enter z klawiatury na otwartej grupie zamyka');
    await page.context().close();
  });

  await t.test('komputer: Escape zamyka panel i oddaje fokus przyciskowi grupy', async () => {
    const { page } = await strona(KOMPUTER);
    await page.click('.nav-item:nth-child(3) .nav-link');
    await page.focus('#panel-wiedza a');
    await page.keyboard.press('Escape');
    assert.deepEqual(await otwarte(page), [false, false, false]);
    assert.equal(await aktywny(page), 'Wiedza');
    await page.context().close();
  });

  await t.test('komputer: klik poza menu i wybór odnośnika zamykają panel', async () => {
    const { page } = await strona(KOMPUTER);
    await page.click('.nav-item:nth-child(1) .nav-link');
    await page.click('main p');
    assert.deepEqual(await otwarte(page), [false, false, false]);
    await page.click('.nav-item:nth-child(3) .nav-link');
    await page.click('#panel-wiedza a[href$="#kalkulator"]');
    assert.deepEqual(await otwarte(page), [false, false, false]);
    await page.context().close();
  });

  await t.test('komputer: podgląd po najechaniu (100 ms), przejście na sąsiednią grupę, zamknięcie po wyjściu (120 ms)', async () => {
    const { page } = await strona(KOMPUTER);
    await page.hover('.nav-item:nth-child(1) .nav-link');
    assert.deepEqual(await otwarte(page), [false, false, false], 'bez natychmiastowego otwarcia');
    await page.waitForFunction(() => document.querySelector('.nav-item').classList.contains('is-open'), null, { timeout: 2000 });
    await page.hover('.nav-item:nth-child(2) .nav-link');
    assert.deepEqual(await otwarte(page), [false, true, false], 'sąsiednia grupa od razu');
    await page.mouse.move(640, 700);
    await page.waitForFunction(() => !document.querySelector('.nav-item.is-open'), null, { timeout: 2000 });
    // Podgląd przypięty klikiem zostaje.
    await page.hover('.nav-item:nth-child(1) .nav-link');
    await page.waitForFunction(() => document.querySelector('.nav-item').classList.contains('is-open'), null, { timeout: 2000 });
    await page.click('.nav-item:nth-child(1) .nav-link');
    await page.mouse.move(640, 700);
    await page.waitForTimeout(300);
    assert.deepEqual(await otwarte(page), [true, false, false]);
    await page.context().close();
  });

  await t.test('komputer: klasa is-scrolled po przewinięciu o więcej niż 8 px', async () => {
    const { page } = await strona(KOMPUTER);
    const przewiniety = () => page.$eval('.site-header', (h) => h.classList.contains('is-scrolled'));
    assert.equal(await przewiniety(), false);
    await page.evaluate(() => window.scrollTo(0, 50));
    await page.waitForFunction(() => document.querySelector('.site-header').classList.contains('is-scrolled'));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => !document.querySelector('.site-header').classList.contains('is-scrolled'));
    await page.context().close();
  });

  await t.test('telefon: nakładka modalna, inert tła, fokus na „Zamknij”, grupa bieżącej strony rozwinięta; Escape wraca', async () => {
    const { page, bledy } = await strona(TELEFON, { aktywna: 'firma' });
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.click('.menu-toggle');
    assert.deepEqual(await page.$eval('#menu-glowne', (m) => [m.getAttribute('role'), m.getAttribute('aria-modal'), m.getAttribute('aria-label'), m.matches(':popover-open')]),
      ['dialog', 'true', 'Menu główne', true]);
    assert.equal(await page.$eval('html', (h) => h.classList.contains('menu-zablokowane')), true);
    assert.equal(await page.getAttribute('.menu-toggle', 'aria-expanded'), 'true');
    assert.deepEqual(await page.$$eval('.skip, main, footer, .header-actions, .header-row > .logo', (els) => els.map((e) => e.inert)), [true, true, true, true, true]);
    assert.equal(await page.$eval('#menu-glowne', (m) => m.inert), false);
    assert.equal(await aktywny(page), 'Zamknij menu');
    assert.deepEqual(await otwarte(page), [false, true, false]);
    // Element dodany do <body> przy otwartej nakładce (np. baner zgody) też trafia do tła.
    await page.evaluate(() => { const s = document.createElement('section'); s.id = 'baner'; document.body.appendChild(s); });
    await page.waitForFunction(() => document.getElementById('baner').inert === true);

    await page.keyboard.press('Escape');
    assert.equal(await page.$eval('#menu-glowne', (m) => m.getAttribute('role')), null);
    assert.equal(await page.$eval('#menu-glowne', (m) => m.matches(':popover-open')), false);
    assert.equal(await page.$eval('html', (h) => h.classList.contains('menu-zablokowane')), false);
    assert.deepEqual(await page.$$eval('.skip, main, footer, .header-actions, #baner', (els) => els.map((e) => e.inert)), [false, false, false, false, false]);
    assert.deepEqual(await page.$eval('.menu-toggle', (b) => [b.getAttribute('aria-expanded'), b.getAttribute('aria-label')]), ['false', 'Otwórz menu']);
    assert.equal(await aktywny(page), 'Otwórz menu');
    assert.deepEqual(await otwarte(page), [false, false, false]);
    assert.equal(await page.evaluate(() => Math.round(window.scrollY)), 400, 'przewinięcie tła przywrócone');
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('telefon: bez grupy bieżącej strony rozwinięta pierwsza; przyciski grup przełączają się niezależnie', async () => {
    const { page } = await strona(TELEFON);
    await page.click('.menu-toggle');
    assert.deepEqual(await otwarte(page), [true, false, false]);
    await page.click('.nav-item:nth-child(3) .nav-link');
    assert.deepEqual(await otwarte(page), [true, false, true]);
    await page.click('.nav-item:nth-child(1) .nav-link');
    assert.deepEqual(await otwarte(page), [false, false, true]);
    await page.context().close();
  });

  await t.test('telefon: focus trap — Tab z ostatniego wraca na pierwszy, Shift+Tab z pierwszego na ostatni', async () => {
    const { page } = await strona(TELEFON);
    await page.click('.menu-toggle');
    const widoczne = () => page.$$eval('#menu-glowne a[href], #menu-glowne button:not([disabled])',
      (els) => els.filter((x) => x.getClientRects().length).map((x) => x.getAttribute('aria-label') || x.textContent.trim()));
    const lista = await widoczne();
    await page.focus('#menu-glowne .menu-cta a');
    assert.equal(await aktywny(page), lista[lista.length - 1]);
    await page.keyboard.press('Tab');
    assert.equal(await aktywny(page), lista[0]);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await aktywny(page), lista[lista.length - 1]);
    await page.context().close();
  });

  await t.test('telefon: kotwica na tej samej stronie zamyka nakładkę przed przejściem', async () => {
    const { page } = await strona(TELEFON);
    await page.click('.menu-toggle');
    await page.click('.nav-item:nth-child(3) .nav-link');
    await page.click('#panel-wiedza a[href$="#kalkulator"]');
    assert.equal(await page.$eval('#menu-glowne', (m) => m.getAttribute('aria-modal')), null);
    assert.equal(await page.$eval('main', (m) => m.inert), false);
    await page.context().close();
  });

  await t.test('telefon → komputer: poszerzenie okna zamyka nakładkę i przenosi fokus na pasek', async () => {
    const { page } = await strona(TELEFON, { aktywna: 'wiedza' });
    await page.click('.menu-toggle');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForFunction(() => !document.getElementById('menu-glowne').hasAttribute('role'));
    assert.equal(await page.$eval('main', (m) => m.inert), false);
    assert.deepEqual(await otwarte(page), [false, false, false]);
    assert.equal(await aktywny(page), 'Wiedza', 'fokus na grupie bieżącej strony');
    await page.context().close();
  });
});
