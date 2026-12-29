'use strict';
/* Testy jednostkowe public/assets/js/analytics.js i clarity.js (#101): baner zgody i start pomiaru (D-039, D-040, D-056).
   Bez zgody: zero żądań do Matomo, Clarity i Meta. Po zgodzie: kolejka Matomo, tag Clarity z consentv2, zdarzenia
   (kliknięcia, przewinięcie, przyjęty formularz, wpis bloga). Odmowa i wycofanie: kasowanie ciasteczek, przeładowanie.
   Poza revagy.pl / www.revagy.pl nic nie startuje. Telefon: panel pierwszej wizyty od razu nad paskiem REVAGY (D-114).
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
<header id="pasek">REVAGY</header>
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
const pola = (page) => page.$$eval('section.consent [data-zgoda-pole]', (p) => p.map((x) => x.checked));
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
    body: BODY, naPoczatku: ['panel-zgody.js'], skrypty: ['analytics.js', 'clarity.js'], ...opcje,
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

  const TELEFON = { viewport: { width: 390, height: 844 } };
  const META = { atrybuty: { 'panel-zgody.js': `data-meta-piksel="${PIKSEL}"`, 'analytics.js': `data-meta-piksel="${PIKSEL}"` } };
  const nadPaskiem = (page) => page.$eval('section.consent', (b) => ({ klasa: b.classList.contains('consent-gora'), dalej: b.nextElementSibling && b.nextElementSibling.id }));

  await t.test('telefon: panel pierwszej wizyty od razu nad paskiem, bez zabierania fokusu i bez żądań (D-114)', async () => {
    const { page, zadania, bledy } = await strona({ kontekst: TELEFON, ...META });
    assert.deepEqual(await nadPaskiem(page), { klasa: true, dalej: 'pasek' });
    assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
    assert.equal(await page.evaluate(() => document.documentElement.style.scrollPaddingBottom), '');
    assert.deepEqual([await pola(page), zadania, bledy], [[], [], []]);
    await page.click('section.consent [data-consent="tak"]');
    assert.equal(await baner(page), null);
    assert.deepEqual(await page.evaluate((k) => k.map((x) => localStorage.getItem(x)), [KLUCZ, KLUCZ_MARKETING]), ['tak', 'tak']);
    await page.context().close();
  });

  await t.test('telefon: podjęta decyzja albo brak analytics.js — panel nie zostaje na górze', async () => {
    const decyzja = await strona({ kontekst: TELEFON, przed: zDecyzja({ [KLUCZ]: 'nie' }) });
    assert.equal(await baner(decyzja.page), null);
    await decyzja.page.context().close();
    const bez = await strona({ kontekst: TELEFON, skrypty: [] });
    assert.equal(await baner(bez.page), null);
    await bez.page.context().close();
  });

  await t.test('telefon: przycisk naciśnięty przed wczytaniem analytics.js działa po jego starcie', async () => {
    const { page } = await strona({ kontekst: TELEFON, ...META, poPanelu: '<script>document.querySelector(\'[data-consent="nie"]\').click()</script>' });
    assert.equal(await baner(page), null);
    assert.equal(await page.evaluate((k) => localStorage.getItem(k), KLUCZ), 'nie');
    await page.context().close();
  });

  await t.test('„Ustawienia” i „Wróć”: puste pola, fokus idzie za widokiem; link ze stopki otwiera pola na dole okna', async () => {
    const { page } = await strona({ kontekst: TELEFON, ...META });
    await page.click('[data-consent-widok="ustawienia"]');
    assert.deepEqual(await pola(page), [false, false]);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.zgodaPole), 'analityka');
    await page.click('[data-consent-widok="glowny"]');
    assert.deepEqual(await pola(page), []);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.consentWidok), 'ustawienia');
    await page.click('[data-consent-open]');
    assert.equal(await page.locator('section.consent').count(), 1);
    assert.equal((await nadPaskiem(page)).klasa, false);
    assert.deepEqual(await pola(page), [false, false]);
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
    const { page, zadania } = await strona({ atrybuty: { 'panel-zgody.js': `data-meta-piksel="${PIKSEL}"`, 'analytics.js': `data-meta-piksel="${PIKSEL}"` } });
    await page.click('[data-consent-widok="ustawienia"]');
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
    const { page } = await strona({ atrybuty: { 'panel-zgody.js': `data-meta-piksel="${PIKSEL}"`, 'analytics.js': `data-meta-piksel="${PIKSEL}"` } });
    await page.click('[data-consent-widok="ustawienia"]');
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

  await t.test('wygasła zgoda (#94): po 12 miesiącach nic nie startuje, panel wraca z niezaznaczonymi polami (#541)', async () => {
    const { page, zadania } = await strona({
      przed: zDecyzja({ [KLUCZ]: 'tak', [KLUCZ_MARKETING]: 'tak', 'revagy-zgoda-meta': JSON.stringify({ wersja: '2026-12', data: '2020-01-01' }) }),
      atrybuty: { 'panel-zgody.js': `data-meta-piksel="${PIKSEL}"`, 'analytics.js': `data-meta-piksel="${PIKSEL}"` },
    });
    await page.click('[data-consent-widok="ustawienia"]');
    assert.deepEqual(await pola(page), [false, false]);
    await page.waitForTimeout(200);
    assert.deepEqual(zadania.filter((u) => jestMatomo(u) || jestClarity(u) || jestMeta(u)), []);
    assert.equal(await page.evaluate(() => window.revagyZgoda.analityka()), false);
    // „Zapisz mój wybór” bez dotykania pól nie może oznaczać zgody.
    await page.click('section.consent [data-consent-zapisz]');
    assert.deepEqual(await page.evaluate((k) => k.map((x) => localStorage.getItem(x)), [KLUCZ, KLUCZ_MARKETING]), ['nie', 'nie']);
    await page.context().close();
  });

  await t.test('ważna zgoda (#541): „Ustawienia prywatności” pokazują obecny wybór', async () => {
    const { page } = await strona({
      przed: zDecyzja({ [KLUCZ]: 'tak', [KLUCZ_MARKETING]: 'nie' }),
      atrybuty: { 'panel-zgody.js': `data-meta-piksel="${PIKSEL}"`, 'analytics.js': `data-meta-piksel="${PIKSEL}"` },
    });
    await page.click('[data-consent-open]');
    assert.deepEqual(await pola(page), [true, false]);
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

/* Zachowanie prawdziwego matomo.js 5.14 potrzebne w testach wycofania: odsłona i zdarzenie zakładają ciasteczka i wysyłają
   żądanie, linki wychodzące i błędy JS Matomo mierzy samo (poza analytics.js), requireConsent i disableCookies to zatrzymują. */
const MATOMO = `(() => {
  const kolejka = window._paq; let ciasteczka = true; let zgoda = true;
  const wyslij = (co) => { if (!zgoda) return;
    if (ciasteczka) ['_pk_id.1.abcd', '_pk_ses.1.abcd'].forEach((n) => { document.cookie = n + '=1; path=/; domain=.revagy.pl; max-age=9999'; });
    navigator.sendBeacon('https://stats.revagy.pl/matomo.php?co=' + encodeURIComponent(co)); };
  const metody = { disableCookies: () => { ciasteczka = false; }, requireConsent: () => { zgoda = false; }, trackPageView: () => wyslij('odsłona'),
    trackEvent: (...a) => wyslij(a.join('/')), deleteCookies: () => ['_pk_id.1.abcd', '_pk_ses.1.abcd'].forEach((n) => { document.cookie = n + '=; path=/; domain=.revagy.pl; max-age=0'; }) };
  window._paq = { push: (c) => { if (metody[c[0]]) metody[c[0]](...c.slice(1)); } };
  kolejka.forEach(window._paq.push);
  document.addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.host !== location.host) wyslij('link'); });
  window.addEventListener('error', () => wyslij('błąd JS'));
  window.__matomo = true;
})();`;

test('analytics.js: po cofnięciu zgody nic nie wychodzi i nie zostają ciasteczka', OPCJE_TESTU, async (t) => {
  const browser = await przegladarka(t);
  if (!browser) return;
  t.after(() => browser.close());
  const body = BODY.replace('<p>kontakt</p>', '<a id="obcy" href="https://example.com/">Obcy</a>');
  const strona = (opcje = {}) => otworz(browser, {
    body, naPoczatku: ['panel-zgody.js'], skrypty: ['analytics.js', 'clarity.js'],
    obsluz: (route, req) => route.fulfill({ status: 200, contentType: 'text/javascript', body: req.url().endsWith('/matomo.js') ? MATOMO : '' }),
    ...opcje,
  });
  const trafienia = (zadania) => zadania.filter((u) => u.includes('matomo.php')).map((u) => new URL(u).searchParams.get('co'));
  const ciasteczkaPk = async (kontekst) => (await kontekst.cookies()).map((c) => c.name).filter((n) => n.startsWith('_pk_'));
  const zMatomo = (page) => page.waitForFunction(() => window.__matomo);
  const nieprzechodz = (page) => page.evaluate(() => document.addEventListener('click', (e) => e.preventDefault()));
  const odrzuc = async (page) => {
    await page.click('[data-consent-open]');
    await page.click('section.consent [data-consent="nie"]');
  };

  await t.test('„Odrzucam” (#509): bez zdarzeń, linków i błędów JS po decyzji, ciasteczka znikają i nie wracają', async () => {
    for (const poCzasie of [false, true]) { // przed upływem 3 s na odsłonę i po nim
      const { page, kontekst, zadania } = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak' }) });
      await zMatomo(page);
      if (poCzasie) await poOdslonie(page);
      await nieprzechodz(page);
      assert.equal((await ciasteczkaPk(kontekst)).length, 2, 'przed decyzją są');
      await page.click('[data-consent-open]');
      await page.waitForTimeout(500); // celowo: kliknięcie przewija do stopki, a „Przewinięcie” wychodzi jeszcze przed decyzją
      const przed = trafienia(zadania).length;
      const load = page.waitForEvent('load');
      await page.evaluate(() => {
        document.querySelector('[data-consent="nie"]').click();
        document.querySelector('#link-oferta').click();
        document.querySelector('#obcy').click();
        setTimeout(() => { throw new Error('próba'); }, 5);
      });
      await load;
      await page.waitForTimeout(300);
      assert.deepEqual(trafienia(zadania).slice(przed), [], `po decyzji, po 3 s: ${poCzasie}`);
      assert.deepEqual(await ciasteczkaPk(kontekst), []);
      await kontekst.close();
    }
  });

  await t.test('„Odrzucam” przed wczytaniem matomo.js (#509): odsłona z kolejki nie wychodzi', async () => {
    const { page, kontekst, zadania } = await strona({
      przed: async (p) => {
        await zDecyzja({ [KLUCZ]: 'tak' })(p);
        await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
          if (sessionStorage.getItem('kolejka')) return;
          document.querySelector('[data-consent-open]').click();
          document.querySelector('[data-consent="nie"]').click();
          sessionStorage.setItem('kolejka', JSON.stringify(window._paq.map((c) => c[0])));
        }));
      },
      obsluz: async (route, req) => {
        const matomo = req.url().endsWith('/matomo.js');
        if (matomo) await new Promise((r) => setTimeout(r, 60)); // po decyzji, ale przed przeładowaniem (150 ms)
        return route.fulfill({ status: 200, contentType: 'text/javascript', body: matomo ? MATOMO : '' }).catch(() => {});
      },
    });
    await page.waitForTimeout(500);
    const kolejka = JSON.parse(await page.evaluate(() => sessionStorage.getItem('kolejka')));
    assert.deepEqual(kolejka, ['disableCookies', 'requireConsent', 'deleteCookies']);
    assert.deepEqual(trafienia(zadania), []);
    assert.deepEqual(await ciasteczkaPk(kontekst), []);
    await kontekst.close();
  });

  await t.test('nieważna zgoda (#540): stare ciasteczka Matomo znikają przy wejściu i po „Odrzucam”', async () => {
    const { page, kontekst } = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak', 'revagy-zgoda-meta': JSON.stringify({ wersja: '2026-12', data: '2020-01-01' }) }) });
    const stare = [['_pk_id.1.abcd', '.revagy.pl'], ['_pk_ses.1.abcd', 'revagy.pl'], ['inne', '.revagy.pl']].map(([name, domain]) => ({ name, value: '1', domain, path: '/' }));
    await kontekst.addCookies(stare);
    await page.reload();
    await page.waitForSelector('section.consent');
    assert.deepEqual((await kontekst.cookies()).map((c) => c.name), ['inne'], 'przy wejściu');
    await kontekst.addCookies(stare);
    await page.click('section.consent [data-consent="nie"]');
    assert.deepEqual((await kontekst.cookies()).map((c) => c.name), ['inne'], 'po „Odrzucam”');
    await kontekst.close();
  });

  await t.test('zablokowany zapis (#604): wszystkie narzędzia widzą tę samą decyzję, odmowa zatrzymuje je jednym przeładowaniem', async () => {
    const { page, kontekst, zadania, bledy } = await strona({
      atrybuty: { 'panel-zgody.js': `data-meta-piksel="${PIKSEL}"`, 'analytics.js': `data-meta-piksel="${PIKSEL}"` },
      przed: (p) => p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('zablokowane', 'SecurityError'); } })),
    });
    await page.click('section.consent [data-consent="tak"]');
    await zMatomo(page);
    assert.deepEqual(await page.evaluate(() => [window.revagyZgoda.analityka(), window.revagyZgoda.marketing(), typeof window.clarity, typeof window.fbq]), [true, true, 'function', 'function']);
    let wczytania = 0;
    page.on('load', () => { wczytania += 1; });
    await odrzuc(page);
    await czekaj(() => wczytania > 0);
    const przed = zadania.length;
    await page.waitForTimeout(600);
    assert.equal(wczytania, 1, 'jedno przeładowanie');
    assert.deepEqual(zadania.slice(przed), []);
    assert.deepEqual(await ciasteczkaPk(kontekst), []);
    assert.deepEqual(bledy, []);
    await kontekst.close();
  });

  await t.test('zgoda cofnięta w innej karcie (#605): druga karta przestaje mierzyć i przeładowuje się raz', async () => {
    for (const cofnij of [odrzuc, (page) => page.evaluate(() => localStorage.clear())]) {
      const pierwsza = await strona();
      await pierwsza.page.evaluate((k) => localStorage.setItem(k, 'tak'), KLUCZ);
      await pierwsza.page.reload();
      const druga = await pierwsza.karta();
      await Promise.all([zMatomo(pierwsza.page), zMatomo(druga.page)]);
      let wczytania = 0;
      druga.page.on('load', () => { wczytania += 1; });
      const przed = trafienia(druga.zadania).length;
      await cofnij(pierwsza.page);
      await czekaj(() => wczytania > 0);
      await nieprzechodz(druga.page);
      await druga.page.evaluate(() => document.querySelector('#link-oferta').click());
      await druga.page.waitForTimeout(400);
      assert.equal(wczytania, 1);
      assert.deepEqual(trafienia(druga.zadania).slice(przed), []);
      assert.equal(await druga.page.evaluate(() => window.revagyZgoda.analityka()), false);
      assert.deepEqual(druga.bledy, []);
      await pierwsza.kontekst.close();
    }
  });

  await t.test('powrót „Wstecz” po cofnięciu zgody (#605): strona z pamięci przeglądarki przeładowuje się i nie mierzy', async () => {
    const { page, kontekst } = await strona({ przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    await zMatomo(page);
    const load = page.waitForEvent('load');
    await page.evaluate((k) => {
      localStorage.setItem(k, 'nie'); // zapis z innej strony: ta karta nie dostaje zdarzenia storage
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    }, KLUCZ);
    await load;
    assert.deepEqual(await paq(page), []);
    assert.deepEqual(await ciasteczkaPk(kontekst), []);
    await kontekst.close();
  });

  await t.test('sekcja wyższa od ekranu (#603): jedno „Widok”, a czas liczony bez zerowania przy przewijaniu', async () => {
    const wysoka = '<main><section id="lista" style="height:4000px">x</section><section id="po" style="height:900px">y</section></main>';
    const { page } = await strona({ body: wysoka, obsluz: undefined, przed: zDecyzja({ [KLUCZ]: 'tak' }) });
    for (let y = 0; y <= 2600; y += 200) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(150);
    }
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    const lista = (await zdarzeniaTeraz(page)).filter((c) => c[1] === 'Sekcja' && c[3] === 'lista');
    assert.deepEqual(lista.map((c) => c[2]), ['Widok', 'Czas w kadrze (s)']);
    assert.ok(lista[1][4] >= 2, JSON.stringify(lista));
    await page.context().close();
  });
});
