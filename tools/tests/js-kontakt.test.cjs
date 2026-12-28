'use strict';
/* Testy jednostkowe public/assets/js/kontakt.js i wejscie.js (#101): walidacja pól lead.v2, wstępne wypełnienie z
   odnośnika agenta (D-081), treść wysyłanego zapytania (pierwsze wejście/UTM, klucz idempotencji), obsługa odpowiedzi
   bramki i błędu ochrony przed spamem; wejscie.js zapisuje pierwsze wejście tak samo, jak czyta je formularz.
   Bez builda, bez sieci: formularz o strukturze src/components/FormularzKontaktowy.astro, atrapa Turnstile,
   odpowiedzi /api/kontakt z page.route (js-pomoc.cjs). Pełny przebieg na zbudowanej stronie: npm run test:form.
   Pól Conversions API (event_id, fbp, fbc) nie sprawdzamy: zmienia je PR 263 (D-075). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { OPCJE_TESTU, przegladarka, otworz } = require('./js-pomoc.cjs');

const LEAD = `ld_${'a'.repeat(32)}`;
const UUID4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const TEMATY = ['audyt', 'wdrozenie', 'kalkulator-roi', 'inne']; // src/config/kontakt.ts TEMATY_KONTAKTU
const SKALE = ['1-49', '50-250', '251-1000', '1001-plus']; // src/config/kontakt.ts SKALE_KONTAKTU

const pole = (name, typ, dodatki = '') => `
  <input id="kontakt-${name}" name="${name}" type="${typ}" aria-invalid="false" ${dodatki}><span id="kontakt-${name}-error"></span>`;
const lista = (name, pusta, wartosci) => `
  <select id="kontakt-${name}" name="${name}" aria-invalid="false"><option value="">${pusta}</option>${wartosci.map((w) => `<option value="${w}">${w}</option>`).join('')}</select>
  <span id="kontakt-${name}-error"></span>`;
const FORMULARZ = `
<form id="kontakt-form" action="/api/kontakt" method="post" novalidate data-notice-version="revagy-test-v1" data-sitekey="0xTEST">
  ${pole('name', 'text')}${pole('email', 'email')}${pole('company', 'text')}${pole('phone', 'tel')}
  ${lista('topic', 'Wybierz temat', TEMATY)}${lista('company_size', 'Nie podaję', SKALE)}
  <textarea id="kontakt-message" name="message" aria-invalid="false"></textarea>
  <span id="kontakt-message-count">0 / 4000 znaków</span><span id="kontakt-message-error"></span>
  <input id="kontakt-website" name="website" type="text" tabindex="-1">
  <div id="kontakt-challenge"></div><p id="kontakt-challenge-error"></p>
  <button type="submit" disabled aria-busy="false">Wyślij zapytanie</button>
  <p data-status role="status" tabindex="-1"></p>
</form>`;

// Atrapa Turnstile przed startem strony: render i reset oddają token po chwili (jak niewidoczne wyzwanie),
// getResponse zwraca ostatni token.
function atrapaTurnstile() {
  window.__resety = 0;
  let opcje = null;
  const wydaj = () => setTimeout(() => { window.__token = 'token-testowy'; opcje.callback('token-testowy'); }, 10);
  window.turnstile = {
    render(sel, o) {
      opcje = o;
      window.__turnstile = { sel, sitekey: o.sitekey, action: o.action };
      window.__opcje = o;
      wydaj();
      return 'widget-1';
    },
    getResponse() { return window.__token || ''; },
    reset() { window.__resety += 1; window.__token = ''; wydaj(); },
  };
}

/** Strona z formularzem; `odpowiedzi` to kolejka odpowiedzi /api/kontakt ({ status, json }), `wyslane` zbiera zapytania. */
async function stronaFormularza(browser, { adres = '/kontakt.html', odpowiedzi = [], skrypty = ['kontakt.js'], przed, turnstile = true, obsluz } = {}) {
  const wyslane = [];
  const wynik = await otworz(browser, {
    body: FORMULARZ, skrypty, adres,
    przed: async (page) => {
      if (turnstile) await page.addInitScript(atrapaTurnstile);
      await page.addInitScript(() => {
        window.__leady = [];
        document.addEventListener('lead:accepted', (e) => window.__leady.push(e.detail.lead_id));
      });
      if (przed) await przed(page);
    },
    obsluz: async (route, req) => {
      if (new URL(req.url()).pathname === '/api/kontakt') {
        wyslane.push({ body: JSON.parse(req.postData()), naglowki: req.headers() });
        const o = odpowiedzi.shift() || { status: 202, json: { ok: true, lead_id: LEAD } };
        return route.fulfill({ status: o.status, contentType: 'application/json', body: JSON.stringify(o.json || {}) });
      }
      if (obsluz) return obsluz(route, req);
      return false;
    },
  });
  return { ...wynik, wyslane };
}

async function wypelnij(page, dane = {}) {
  const d = { name: 'Anna Nowak', email: 'anna@firma.pl', company: 'Firma sp. z o.o.', topic: 'audyt', ...dane };
  for (const [k, v] of Object.entries(d)) {
    if (k === 'topic' || k === 'company_size') await page.selectOption(`#kontakt-${k}`, v);
    else await page.fill(`#kontakt-${k}`, v);
  }
}
const status = (page) => page.textContent('[data-status]');
const czekajNaStatus = (page, poczatek) => page.waitForFunction((p) => document.querySelector('[data-status]').textContent.startsWith(p), poczatek, { timeout: 10000 });
const fokusNaStatusie = (page) => page.evaluate(() => document.activeElement.hasAttribute('data-status'));
const bledne = (page) => page.$$eval('[aria-invalid="true"]', (els) => els.map((e) => e.name));

test('kontakt.js i wejscie.js: walidacja, wypełnienie z odnośnika, wysyłka, odpowiedzi bramki', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  t.after(() => browser.close());

  await t.test('pusty formularz: błędy wymaganych pól, fokus na pierwszym, nic nie idzie do bramki', async () => {
    const { page, wyslane, bledy } = await stronaFormularza(browser);
    assert.equal(await page.$eval('[type="submit"]', (b) => b.disabled), false, 'skrypt włącza przycisk');
    await page.click('[type="submit"]');
    assert.equal(await status(page), 'Sprawdź zaznaczone pola.');
    assert.deepEqual(await bledne(page), ['name', 'email', 'company', 'topic']);
    assert.equal(await page.textContent('#kontakt-name-error'), 'Podaj imię i nazwisko: od 2 do 120 znaków, w jednym wierszu.');
    assert.equal(await page.textContent('#kontakt-phone-error'), '');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt-name');
    assert.deepEqual(wyslane, []);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('walidacja pól: e-mail, telefon, długości, wiadomość do 4000 znaków', async () => {
    const { page, wyslane } = await stronaFormularza(browser);
    await wypelnij(page, { name: ' A ', email: 'to-nie-email', company: 'x'.repeat(161), phone: 'abc12' });
    await page.click('[type="submit"]');
    assert.deepEqual(await bledne(page), ['name', 'email', 'company', 'phone']);
    // Poprawione pola: błędy znikają przy kolejnej próbie, zostaje tylko wiadomość ponad 4000 znaków.
    await wypelnij(page, { name: 'Jan', email: 'jan@firma.pl', company: 'Firma', phone: '+48 (12) 345-67-89', message: 'x'.repeat(4001) });
    await page.click('[type="submit"]');
    assert.deepEqual(await bledne(page), ['message']);
    assert.equal(await page.textContent('#kontakt-name-error'), '');
    assert.deepEqual(wyslane, []);
    await page.context().close();
  });

  await t.test('poprawione pole traci oznaczenie od razu, bez ponownego wysłania; podsumowanie znika po ostatnim', async () => {
    const { page, wyslane, bledy } = await stronaFormularza(browser);
    await page.fill('#kontakt-email', 'zly');
    assert.deepEqual(await bledne(page), [], 'przed wysłaniem nie pokazujemy błędów w trakcie pisania');
    await page.click('[type="submit"]');
    assert.deepEqual(await bledne(page), ['name', 'email', 'company', 'topic']);
    await page.focus('#kontakt-email');
    await page.keyboard.press('End');
    await page.keyboard.type('@');
    assert.deepEqual(await bledne(page), ['name', 'email', 'company', 'topic'], 'wartość nadal błędna');
    await page.keyboard.type('firma.pl');
    assert.deepEqual(await bledne(page), ['name', 'company', 'topic']);
    assert.equal(await page.textContent('#kontakt-email-error'), '');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'kontakt-email', 'fokus zostaje w polu');
    await page.fill('#kontakt-name', 'Jan Test');
    await page.fill('#kontakt-company', 'Firma');
    assert.equal(await status(page), 'Sprawdź zaznaczone pola.');
    await page.selectOption('#kontakt-topic', 'audyt');
    assert.deepEqual(await bledne(page), []);
    assert.equal(await status(page), '');
    await page.fill('#kontakt-email', 'zly');
    assert.deepEqual(await bledne(page), [], 'nowy błąd dopiero przy wysłaniu');
    assert.deepEqual(wyslane, []);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('pole odrzucone przez bramkę traci oznaczenie po zmianie; inny komunikat statusu zostaje', async () => {
    const odpowiedzi = [{ status: 400, json: { error: 'validation', fields: ['company'] } }];
    const { page } = await stronaFormularza(browser, { odpowiedzi });
    await wypelnij(page);
    await page.click('[type="submit"]');
    await czekajNaStatus(page, 'Sprawdź zaznaczone pola.');
    assert.deepEqual(await bledne(page), ['company']);
    await page.evaluate(() => { document.querySelector('[data-status]').textContent = 'Inny komunikat'; });
    await page.fill('#kontakt-company', 'Firma Druga');
    assert.deepEqual(await bledne(page), []);
    assert.equal(await status(page), 'Inny komunikat');
    await page.context().close();
  });

  await t.test('odnośnik z data-kontakt-temat: ustawia pusty temat z listy, nie zmienia wyboru klienta', async () => {
    const { page, wyslane, bledy } = await stronaFormularza(browser);
    await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `<a id="zwykly" href="#kontakt">a</a>
      <a id="obcy" href="#kontakt" data-kontakt-temat="hack">b</a><a id="kalk" href="#kontakt" data-kontakt-temat="kalkulator-roi"><b>c</b></a>`));
    const temat = () => page.inputValue('#kontakt-topic');
    await page.click('[type="submit"]');
    await page.click('#zwykly');
    await page.click('#obcy');
    assert.equal(await temat(), '');
    await page.click('#kalk b');
    assert.equal(await temat(), 'kalkulator-roi');
    assert.deepEqual(await bledne(page), ['name', 'email', 'company'], 'błąd tematu znika');
    await page.selectOption('#kontakt-topic', 'inne');
    await page.focus('#kalk');
    await page.keyboard.press('Enter');
    assert.equal(await temat(), 'inne');
    assert.deepEqual(wyslane, []);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('odnośnik z data-kontakt-wiadomosc (#368): wypełnia pustą wiadomość jako tekst, nie rusza tekstu klienta', async () => {
    const { page, wyslane, bledy } = await stronaFormularza(browser);
    await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin',
      '<a id="kalk" href="#kontakt" data-kontakt-temat="kalkulator-roi">c</a>'));
    const podpowiedz = (tekst) => page.evaluate((w) => { document.getElementById('kalk').dataset.kontaktWiadomosc = w; }, tekst);
    const wiadomosc = () => page.inputValue('#kontakt-message');
    await page.click('#kalk');
    assert.equal(await wiadomosc(), '', 'bez podpowiedzi pole zostaje puste');
    await podpowiedz('Z kalkulatora: <b>12</b>');
    await page.click('#kalk');
    assert.equal(await wiadomosc(), 'Z kalkulatora: <b>12</b>');
    assert.equal(await page.textContent('#kontakt-message-count'), '24 / 4000 znaków');
    assert.equal(await page.inputValue('#kontakt-topic'), 'kalkulator-roi');
    await podpowiedz('Z kalkulatora: 20');
    await page.click('#kalk');
    assert.equal(await wiadomosc(), 'Z kalkulatora: 20', 'nietknięta podpowiedź dostaje nowszy wynik');
    await page.fill('#kontakt-message', 'Z kalkulatora: 20 i mój opis');
    await podpowiedz('Z kalkulatora: 30');
    await page.click('#kalk');
    assert.equal(await wiadomosc(), 'Z kalkulatora: 20 i mój opis', 'tekst klienta zostaje');
    assert.deepEqual(wyslane, []);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('wybór pakietu (#472): Start i Scale podmieniają tylko własną podpowiedź, temat i tekst klienta zostają', async () => {
    const pakiet = (n) => `<a id="${n}" href="#kontakt" data-kontakt-temat="wdrozenie" data-kontakt-wiadomosc="Pakiet ${n}">${n}</a>`;
    const otworzStrone = async () => {
      const s = await stronaFormularza(browser);
      await s.page.evaluate((html) => document.body.insertAdjacentHTML('afterbegin', html),
        `${pakiet('Start')}${pakiet('Scale')}<a id="kalk" href="#kontakt" data-kontakt-temat="kalkulator-roi" data-kontakt-wiadomosc="Z kalkulatora">k</a>`);
      return { ...s, stan: async () => [await s.page.inputValue('#kontakt-topic'), await s.page.inputValue('#kontakt-message')] };
    };
    const a = await otworzStrone();
    await a.page.click('#Start');
    assert.deepEqual(await a.stan(), ['wdrozenie', 'Pakiet Start']);
    await a.page.click('#Scale');
    assert.deepEqual(await a.stan(), ['wdrozenie', 'Pakiet Scale']);
    await a.page.click('#kalk');
    assert.deepEqual(await a.stan(), ['kalkulator-roi', 'Z kalkulatora'], 'nietknięty temat z podpowiedzi idzie za nowszym wyborem');
    await a.page.click('#Start');
    await a.page.fill('#kontakt-message', 'Pakiet Start dla 80 osób');
    await a.page.selectOption('#kontakt-topic', 'audyt');
    await a.page.click('#Scale');
    assert.deepEqual(await a.stan(), ['audyt', 'Pakiet Start dla 80 osób'], 'wpisy klienta zostają');
    assert.deepEqual(a.wyslane, []);
    assert.deepEqual(a.bledy, []);
    await a.page.context().close();
  });

  await t.test('licznik znaków wiadomości', async () => {
    const { page } = await stronaFormularza(browser);
    await page.fill('#kontakt-message', 'Dzień dobry');
    assert.equal(await page.textContent('#kontakt-message-count'), '11 / 4000 znaków');
    await page.context().close();
  });

  await t.test('odnośnik agenta AI (D-081): temat i wielkość tylko z listy, proces jako tekst do 500 znaków, bez wysyłki', async () => {
    const proces = `Faktury<b>kosztowe</b>\u0007 z maila\r\ndo ERP ${'y'.repeat(600)}`;
    const adres = `/kontakt.html?temat=wdrozenie&wielkosc=50-250&proces=${encodeURIComponent(proces)}`;
    const { page, wyslane } = await stronaFormularza(browser, { adres });
    assert.equal(await page.inputValue('#kontakt-topic'), 'wdrozenie');
    assert.equal(await page.inputValue('#kontakt-company_size'), '50-250');
    const wiadomosc = await page.inputValue('#kontakt-message');
    assert.equal(Array.from(wiadomosc).length, 500);
    assert.ok(wiadomosc.startsWith('Faktury<b>kosztowe</b>  z maila\ndo ERP '), JSON.stringify(wiadomosc.slice(0, 40)));
    assert.equal(await page.$('#kontakt-message b'), null, 'tekst, nie HTML');
    assert.equal(await page.textContent('#kontakt-message-count'), '500 / 4000 znaków');
    assert.deepEqual(wyslane, []);
    await page.context().close();

    const zle = await stronaFormularza(browser, { adres: '/kontakt.html?temat=hack&wielkosc=9999&proces=%20%20' });
    assert.equal(await zle.page.inputValue('#kontakt-topic'), '');
    assert.equal(await zle.page.inputValue('#kontakt-company_size'), '');
    assert.equal(await zle.page.inputValue('#kontakt-message'), '');
    await zle.page.context().close();
  });

  await t.test('odnośnik agenta AI (#543): opis procesu, temat i wielkość znikają z adresu, kampania i kotwica zostają', async () => {
    const adres = '/kontakt.html?utm_source=linkedin&temat=wdrozenie&fbclid=abc&wielkosc=50-250&proces=Faktury%20kosztowe&inne=1#kontakt-form';
    const { page, bledy } = await stronaFormularza(browser, { adres });
    assert.deepEqual([await page.inputValue('#kontakt-topic'), await page.inputValue('#kontakt-company_size'), await page.inputValue('#kontakt-message')],
      ['wdrozenie', '50-250', 'Faktury kosztowe']);
    assert.equal(await page.evaluate(() => location.pathname + location.search + location.hash),
      '/kontakt.html?utm_source=linkedin&fbclid=abc&inne=1#kontakt-form');
    assert.deepEqual(bledy, []);
    await page.context().close();

    const bez = await stronaFormularza(browser, { adres: '/kontakt.html?utm_term=a%20b&x' });
    assert.equal(await bez.page.evaluate(() => location.search), '?utm_term=a%20b&x', 'bez podpowiedzi adres zostaje co do znaku');
    await bez.page.context().close();
  });

  await t.test('wysyłka 202: treść lead.v2 (przycięte pola, bez pustych opcjonalnych, UTM pierwszego wejścia), podziękowanie, reset', async () => {
    const adres = '/kontakt.html?utm_source=linkedin&utm_medium=social&utm_campaign=k%0Aampania&inne=pomijane';
    const { page, wyslane } = await stronaFormularza(browser, { adres });
    await wypelnij(page, { name: '  Anna Nowak ', email: ' anna@firma.pl ', company: ' Firma ', message: 'Proces faktur' });
    await page.click('[type="submit"]');
    await czekajNaStatus(page, 'Dziękujemy');
    assert.equal(wyslane.length, 1);
    const { body, naglowki } = wyslane[0];
    assert.equal(body.schema_version, 'lead.v2');
    assert.deepEqual([body.name, body.email, body.company, body.topic, body.message], ['Anna Nowak', 'anna@firma.pl', 'Firma', 'audyt', 'Proces faktur']);
    assert.equal('phone' in body, false, 'pusty telefon pominięty');
    assert.equal('company_size' in body, false, '„Nie podaję” = brak klucza (#124)');
    assert.deepEqual([body.utm_source, body.utm_medium, body.utm_campaign, body.landing_path], ['linkedin', 'social', 'kampania', '/kontakt.html']);
    assert.equal('inne' in body, false, 'tylko dozwolone pola pierwszego wejścia');
    assert.deepEqual([body.website, body.notice_version, body['cf-turnstile-response']], ['', 'revagy-test-v1', 'token-testowy']);
    assert.ok(Number.isInteger(body.t_ms) && body.t_ms >= 0);
    assert.match(naglowki['idempotency-key'], UUID4);
    assert.equal(naglowki['content-type'], 'application/json');
    assert.equal(await page.evaluate(() => window.__turnstile.action), 'kontakt-revagy');

    assert.ok((await status(page)).startsWith('Dziękujemy, zapytanie dotarło.'));
    assert.deepEqual(await page.$eval('[data-status] a', (a) => [a.href, a.target, a.rel]), ['https://calendar.app.google/E5uMoi8Bxre3qy8Y6', '_blank', 'noopener']);
    assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-status')), true);
    assert.deepEqual(await page.evaluate(() => window.__leady), [LEAD]);
    assert.equal(await page.inputValue('#kontakt-name'), '', 'formularz wyczyszczony');
    assert.equal(await page.textContent('#kontakt-message-count'), '0 / 4000 znaków');
    assert.deepEqual(await page.$eval('[type="submit"]', (b) => [b.disabled, b.getAttribute('aria-busy')]), [false, 'false']);
    await page.context().close();
  });

  await t.test('klucz idempotencji: ten sam przy ponowieniu tej samej treści, nowy po zmianie treści i po idempotency_conflict', async () => {
    const odpowiedzi = [{ status: 500 }, { status: 500 }, { status: 409, json: { error: 'idempotency_conflict' } }, { status: 500 }];
    const { page, wyslane } = await stronaFormularza(browser, { odpowiedzi });
    await wypelnij(page);
    const wyslij = async (n) => {
      await page.click('[type="submit"]');
      for (let i = 0; i < 200 && wyslane.length < n; i++) await page.waitForTimeout(25);
      await page.waitForFunction(() => document.querySelector('form').getAttribute('aria-busy') === 'false');
    };
    await wyslij(1);
    await czekajNaStatus(page, 'Nie udało się wysłać.');
    assert.ok((await page.$eval('[data-status] a', (a) => a.href)) === 'mailto:kontakt@revagy.pl');
    await wyslij(2);
    await page.fill('#kontakt-company', 'Inna firma');
    await wyslij(3);
    await czekajNaStatus(page, 'Wyślij zapytanie ponownie.');
    await wyslij(4);
    const klucze = wyslane.map((w) => w.naglowki['idempotency-key']);
    assert.equal(klucze.length, 4);
    assert.equal(klucze[0], klucze[1], 'ponowienie tej samej treści');
    assert.notEqual(klucze[2], klucze[1], 'zmiana treści');
    assert.notEqual(klucze[3], klucze[2], 'po idempotency_conflict');
    await page.context().close();
  });

  await t.test('odpowiedzi bramki: 400 validation, 400 challenge_failed, 409 notice_outdated, 413, 429', async () => {
    const przypadki = [
      [{ status: 400, json: { error: 'validation', fields: ['email', 'company_size'] } }, 'Sprawdź zaznaczone pola.', ['email', 'company_size']],
      [{ status: 400, json: { error: 'validation', fields: ['nieznane'] } }, 'Nie udało się wysłać. Spróbuj ponownie albo napisz: kontakt@revagy.pl', []],
      [{ status: 400, json: { error: 'challenge_failed' } }, 'Potwierdź, że nie jesteś botem, i wyślij ponownie.', []],
      [{ status: 409, json: { error: 'notice_outdated' } }, 'Odśwież stronę i wyślij ponownie', []],
      [{ status: 413 }, 'Wiadomość jest za długa.', []],
      [{ status: 429 }, 'Za dużo prób. Spróbuj za minutę albo napisz: kontakt@revagy.pl', []],
      [{ status: 409, json: { error: 'idempotency_conflict' } }, 'Wyślij zapytanie ponownie.', []],
      [{ status: 500 }, 'Nie udało się wysłać. Spróbuj ponownie albo napisz: kontakt@revagy.pl', []],
    ];
    for (const [odpowiedz, tekst, pola] of przypadki) {
      const { page, wyslane } = await stronaFormularza(browser, { odpowiedzi: [odpowiedz] });
      await wypelnij(page);
      await page.click('[type="submit"]');
      await czekajNaStatus(page, tekst.slice(0, 20));
      assert.equal(wyslane.length, 1);
      assert.ok((await status(page)).startsWith(tekst), `${odpowiedz.status}: ${await status(page)}`);
      assert.deepEqual(await bledne(page), pola, `${odpowiedz.status} ${JSON.stringify(odpowiedz.json)}`);
      // #606: błąd pola prowadzi do pola, każdy inny do komunikatu (na telefonie leży pod dolną krawędzią ekranu).
      if (pola.length) assert.equal(await page.evaluate(() => document.activeElement.name), pola[0]);
      else assert.equal(await fokusNaStatusie(page), true, `fokus na komunikacie: ${odpowiedz.status}`);
      assert.ok(await page.evaluate(() => window.__resety >= 1), 'ochrona zresetowana po odmowie');
      assert.deepEqual(await page.evaluate(() => window.__leady), []);
      await page.context().close();
    }
  });

  await t.test('brak odpowiedzi z sieci (#606): komunikat z adresem dostaje fokus', async () => {
    const { page } = await stronaFormularza(browser, { przed: (p) => p.addInitScript(() => { window.fetch = () => Promise.reject(new TypeError('brak sieci')); }) });
    await wypelnij(page);
    await page.click('[type="submit"]');
    await czekajNaStatus(page, 'Nie udało się wysłać.');
    assert.equal(await fokusNaStatusie(page), true);
    await page.context().close();
  });

  await t.test('awaria ochrony po wysłaniu (#542): wynik i link zostają, także po odblokowaniu; nowe pisanie przywraca ostrzeżenie', async () => {
    const przypadki = [
      [{ status: 202, json: { ok: true, lead_id: LEAD } }, 'Dziękujemy, zapytanie dotarło.', 'https://calendar.app.google/E5uMoi8Bxre3qy8Y6'],
      [{ status: 429 }, 'Za dużo prób.', 'mailto:kontakt@revagy.pl'],
    ];
    for (const [odpowiedz, poczatek, link] of przypadki) {
      const { page, bledy } = await stronaFormularza(browser, { odpowiedzi: [odpowiedz] });
      await wypelnij(page);
      await page.click('[type="submit"]');
      await czekajNaStatus(page, poczatek);
      await page.waitForFunction(() => document.querySelector('form').getAttribute('aria-busy') === 'false' && window.__token);
      const przed = await status(page);
      for (const zdarzenie of ["window.__opcje['error-callback']()", "window.__opcje.callback('nowy')"]) {
        await page.evaluate(zdarzenie);
        assert.equal(await status(page), przed, `${odpowiedz.status}: ${zdarzenie}`);
        assert.equal(await page.$eval('[data-status] a', (a) => a.href), link);
      }
      await page.fill('#kontakt-name', 'Jan Nowak');
      await page.evaluate("window.__opcje['error-callback']()");
      assert.notEqual(await status(page), przed, 'przy kolejnym zapytaniu ostrzeżenie o ochronie wraca');
      assert.equal(await page.$eval('[data-status] a', (a) => a.href), 'mailto:kontakt@revagy.pl');
      assert.deepEqual(bledy, []);
      await page.context().close();
    }
  });

  await t.test('ochrona przed spamem się nie ładuje: komunikat z adresem e-mail, nic nie idzie do bramki', async () => {
    const { page, wyslane } = await stronaFormularza(browser, {
      turnstile: false,
      obsluz: (route, req) => (req.url().startsWith('https://challenges.cloudflare.com/') ? route.abort() : false),
    });
    await wypelnij(page);
    await page.click('[type="submit"]');
    await czekajNaStatus(page, 'Nie udało się wysłać.');
    assert.equal(await page.textContent('#kontakt-challenge-error'), 'Nie udało się uruchomić ochrony przed spamem.');
    assert.equal(await page.$eval('[data-status] a', (a) => a.getAttribute('href')), 'mailto:kontakt@revagy.pl');
    assert.deepEqual(wyslane, []);
    await page.context().close();
  });

  await t.test('skrypt Turnstile z sieci: ładuje się dopiero przy interakcji z formularzem, potem wysyłka przechodzi', async () => {
    const zrodlo = `window.turnstile = { render(s, o) { setTimeout(() => o.callback('token-z-sieci'), 10); return 'w'; },
      getResponse() { return 'token-z-sieci'; }, reset() {} };`;
    const { page, wyslane, zadania } = await stronaFormularza(browser, {
      turnstile: false,
      obsluz: (route, req) => (req.url().startsWith('https://challenges.cloudflare.com/turnstile/v0/api.js')
        ? route.fulfill({ status: 200, contentType: 'text/javascript', body: zrodlo }) : false),
    });
    await page.waitForTimeout(200);
    assert.deepEqual(zadania, [], 'formularz w pierwszym ekranie: bez ładowania od wejścia (#120)');
    await wypelnij(page);
    assert.deepEqual(zadania, ['https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit']);
    await page.click('[type="submit"]');
    await czekajNaStatus(page, 'Dziękujemy');
    assert.equal(wyslane[0].body['cf-turnstile-response'], 'token-z-sieci');
    await page.context().close();
  });

  await t.test('przeglądarka bez fetch: komunikat z adresem, przycisk zostaje wyłączony', async () => {
    const { page } = await stronaFormularza(browser, { przed: (p) => p.addInitScript(() => { delete window.fetch; }) });
    assert.equal(await status(page), 'Ta przeglądarka nie może wysłać formularza. Napisz: kontakt@revagy.pl');
    assert.equal(await page.$eval('[type="submit"]', (b) => b.disabled), true);
    await page.context().close();
  });

  await t.test('wejscie.js: pierwsze wejście w pamięci sesji (te same pola i czyszczenie co formularz), bez nadpisywania', async () => {
    const dlugi = 'u'.repeat(150);
    const { page, bledy } = await otworz(browser, {
      adres: `/finanse.html?utm_source=google&utm_term=${dlugi}&utm_content=a%0D%0Ab&gclid=123`,
      referer: 'https://www.google.com/', skrypty: ['wejscie.js'],
    });
    const zapis = JSON.parse(await page.evaluate(() => sessionStorage.getItem('fg_first_touch')));
    assert.deepEqual(zapis, { utm_source: 'google', utm_term: 'u'.repeat(100), utm_content: 'ab', referrer: 'https://www.google.com/', landing_path: '/finanse.html' });
    // Drugie wejście w tej samej karcie nie nadpisuje pierwszego.
    await page.goto('https://revagy.pl/finanse.html?utm_source=inne');
    assert.deepEqual(JSON.parse(await page.evaluate(() => sessionStorage.getItem('fg_first_touch'))), zapis);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('wejscie.js → kontakt.js: formularz wysyła UTM z pierwszej podstrony, nie z bieżącego adresu', async () => {
    const wyslane = [];
    const wynik = await otworz(browser, {
      adres: '/finanse.html?utm_source=newsletter&utm_campaign=grudzien', skrypty: ['wejscie.js'],
      obsluz: async (route, req) => {
        if (new URL(req.url()).pathname === '/kontakt.html') {
          return route.fulfill({ status: 200, contentType: 'text/html', body: `<!doctype html><body>${FORMULARZ}<script src="/assets/js/kontakt.js"></script></body>` });
        }
        if (new URL(req.url()).pathname === '/api/kontakt') {
          wyslane.push(JSON.parse(req.postData()));
          return route.fulfill({ status: 202, contentType: 'application/json', body: JSON.stringify({ ok: true, lead_id: LEAD }) });
        }
        return false;
      },
      przed: (page) => page.addInitScript(atrapaTurnstile),
    });
    const { page } = wynik;
    await page.goto('https://revagy.pl/kontakt.html?utm_source=inne');
    await wypelnij(page);
    await page.click('[type="submit"]');
    await czekajNaStatus(page, 'Dziękujemy');
    assert.deepEqual([wyslane[0].utm_source, wyslane[0].utm_campaign, wyslane[0].landing_path], ['newsletter', 'grudzien', '/finanse.html']);
    await page.context().close();
  });

  await t.test('wejscie.js przy zablokowanej pamięci sesji: bez wyjątku na stronie', async () => {
    const { bledy, page } = await otworz(browser, {
      skrypty: ['wejscie.js'],
      przed: (p) => p.addInitScript(() => {
        Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('zablokowane', 'SecurityError'); } });
      }),
    });
    await page.waitForTimeout(100);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });
});
