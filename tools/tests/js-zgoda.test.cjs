'use strict';
/* Testy jednostkowe public/assets/js/analytics.js i clarity.js (#101): baner zgody i start pomiaru (D-039, D-040, D-056).
   Bez zgody: zero żądań do Matomo, Clarity i Meta. Po zgodzie: kolejka Matomo, tag Clarity z consentv2, zdarzenia
   (kliknięcia, przewinięcie, przyjęty formularz, wpis bloga). Odmowa i wycofanie: kasowanie ciasteczek, przeładowanie.
   Poza revagy.pl / www.revagy.pl nic nie startuje. Telefon: baner pierwszej wizyty dopiero po przewinięciu o 200 px.
   Tekstów banera marketingowego i pól Conversions API nie sprawdzamy (zmienia je PR 263, D-075).
   Prawdziwe Chromium, strona testowa pod https://revagy.pl bez sieci (js-pomoc.cjs). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO } = require('./pomoc.cjs');
const { poOdslonie } = require('../lib/smoke.cjs');
const { OPCJE_TESTU, przegladarka, otworz } = require('./js-pomoc.cjs');

const KLUCZ = 'revagy-zgoda-analityka';
const KLUCZ_MARKETING = 'revagy-zgoda-marketing';
const LEAD = `ld_${'0123456789abcdef'.repeat(2)}`;
const PIKSEL = '1234567890123456';

const BODY = `
<main>
  <section class="hero-outer"><h1>Strona</h1></section>
  <section id="oferta" style="height:1500px"><a id="link-oferta" href="#oferta" data-track="Zobacz ofertę">Oferta</a></section>
  <section id="kontakt" style="height:1500px"><p>kontakt</p></section>
</main>
<footer><button type="button" data-consent-open>Ustawienia prywatności</button></footer>`;

const jestMatomo = (u) => u.startsWith('https://stats.revagy.pl/');
const jestClarity = (u) => /clarity\.ms/.test(u);
const jestMeta = (u) => /facebook\.(net|com)/.test(new URL(u).hostname) || u.includes('/api/capi/');

/** Zapis decyzji przed startem strony; tylko gdy jej jeszcze nie ma (przeładowanie nie nadpisuje wycofania). */
const zDecyzja = (wartosci) => (page) => page.addInitScript((w) => {
  Object.entries(w).forEach(([k, v]) => { if (localStorage.getItem(k) === null) localStorage.setItem(k, v); });
}, wartosci);

const paq = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window._paq)));
const zdarzeniaTeraz = async (page) => (await paq(page)).filter((c) => c[0] === 'trackEvent');
/** Zdarzenia po odczekaniu na odsłonę (T-20261228-040). */
const zdarzenia = async (page) => { await poOdslonie(page); return zdarzeniaTeraz(page); };
const baner = (page) => page.$('section.consent');
/** Czeka (do 5 s), aż warunek po stronie testu będzie prawdziwy. */
async function czekaj(warunek) {
  for (let i = 0; i < 100 && !warunek(); i++) await new Promise((r) => setTimeout(r, 50));
}

test('analytics.js i clarity.js: zgoda, start pomiaru, odmowa, wycofanie', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  t.after(() => browser.close());
  const strona = (opcje = {}) => otworz(browser, {
    body: BODY, skrypty: ['analytics.js', 'clarity.js'], ...opcje,
    obsluz: (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }),
  });

  await t.test('pierwsza wizyta: baner bez zabierania fokusu, zero żądań i ciasteczek przed decyzją', async () => {
    const { page, zadania, bledy } = await strona();
    await page.waitForSelector('section.consent[role="dialog"]');
    assert.equal(await page.$eval('section.consent', (b) => b.getAttribute('aria-labelledby')), 'consent-title');
    assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
    assert.equal(await page.$$eval('section.consent [data-consent]', (b) => b.map((x) => x.dataset.consent).join()), 'nie,tak');
    assert.deepEqual(await paq(page), []);
    assert.equal(await page.evaluate(() => typeof window.clarity), 'undefined');
    assert.deepEqual(zadania, []);
    assert.deepEqual(await page.context().cookies(), []);
    assert.deepEqual(bledy, []);
    await page.context().close();
  });

  await t.test('„Zgadzam się”: zapis decyzji, Matomo z konfiguracją, Clarity z consentv2 (tylko statystyki)', async () => {
    const { page, zadania } = await strona();
    await page.click('section.consent [data-consent="tak"]');
    assert.equal(await baner(page), null);
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ), 'tak');
    const kolejka = await paq(page);
    for (const wywolanie of [['setTrackerUrl', 'https://stats.revagy.pl/matomo.php'], ['setSiteId', '1'], ['setCookieDomain', '*.revagy.pl'],
      ['setSecureCookie', true], ['trackPageView']]) {
      assert.ok(kolejka.some((c) => JSON.stringify(c) === JSON.stringify(wywolanie)), JSON.stringify(wywolanie));
    }
    await page.waitForFunction(() => document.querySelector('script[src*="clarity.ms"]') && document.querySelector('script[src$="matomo.js"]'));
    const clarity = await page.evaluate(() => Array.from(window.clarity.q, (a) => Array.from(a)));
    assert.deepEqual(clarity[0], ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }]);
    await czekaj(() => zadania.some(jestMatomo) && zadania.some(jestClarity));
    assert.ok(zadania.some(jestMatomo), 'matomo.js');
    assert.ok(zadania.some((u) => u === 'https://www.clarity.ms/tag/zhlvuu1fed'), 'tag Clarity');
    await page.context().close();
  });

  await t.test('zgoda zapisana: bez banera; kliknięcie, przewinięcie i przyjęty formularz trafiają do Matomo', async () => {
    const { page } = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await page.waitForTimeout(100);
    assert.equal(await baner(page), null);
    await page.click('#link-oferta');
    assert.deepEqual((await zdarzenia(page)).find((c) => c[1] === 'Klik'), ['trackEvent', 'Klik', 'oferta', 'Zobacz ofertę']);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForFunction(() => window._paq.filter((c) => c[1] === 'Przewinięcie').length === 4);
    assert.deepEqual((await zdarzenia(page)).filter((c) => c[1] === 'Przewinięcie').map((c) => c[3]), ['25%', '50%', '75%', '100%']);

    await page.evaluate((id) => {
      document.dispatchEvent(new CustomEvent('lead:accepted', { detail: { lead_id: id } }));
      document.dispatchEvent(new CustomEvent('lead:accepted', { detail: { lead_id: 'ld_zly' } }));
      document.dispatchEvent(new CustomEvent('lead:accepted', { detail: null }));
    }, LEAD);
    assert.deepEqual((await zdarzenia(page)).filter((c) => c[1] === 'Formularz'), [['trackEvent', 'Formularz', 'Przyjęty', `revagy / ${LEAD}`]]);
    await page.context().close();
  });

  await t.test('jedno wejście = jedna wizyta (T-20261228-040): zdarzenia dopiero po odsłonie, w kolejności; wyjście wysyła je od razu', async () => {
    const { page, bledy } = await strona();
    await page.click('section.consent [data-consent="tak"]');
    await page.waitForFunction(() => performance.getEntriesByType('resource').some((e) => e.name.endsWith('/matomo.js')));
    await page.click('#link-oferta');
    await page.waitForTimeout(1500); // celowo: dłużej niż 800 ms, które matomo.js czeka samo
    assert.ok((await paq(page)).some((c) => c[0] === 'trackPageView'), 'odsłona od razu');
    assert.deepEqual(await zdarzeniaTeraz(page), [], 'zdarzenia czekają na odsłonę');
    const z = await zdarzenia(page);
    assert.ok(z.some((c) => c[1] === 'Klik' && c[2] === 'oferta'), 'wstrzymane zdarzenia wysłane po odczekaniu');
    await page.click('#link-oferta');
    assert.equal((await zdarzeniaTeraz(page)).filter((c) => c[1] === 'Klik' && c[2] === 'oferta').length, 2, 'potem na bieżąco');
    await page.context().close();

    // Szybkie wyjście: nic nie przepada, także czas sekcji liczony przy wyjściu.
    const szybko = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await szybko.page.click('#link-oferta');
    await szybko.page.waitForTimeout(1200); // celowo: czas w kadrze liczony od 1 s
    assert.deepEqual(await zdarzeniaTeraz(szybko.page), []);
    await szybko.page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    const przyWyjsciu = await zdarzeniaTeraz(szybko.page);
    assert.ok(przyWyjsciu.some((c) => c[1] === 'Klik') && przyWyjsciu.some((c) => c[2] === 'Czas w kadrze (s)'), JSON.stringify(przyWyjsciu));
    assert.deepEqual([...bledy, ...szybko.bledy], []);
    await szybko.page.context().close();

    // Wycofanie zgody w trakcie czekania: wstrzymane zdarzenia nie wychodzą.
    const cofnieta = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await cofnieta.page.click('#link-oferta');
    await cofnieta.page.evaluate(() => window.addEventListener('pagehide', () => sessionStorage.setItem('paq-przed', JSON.stringify(window._paq))));
    await cofnieta.page.click('[data-consent-open]');
    const przeladowanie = cofnieta.page.waitForEvent('load');
    await cofnieta.page.click('section.consent [data-consent="nie"]');
    await przeladowanie;
    const przed = JSON.parse(await cofnieta.page.evaluate(() => sessionStorage.getItem('paq-przed')));
    assert.equal(przed.some((c) => c[1] === 'Klik'), false, JSON.stringify(przed));
    await cofnieta.page.context().close();
  });

  await t.test('strona 404 (#343): sama ścieżka po zgodzie, „inny” dla danych w adresie; bez zgody i na zwykłej stronie nic', async () => {
    const body = '<main class="lost-outer"><h1>Nie ma</h1></main>';
    const bledne = async (adres, zgoda, b = body) => {
      const { page, bledy } = await strona({ body: b, adres, przed: zDecyzja({ [KLUCZ]: zgoda }) });
      await page.waitForTimeout(100);
      const z = (await zdarzenia(page)).filter((c) => c[1] === '404');
      assert.deepEqual(bledy, []);
      await page.context().close();
      return z;
    };
    assert.deepEqual(await bledne('/Dla-frm.html?utm_source=x&mail=a@b.pl', 'tak'), [['trackEvent', '404', 'Adres', '/dla-frm.html']]);
    await Promise.all(['/kontakt/jan@example.com', '/tel/600-700-800', `/${'a'.repeat(130)}`].map(async (adres) => {
      assert.deepEqual(await bledne(adres, 'tak'), [['trackEvent', '404', 'Adres', 'inny']], adres);
    }));
    assert.deepEqual(await bledne('/dla-frm.html', 'nie'), []);
    assert.deepEqual(await bledne('/dla-firm.html', 'tak', BODY), []);
  });

  await t.test('telefon, e-mail i „Wybierz termin” (#332): zdarzenie „Kontakt” raz na kliknięcie, bez adresu; bez zgody nic', async () => {
    const odnosniki = `<div id="proba"><a id="tel" href="tel:+48000000000">Zadzwoń</a><a id="mail" href="mailto:test@example.com"><b>test@example.com</b></a>
      <a id="termin" href="https://calendar.app.google/test" target="_blank" rel="noopener">Wybierz termin</a><a id="inny" href="https://example.com/">Inny</a></div>`;
    const body = BODY.replace('<p>kontakt</p>', odnosniki);
    const klikaj = (page) => page.evaluate(() => {
      // Bez otwierania aplikacji i kart: sprawdzamy samo zdarzenie.
      document.addEventListener('click', (e) => e.preventDefault());
      ['#tel', '#mail b', '#termin', '#inny'].forEach((s) => document.querySelector(s).click());
    });
    const { page, bledy } = await strona({ body, przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await page.waitForTimeout(100);
    await klikaj(page);
    const z = await zdarzenia(page);
    const kontakt = z.filter((c) => c[1] === 'Kontakt');
    assert.deepEqual(kontakt, [['trackEvent', 'Kontakt', 'Telefon', 'kontakt'], ['trackEvent', 'Kontakt', 'E-mail', 'kontakt'],
      ['trackEvent', 'Kontakt', 'Termin', 'kontakt']]);
    assert.equal(z.filter((c) => c[1] === 'Klik').length, 4, 'ogólne „Klik” bez zmian');
    assert.deepEqual(bledy, []);
    await page.context().close();

    const bez = await strona({ body, przed: zDecyzja({ [KLUCZ]: 'nie' }) });
    await bez.page.waitForTimeout(100);
    await klikaj(bez.page);
    assert.deepEqual(await paq(bez.page), []);
    await bez.page.context().close();
  });

  await t.test('adres rezerwacji w analytics.js ma ten sam host co src/config/kontakt.ts (#332)', () => {
    const czytaj = (p) => fs.readFileSync(path.join(REPO, p), 'utf8');
    const adres = /REZERWACJA_TERMINU = '([^']+)'/.exec(czytaj('src/config/kontakt.ts'))[1];
    assert.equal(/HOST_REZERWACJI = '([^']+)'/.exec(czytaj('public/assets/js/analytics.js'))[1], new URL(adres).hostname);
  });

  await t.test('zgoda na kolejnej stronie (#471): do Matomo trafia źródło pierwszego wejścia, raz, tylko po zgodzie', async () => {
    const zapis = (dane) => (page) => page.addInitScript((d) => sessionStorage.setItem('fg_first_touch', d), JSON.stringify(dane));
    const zrodlo = async (page) => (await paq(page)).filter((c) => ['setCustomUrl', 'setReferrerUrl', 'trackPageView'].includes(c[0]));
    const wewnatrz = { adres: '/kontakt.html?a=1', referer: 'https://revagy.pl/finanse.html' };
    const zgoda = (page) => page.click('section.consent [data-consent="tak"]');
    const kampania = { utm_source: 'linkedin', utm_campaign: 'jesień & zima', referrer: 'https://www.linkedin.com/', landing_path: '/finanse.html' };

    const a = await strona({ ...wewnatrz, przed: zapis(kampania) });
    await a.page.waitForSelector('section.consent');
    assert.deepEqual(await paq(a.page), [], 'przed zgodą nic');
    assert.deepEqual(a.zadania, []);
    await zgoda(a.page);
    const [adres, odsylacz, odslona] = await zrodlo(a.page);
    const u = new URL(adres[1]);
    assert.equal(adres[0], 'setCustomUrl');
    assert.equal(u.origin + u.pathname, 'https://revagy.pl/kontakt.html');
    assert.deepEqual(Object.fromEntries(u.searchParams), { a: '1', utm_source: 'linkedin', utm_campaign: 'jesień & zima' });
    assert.deepEqual([odsylacz, odslona], [['setReferrerUrl', 'https://www.linkedin.com/'], ['trackPageView']]);
    // Kolejna strona tej samej sesji: zgoda już zapisana, zwykła odsłona.
    await a.page.goto('https://revagy.pl/kontakt.html?b=2', { referer: 'https://revagy.pl/kontakt.html' });
    assert.deepEqual(await zrodlo(a.page), [['trackPageView']]);
    await a.page.context().close();

    const przypadki = [
      ['wyszukiwarka bez kampanii', { ...wewnatrz, przed: zapis({ referrer: 'https://www.google.com/', landing_path: '/' }) }, [['setReferrerUrl', 'https://www.google.com/'], ['trackPageView']]],
      ['wejście bezpośrednie', { ...wewnatrz, przed: zapis({ referrer: '', landing_path: '/' }) }, [['trackPageView']]],
      ['zgoda na pierwszej stronie', { adres: '/strona.html?utm_source=linkedin', referer: 'https://www.linkedin.com/', przed: zapis(kampania) }, [['trackPageView']]],
      ['uszkodzony zapis', { ...wewnatrz, przed: (page) => page.addInitScript(() => sessionStorage.setItem('fg_first_touch', '{')) }, [['trackPageView']]],
      ['zły odsyłacz', { ...wewnatrz, przed: zapis({ referrer: 'javascript:alert(1)' }) }, [['trackPageView']]],
    ];
    for (const [nazwa, opcje, oczekiwane] of przypadki) {
      const { page, bledy } = await strona(opcje);
      await zgoda(page);
      assert.deepEqual(await zrodlo(page), oczekiwane, nazwa);
      assert.deepEqual(bledy, [], nazwa);
      await page.context().close();
    }
  });

  await t.test('poza produkcją (podglad.revagy.pl) zgoda niczego nie uruchamia', async () => {
    const { page, zadania } = await strona({ host: 'podglad.revagy.pl', przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await page.click('#link-oferta');
    await page.evaluate((id) => document.dispatchEvent(new CustomEvent('lead:accepted', { detail: { lead_id: id } })), LEAD);
    await page.waitForTimeout(200);
    assert.deepEqual(await paq(page), []);
    assert.equal(await page.evaluate(() => typeof window.clarity), 'undefined');
    assert.deepEqual(zadania, []);
    await page.context().close();
  });

  await t.test('„Odrzucam”: zapis „nie”, ciasteczka Clarity skasowane (także domeny .revagy.pl), po przeładowaniu bez banera', async () => {
    const { page, zadania } = await strona();
    await page.evaluate(() => {
      document.cookie = '_clck=abc; path=/; domain=.revagy.pl';
      document.cookie = '_clsk=def; path=/';
    });
    await page.click('section.consent [data-consent="nie"]');
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ), 'nie');
    assert.equal(await page.evaluate(() => document.cookie), '');
    await page.reload();
    await page.waitForTimeout(200);
    assert.equal(await baner(page), null);
    assert.deepEqual(zadania, []);
    await page.context().close();
  });

  await t.test('wycofanie zgody z „Ustawień prywatności”: deleteCookies, przeładowanie, potem zero żądań', async () => {
    const { page, zadania } = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await page.click('[data-consent-open]');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('consent')), true, 'fokus w banerze');
    // Kolejka Matomo z chwili przed przeładowaniem (pagehide) zostaje w pamięci sesji karty.
    await page.evaluate(() => window.addEventListener('pagehide', () => sessionStorage.setItem('paq-przed', JSON.stringify(window._paq))));
    const przeladowanie = page.waitForEvent('load');
    await page.click('section.consent [data-consent="nie"]');
    await przeladowanie;
    const kolejkaPrzed = JSON.parse(await page.evaluate(() => sessionStorage.getItem('paq-przed')));
    assert.deepEqual(kolejkaPrzed[kolejkaPrzed.length - 1], ['deleteCookies']);
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ), 'nie');
    const przed = zadania.length;
    await page.waitForTimeout(200);
    assert.deepEqual(await paq(page), []);
    assert.deepEqual(zadania.slice(przed), []);
    await page.context().close();
  });

  await t.test('Escape zamyka baner otwarty z „Ustawień prywatności” bez zmiany decyzji i oddaje fokus', async () => {
    const { page } = await strona({ przed: zDecyzja({ [KLUCZ]: 'nie' }) });
    await page.click('[data-consent-open]');
    await page.keyboard.press('Escape');
    assert.equal(await baner(page), null);
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ), 'nie');
    assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-consent-open')), true);
    await page.context().close();
  });

  await t.test('telefon: baner pierwszej wizyty dopiero po przewinięciu o 200 px', async () => {
    const { page } = await strona({ kontekst: { viewport: { width: 390, height: 844 } } });
    await page.waitForTimeout(300);
    assert.equal(await baner(page), null);
    await page.evaluate(() => window.scrollTo(0, 250));
    await page.waitForSelector('section.consent');
    await page.context().close();
  });

  await t.test('wpis bloga: wyświetlenie po zgodzie, zapamiętany wpis; bez zgody pamięć wpisu czyszczona', async () => {
    const body = BODY.replace('<main>', '<main><article data-wiedza-id="ksef-faktury-kosztowe"><h1>Wpis</h1></article>');
    const zgoda = await strona({ body, przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    assert.deepEqual((await zdarzenia(zgoda.page)).filter((c) => c[1] === 'wiedza')[0], ['trackEvent', 'wiedza', 'wyswietlenie', 'ksef-faktury-kosztowe']);
    assert.equal(await zgoda.page.evaluate(() => sessionStorage.getItem('revagy-wiedza-ostatni-wpis')), 'ksef-faktury-kosztowe');
    await zgoda.page.evaluate((id) => document.dispatchEvent(new CustomEvent('lead:accepted', { detail: { lead_id: id } })), LEAD);
    assert.ok((await zdarzenia(zgoda.page)).some((c) => c[1] === 'wiedza' && c[2] === 'formularz-po-wpisie'));
    await zgoda.page.context().close();

    const bez = await strona({
      body,
      przed: async (page) => {
        await zDecyzja({ [KLUCZ]: 'nie' })(page);
        await page.addInitScript(() => sessionStorage.setItem('revagy-wiedza-ostatni-wpis', 'stary-wpis'));
      },
    });
    assert.equal(await bez.page.evaluate(() => sessionStorage.getItem('revagy-wiedza-ostatni-wpis')), null);
    assert.deepEqual(await paq(bez.page), []);
    await bez.page.context().close();
  });

  await t.test('piksel Meta: jeden panel z dwoma polami (#261); same statystyki bez Meta, zero żądań do Meta', async () => {
    const { page, zadania } = await strona({ atrybuty: { 'analytics.js': `data-meta-piksel="${PIKSEL}"` } });
    assert.equal(await page.locator('section.consent [data-zgoda-pole]').count(), 2);
    await page.check('section.consent [data-zgoda-pole="analityka"]');
    await page.click('section.consent [data-consent-zapisz]');
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ), 'tak');
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ_MARKETING), 'nie');
    assert.equal(await baner(page), null); // jedna decyzja: drugi baner się nie pojawia
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => typeof window.fbq), 'undefined');
    assert.deepEqual(zadania.filter(jestMeta), []);
    await page.context().close();
  });

  await t.test('panel: „Szczegóły” rozwija opis (aria-expanded), „Odrzucam” zapisuje obie decyzje z wersją i datą (#94)', async () => {
    const { page } = await strona({ atrybuty: { 'analytics.js': `data-meta-piksel="${PIKSEL}"` } });
    const przycisk = page.locator('section.consent [aria-controls="consent-opis-analityka"]');
    assert.equal(await page.locator('#consent-opis-analityka').isVisible(), false);
    await przycisk.click();
    assert.equal(await przycisk.getAttribute('aria-expanded'), 'true');
    assert.match(await page.locator('#consent-opis-analityka').innerText(), /Microsoft Clarity/);
    await page.click('section.consent [data-consent="nie"]');
    const zapis = await page.evaluate(() => [localStorage.getItem('revagy-zgoda-analityka'), localStorage.getItem('revagy-zgoda-marketing'), JSON.parse(localStorage.getItem('revagy-zgoda-meta'))]);
    assert.deepEqual(zapis.slice(0, 2), ['nie', 'nie']);
    assert.equal(zapis[2].wersja, '2026-12');
    assert.match(zapis[2].data, /^\d{4}-\d{2}-\d{2}$/);
    await page.context().close();
  });

  await t.test('wygasła zgoda (#94): po 12 miesiącach nic nie startuje, panel wraca z poprzednim wyborem', async () => {
    const { page, zadania } = await strona({
      przed: zDecyzja({ [KLUCZ]: 'tak', [KLUCZ_MARKETING]: 'tak', 'revagy-zgoda-meta': JSON.stringify({ wersja: '2026-12', data: '2020-01-01' }) }),
      atrybuty: { 'analytics.js': `data-meta-piksel="${PIKSEL}"` },
    });
    await page.waitForSelector('section.consent');
    assert.equal(await page.isChecked('section.consent [data-zgoda-pole="analityka"]'), true);
    await page.waitForTimeout(200);
    assert.deepEqual(zadania.filter((u) => jestMatomo(u) || jestClarity(u) || jestMeta(u)), []);
    assert.equal(await page.evaluate(() => window.revagyZgoda.analityka()), false);
    await page.context().close();
  });

  await t.test('bez ID piksela nie ma banera marketingowego', async () => {
    const { page } = await strona();
    await page.click('section.consent [data-consent="tak"]');
    await page.waitForTimeout(200);
    assert.equal(await baner(page), null);
    await page.context().close();
  });
});
