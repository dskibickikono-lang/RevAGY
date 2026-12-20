'use strict';
/* Testy jednostkowe public/assets/js/wiedza-filtr.js (#331): filtr działów i wyszukiwanie na liście wpisów /wiedza.html.
   Bez JS blok filtra zostaje ukryty; ze skryptem: przycisk działu, słowa bez polskich znaków, licznik aria-live,
   komunikat „brak wyników”, wiele słów naraz. Prawdziwe Chromium, znaczniki jak w src/pages/[wiedza].astro (js-pomoc.cjs). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { OPCJE_TESTU, przegladarka, otworz } = require('./js-pomoc.cjs');

const WPISY = [
  ['finanse', 'KSeF i faktury kosztowe', 'Jak przyjąć fakturę z KSeF bez przepisywania.'],
  ['finanse', 'Windykacja bez psucia relacji', 'Przypomnienia o należnościach.'],
  ['sprzedaz', 'Lead z formularza w CRM', 'Zapytanie trafia do systemu bez arkusza.'],
  ['dane-i-bezpieczenstwo', 'AI a RODO', 'Źródła prawa i umowa powierzenia.'],
];

const BODY = `
<div class="filtr-wpisow" data-filtr hidden>
  <input id="filtr-tekst" type="search">
  <div role="group" aria-label="Dział">
    <button type="button" data-dzial="" aria-pressed="true">Wszystkie</button>
    <button type="button" data-dzial="finanse" aria-pressed="false">Finanse</button>
    <button type="button" data-dzial="sprzedaz" aria-pressed="false">Sprzedaż</button>
  </div>
  <p aria-live="polite" data-filtr-wynik></p>
</div>
<ul class="wpisy-siatka">
  ${WPISY.map(([k, t, o]) => `<li data-klaster="${k}" data-szukaj="${t} ${o}"><h3>${t}</h3></li>`).join('\n  ')}
</ul>
<p data-filtr-pusto hidden>Brak</p>`;

const widoczne = (page) => page.$$eval('.wpisy-siatka > li', (li) => li.filter((x) => !x.hidden).map((x) => x.querySelector('h3').textContent));

test('wiedza-filtr.js: bez skryptu blok filtra ukryty, wszystkie karty widoczne', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  try {
    const { page } = await otworz(browser, { body: BODY, adres: '/wiedza.html' });
    assert.equal(await page.$eval('[data-filtr]', (el) => el.hidden), true);
    assert.equal((await widoczne(page)).length, WPISY.length);
  } finally { await browser.close(); }
});

test('wiedza-filtr.js: dział, wyszukiwanie bez polskich znaków, licznik i brak wyników', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  try {
    const { page, bledy } = await otworz(browser, { body: BODY, adres: '/wiedza.html', skrypty: ['wiedza-filtr.js'] });
    await page.waitForFunction(() => !document.querySelector('[data-filtr]').hidden);
    const wynik = () => page.$eval('[data-filtr-wynik]', (el) => el.textContent);
    assert.equal(await wynik(), '', 'bez filtra licznik pusty');

    await page.click('[data-dzial="finanse"]');
    assert.deepEqual(await widoczne(page), ['KSeF i faktury kosztowe', 'Windykacja bez psucia relacji']);
    assert.equal(await page.$eval('[data-dzial="finanse"]', (b) => b.getAttribute('aria-pressed')), 'true');
    assert.equal(await page.$eval('[data-dzial=""]', (b) => b.getAttribute('aria-pressed')), 'false');
    assert.equal(await wynik(), 'Pokazano 2 z 4 artykułów.');

    await page.fill('#filtr-tekst', 'naleznosci');
    assert.deepEqual(await widoczne(page), ['Windykacja bez psucia relacji'], '„naleznosci” znajduje „należności”');

    await page.click('[data-dzial=""]');
    await page.fill('#filtr-tekst', 'zrodla rodo');
    assert.deepEqual(await widoczne(page), ['AI a RODO'], 'wiele słów naraz, „zrodla” znajduje „Źródła”');

    await page.fill('#filtr-tekst', 'magazyn');
    assert.deepEqual(await widoczne(page), []);
    assert.equal(await page.$eval('[data-filtr-pusto]', (el) => el.hidden), false, 'komunikat o braku wyników');

    await page.fill('#filtr-tekst', '');
    assert.equal((await widoczne(page)).length, WPISY.length);
    assert.equal(await page.$eval('[data-filtr-pusto]', (el) => el.hidden), true);
    assert.equal(await wynik(), '');
    assert.deepEqual(bledy, []);
  } finally { await browser.close(); }
});
