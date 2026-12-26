'use strict';
/* Testy jednostkowe public/assets/js/app.js (#101): kalkulator, sekcje niezależne od siebie (#111), FAQ, pakiety,
   proces, taśma (marquee) i kopiowanie adresu. Prawdziwe Chromium, strona testowa bez builda (js-pomoc.cjs).
   Wzór kalkulatora sprawdzany na wynikach w DOM, nie na tekście skryptu: zmiana nazw zmiennych go nie wywraca. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { OPCJE_TESTU, przegladarka, otworz } = require('./js-pomoc.cjs');

const NBSP = ' '; // separator tysięcy Intl.NumberFormat('pl-PL')

// Ten sam układ i te same wartości startowe co sekcja #kalkulator w src/pages/index.astro.
const KALKULATOR = `
<section id="kalkulator">
  <output id="out-people">8</output><input type="range" id="calc-people" min="1" max="60" step="1" value="8">
  <output id="out-hours">6 h</output><input type="range" id="calc-hours" min="1" max="30" step="1" value="6">
  <output id="out-rate">65 zł</output><input type="range" id="calc-rate" min="40" max="250" step="5" value="65">
  <input type="radio" name="share" id="share-40" value="0.4">
  <input type="radio" name="share" id="share-60" value="0.6" checked>
  <input type="radio" name="share" id="share-80" value="0.8">
  <span id="res-hours">125</span><b id="lab-now">208 h</b><i id="bar-after" style="width:40%"></i><b id="lab-after">83 h</b>
  <span id="res-year">97 000</span><span id="res-fte">0,8</span>
</section>`;

const FAQ = `
<div data-faq>
  <div class="qa"><button type="button" aria-expanded="false">Pytanie 1</button><p>Odpowiedź 1</p></div>
  <div class="qa"><button type="button" aria-expanded="false">Pytanie 2</button><p>Odpowiedź 2</p></div>
</div>`;

// Wyniki kalkulatora z DOM.
const wyniki = (page) => page.evaluate(() => Object.fromEntries(
  ['res-hours', 'res-year', 'res-fte', 'out-people', 'out-hours', 'out-rate', 'lab-now', 'lab-after']
    .map((id) => [id, document.getElementById(id).textContent])
    .concat([['bar-after', document.getElementById('bar-after').style.width]]),
));
const ustaw = (page, sel, wartosc) => page.evaluate(([s, w]) => {
  const el = document.querySelector(s);
  if (el.type === 'radio') el.checked = true; else el.value = w;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}, [sel, String(wartosc)]);

/** Wzór z opisu pod kalkulatorem: osoby × godziny × 4,33 × udział; rok × 12 × stawka; etat 160 h. */
function oczekiwane(osoby, godziny, stawka, udzial) {
  const pl = new Intl.NumberFormat('pl-PL');
  const teraz = osoby * godziny * 4.33;
  const zysk = teraz * udzial;
  return {
    'res-hours': pl.format(Math.round(zysk)),
    'res-year': pl.format(Math.round((zysk * 12 * stawka) / 1000) * 1000),
    'res-fte': (zysk / 160).toFixed(1).replace('.', ','),
    'out-people': pl.format(osoby),
    'out-hours': `${godziny} h`,
    'out-rate': `${stawka} zł`,
    'lab-now': `${pl.format(Math.round(teraz))} h`,
    'lab-after': `${pl.format(Math.round(teraz - zysk))} h`,
    'bar-after': `${Number(((1 - udzial) * 100).toFixed(6))}%`, // przeglądarka zaokrągla zapis stylu
  };
}

test('app.js: kalkulator, sekcje, FAQ, pakiety, proces, taśma, kopiowanie', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  t.after(() => browser.close());
  // Bez animacji: kalkulator pokazuje wynik od razu (gałąź reduced), liczniki i taśma bez ruchu.
  const kontekst = { reducedMotion: 'reduce' };

  await t.test('kalkulator: wartości startowe zgadzają się z wynikiem w HTML strony głównej', async () => {
    const { page, bledy } = await otworz(browser, { body: KALKULATOR, skrypty: ['app.js'], kontekst });
    const w = await wyniki(page);
    assert.deepEqual(w, oczekiwane(8, 6, 65, 0.6));
    // Te same liczby są wpisane w src/pages/index.astro (strona bez JS pokazuje to samo).
    assert.equal(w['res-hours'], '125');
    assert.equal(w['res-year'], `97${NBSP}000`);
    assert.equal(w['res-fte'], '0,8');
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('kalkulator: przeliczenie po zmianie suwaków i udziału (wzór, format pl-PL, pasek)', async () => {
    const { page } = await otworz(browser, { body: KALKULATOR, skrypty: ['app.js'], kontekst });
    await ustaw(page, '#calc-people', 40);
    await ustaw(page, '#calc-hours', 12);
    await ustaw(page, '#calc-rate', 120);
    await ustaw(page, '#share-80', '');
    const w = await wyniki(page);
    assert.deepEqual(w, oczekiwane(40, 12, 120, 0.8));
    assert.equal(w['res-hours'], '1663'); // 40 × 12 × 4,33 × 0,8 = 1662,72; pl-PL nie grupuje liczb 4-cyfrowych
    assert.equal(w['res-year'], `2${NBSP}394${NBSP}000`);
    assert.equal(w['res-fte'], '10,4');
    assert.equal(w['bar-after'], '20%');
    // Wypełnienie suwaka (--p) z min/max: (40 - 1) / 59.
    const p = await page.$eval('#calc-people', (el) => el.style.getPropertyValue('--p'));
    assert.equal(parseFloat(p).toFixed(3), ((39 / 59) * 100).toFixed(3));
    await page.context().close();
  });

  await t.test('kalkulator (#368): odnośnik pod wynikiem niesie opis dopiero po zmianie ustawień, z liczbami jak na ekranie', async () => {
    const cta = '<a id="cta" href="#kontakt" data-kontakt-temat="kalkulator-roi">Sprawdź</a></section>';
    const { page, bledy } = await otworz(browser, { body: KALKULATOR.replace('</section>', cta), skrypty: ['app.js'], kontekst });
    const opis = () => page.evaluate(() => document.getElementById('cta').dataset.kontaktWiadomosc || null);
    assert.equal(await opis(), null, 'wartości startowe to nie dane odwiedzającego');
    await ustaw(page, '#calc-people', 20);
    await ustaw(page, '#calc-hours', 10);
    await ustaw(page, '#share-80', 0.8);
    const w = await wyniki(page);
    const tekst = await opis();
    assert.equal(tekst, 'Z kalkulatora: osoby: 20, godziny tygodniowo na osobę: 10, koszt godziny: 65 zł, automatyzacja: 80% tej pracy. '
      + 'Szacunek: 693 h miesięcznie, 540 000 zł rocznie.');
    assert.ok(tekst.includes(`${w['res-hours']} h miesięcznie`) && tekst.includes(`${w['res-year'].replace(/\s/g, ' ')} zł rocznie`));
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('kalkulator: skrajne wartości suwaków i brak zaznaczonego udziału (domyślnie drugi przycisk)', async () => {
    const body = KALKULATOR.replace(' checked>', '>');
    const { page } = await otworz(browser, { body, skrypty: ['app.js'], kontekst });
    assert.deepEqual(await wyniki(page), oczekiwane(8, 6, 65, 0.6));
    await ustaw(page, '#calc-people', 1);
    await ustaw(page, '#calc-hours', 1);
    await ustaw(page, '#calc-rate', 40);
    assert.deepEqual(await wyniki(page), oczekiwane(1, 1, 40, 0.6));
    assert.equal((await wyniki(page))['res-year'], '1000'); // 2,598 h × 12 × 40 = 1247 zł → 1000; pl-PL nie grupuje liczb 4-cyfrowych
    await page.context().close();
  });

  await t.test('kalkulator z animacją kończy na tych samych liczbach', async () => {
    const { page } = await otworz(browser, { body: KALKULATOR, skrypty: ['app.js'] });
    await ustaw(page, '#calc-people', 20);
    await page.waitForFunction(() => document.getElementById('res-hours').textContent === '312', null, { timeout: 5000 });
    assert.deepEqual(await wyniki(page), oczekiwane(20, 6, 65, 0.6));
    await page.context().close();
  });

  await t.test('niepełny kalkulator nie wyłącza FAQ ani innych sekcji (#111)', async () => {
    // Kalkulator bez pól wyniku i bez przycisków udziału: sekcja się nie uruchamia, reszta działa, brak wyjątków.
    const body = '<input type="range" id="calc-people" value="8"><input id="calc-hours"><input id="calc-rate">' + FAQ;
    const { page, bledy } = await otworz(browser, { body, skrypty: ['app.js'], kontekst });
    await page.click('[data-faq] .qa:nth-child(1) button');
    assert.equal(await page.getAttribute('[data-faq] .qa:nth-child(1) button', 'aria-expanded'), 'true');
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('FAQ: klik otwiera i zamyka pytanie, aria-expanded idzie za klasą is-open, pytania niezależne', async () => {
    const { page } = await otworz(browser, { body: FAQ, skrypty: ['app.js'], kontekst });
    const stan = () => page.$$eval('[data-faq] .qa', (qa) => qa.map((q) => [q.classList.contains('is-open'), q.querySelector('button').getAttribute('aria-expanded')]));
    await page.click('[data-faq] .qa:nth-child(1) button');
    assert.deepEqual(await stan(), [[true, 'true'], [false, 'false']]);
    await page.click('[data-faq] .qa:nth-child(2) button');
    assert.deepEqual(await stan(), [[true, 'true'], [true, 'true']]);
    await page.click('[data-faq] .qa:nth-child(1) button');
    assert.deepEqual(await stan(), [[false, 'false'], [true, 'true']]);
    await page.context().close();
  });

  // Ten sam układ co sekcja #pakiety w src/pages/index.astro (zakładki w nagłówku, panel obok).
  const PAKIETY = `<section><header><div role="tablist" aria-label="Model współpracy">
    <button type="button" role="tab" id="pakiety-tab-projekt" aria-selected="true" aria-controls="pakiety-panel" data-mode="projekt">Wdrożenie</button>
    <button type="button" role="tab" id="pakiety-tab-opieka" aria-selected="false" aria-controls="pakiety-panel" tabindex="-1" data-mode="opieka">Stała opieka</button>
  </div></header>
  <div id="pakiety-panel" role="tabpanel" aria-labelledby="pakiety-tab-projekt" data-plans data-mode="projekt"><a href="#k">Zapytaj</a></div></section>`;
  const stanPakietow = (page) => page.evaluate(() => ({
    tryb: document.querySelector('[data-plans]').dataset.mode,
    etykieta: document.querySelector('[data-plans]').getAttribute('aria-labelledby'),
    wybrane: [...document.querySelectorAll('[role="tab"]')].map((b) => b.getAttribute('aria-selected')),
    tabindex: [...document.querySelectorAll('[role="tab"]')].map((b) => b.getAttribute('tabindex')),
    fokus: document.activeElement && document.activeElement.id,
  }));

  await t.test('pakiety: klik ustawia aria-selected, tabindex, tryb listy i etykietę panelu', async () => {
    const { page } = await otworz(browser, { body: PAKIETY, skrypty: ['app.js'], kontekst });
    await page.click('#pakiety-tab-opieka');
    assert.deepEqual(await stanPakietow(page), {
      tryb: 'opieka', etykieta: 'pakiety-tab-opieka', wybrane: ['false', 'true'], tabindex: ['-1', '0'], fokus: 'pakiety-tab-opieka',
    });
    await page.click('#pakiety-tab-projekt');
    assert.equal((await stanPakietow(page)).tryb, 'projekt');
    await page.context().close();
  });

  await t.test('pakiety: strzałki, Home i End przełączają zakładki z fokusem (roving tabindex)', async () => {
    const { page } = await otworz(browser, { body: PAKIETY, skrypty: ['app.js'], kontekst });
    await page.focus('#pakiety-tab-projekt');
    await page.keyboard.press('ArrowRight');
    assert.deepEqual(await stanPakietow(page), {
      tryb: 'opieka', etykieta: 'pakiety-tab-opieka', wybrane: ['false', 'true'], tabindex: ['-1', '0'], fokus: 'pakiety-tab-opieka',
    });
    await page.keyboard.press('ArrowRight'); // zawija do pierwszej
    assert.deepEqual((await stanPakietow(page)).wybrane, ['true', 'false']);
    await page.keyboard.press('ArrowLeft'); // zawija do ostatniej
    assert.equal((await stanPakietow(page)).fokus, 'pakiety-tab-opieka');
    await page.keyboard.press('Home');
    assert.deepEqual(await stanPakietow(page), {
      tryb: 'projekt', etykieta: 'pakiety-tab-projekt', wybrane: ['true', 'false'], tabindex: ['0', '-1'], fokus: 'pakiety-tab-projekt',
    });
    await page.keyboard.press('Alt+ArrowLeft'); // skrót przeglądarki, zakładki go nie przechwytują
    assert.equal((await stanPakietow(page)).tryb, 'projekt');
    await page.keyboard.press('End');
    assert.equal((await stanPakietow(page)).tryb, 'opieka');
    // Tab z aktywnej zakładki przechodzi do panelu (link), a nie do drugiej zakładki.
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Zapytaj');
    await page.context().close();
  });

  await t.test('proces: klik w krok aktywuje krok, panel i nazwę', async () => {
    const krok = (i) => `<div class="story-step${i ? '' : ' is-active'}">krok ${i}</div><div class="pane${i ? '' : ' is-active'}"></div>`;
    const body = `<div data-story><h3 data-story-title>audyt</h3>${[0, 1, 2, 3].map(krok).join('')}</div>`;
    const { page } = await otworz(browser, { body, skrypty: ['app.js'], kontekst });
    await page.locator('.story-step').nth(2).click();
    assert.equal(await page.textContent('[data-story-title]'), 'wdrożenie');
    assert.deepEqual(await page.$$eval('.story-step', (s) => s.map((x) => x.classList.contains('is-active'))), [false, false, true, false]);
    assert.deepEqual(await page.$$eval('.pane', (s) => s.map((x) => x.classList.contains('is-active'))), [false, false, true, false]);
    await page.context().close();
  });

  await t.test('taśma: kopia każdej pozycji z aria-hidden i akcentami co 7. i co 4. pozycję', async () => {
    const body = `<ul data-marquee>${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<li>poz ${i}</li>`).join('')}</ul>`;
    const { page } = await otworz(browser, { body, skrypty: ['app.js'], kontekst });
    const li = await page.$$eval('[data-marquee] li', (l) => l.map((x) => [x.textContent, x.getAttribute('aria-hidden'), x.dataset.tone || '']));
    assert.equal(li.length, 16);
    assert.deepEqual(li.slice(0, 8).map((x) => x[1]), Array(8).fill(null), 'oryginały bez aria-hidden');
    assert.deepEqual(li.slice(8), [
      ['poz 1', 'true', ''], ['poz 2', 'true', 'ink'], ['poz 3', 'true', ''], ['poz 4', 'true', 'accent'],
      ['poz 5', 'true', ''], ['poz 6', 'true', 'ink'], ['poz 7', 'true', ''], ['poz 8', 'true', ''],
    ]);
    await page.context().close();
  });

  await t.test('kopiowanie adresu: „Skopiowano.” albo adres w komunikacie, gdy schowek odmawia', async () => {
    const body = '<p><button type="button" data-copy="kontakt@revagy.pl">Kopiuj</button><span data-copy-msg></span></p>';
    const ok = await otworz(browser, {
      body, skrypty: ['app.js'], kontekst,
      przed: (page) => page.addInitScript(() => {
        window.__schowek = [];
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (s) => { window.__schowek.push(s); } } });
      }),
    });
    await ok.page.click('[data-copy]');
    await ok.page.waitForFunction(() => document.querySelector('[data-copy-msg]').textContent !== '');
    assert.equal(await ok.page.textContent('[data-copy-msg]'), ' Skopiowano.');
    assert.deepEqual(await ok.page.evaluate(() => window.__schowek), ['kontakt@revagy.pl']);
    await ok.page.context().close();

    const brak = await otworz(browser, {
      body, skrypty: ['app.js'], kontekst,
      przed: (page) => page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('NotAllowed')) } });
      }),
    });
    await brak.page.click('[data-copy]');
    await brak.page.waitForFunction(() => document.querySelector('[data-copy-msg]').textContent !== '');
    assert.equal(await brak.page.textContent('[data-copy-msg]'), ' Adres: kontakt@revagy.pl');
    await brak.page.context().close();
  });
});
