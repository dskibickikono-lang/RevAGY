'use strict';
const { poOdslonie, zgodaNaStatystyki } = require('./smoke.cjs');

// T-20261204-015: korzysta z atrapy Matomo i izolacji sieci głównego smoke.
async function sprawdzPomiarWiedzy({ browser, newPage, base, enforceIsolation, isLocalHarness, production, check, skip }) {
  if (!production) {
    skip('pomiar Wiedzy po zgodzie', 'tracker działa tylko na hoście revagy.pl / www.revagy.pl; użyj --serve=dist');
    return;
  }
  const blogKey = 'revagy-wiedza-ostatni-wpis';
  const pierwszy = 'onboarding-pracownika';
  const ostatni = 'koszt-recznego-przepisywania-danych';
  const otworz = () => newPage(browser, { width: 1280, height: 800 }, {}, { enforceIsolation });
  const zdarzenia = async (page) => {
    await poOdslonie(page);
    return page.evaluate(() => (window.__wyslane || []).filter((c) => c[0] === 'trackEvent' && c[1] === 'wiedza'));
  };
  const przyjecie = (page, id = 'ld_0123456789abcdef0123456789abcdef') => page.evaluate((lead_id) => {
    document.dispatchEvent(new CustomEvent('lead:accepted', { detail: { lead_id } }));
  }, id);
  // Sprawdzamy prawdziwe linki szablonu bez opuszczania dokumentu; osobno niżej pełne przejście do kalkulatora.
  const klik = (page, selector) => page.locator(selector).first().evaluate((el) => {
    el.addEventListener('click', (e) => e.preventDefault(), { once: true });
    el.click();
  });
  const przewin = async (page) => {
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(100);
  };

  const { context, page, log } = await otworz();
  try {
    await page.goto(`${base}/wiedza/${pierwszy}.html`, { waitUntil: 'load' });
    check('Wiedza: opublikowany wpis ma własny identyfikator', await page.locator(`article[data-wiedza-id="${pierwszy}"]`).count() === 1);
    await klik(page, '[data-wiedza-cta="cta-srodek"] p a[href="/kontakt.html"]');
    await klik(page, '.cta-wpisu a');
    await klik(page, 'header a[href="/#kalkulator"]');
    await przewin(page);
    await przyjecie(page);
    check('Wiedza: przed zgodą brak kolejki, żądań Matomo i zapisu wpisu', await page.evaluate((key) =>
      (window._paq || []).length === 0 && sessionStorage.getItem(key) === null, blogKey) && log.stats.length === 0);

    await page.locator('footer [data-consent-open]').click();
    await page.locator('[data-consent="nie"]').click();
    await page.reload({ waitUntil: 'load' });
    await przewin(page);
    await przyjecie(page);
    check('Wiedza: odmowa po reloadzie — brak zdarzeń i atrybucji', (await zdarzenia(page)).length === 0 && log.stats.length === 0 && await page.evaluate((key) => sessionStorage.getItem(key) === null, blogKey));

    await page.locator('footer [data-consent-open]').click();
    await zgodaNaStatystyki(page);
    await page.waitForFunction(() => Boolean(window.__wyslane));
    await klik(page, '[data-wiedza-cta="cta-srodek"] p a[href="/kontakt.html"]');
    await klik(page, '.cta-wpisu a');
    await klik(page, '#wezwanie a[href="/kontakt.html"]');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await przewin(page);
    const calls = await zdarzenia(page);
    const count = (action) => calls.filter((c) => c[2] === action && c[3] === pierwszy).length;
    check('Wiedza: po zgodzie jedna odsłona, jeden próg 75%, obie pozycje CTA',
      count('wyswietlenie') === 1 && count('przewiniecie-75') === 1 && count('cta-srodek') === 1 && count('cta-koniec') === 2, JSON.stringify(calls));
    check('Wiedza: kliknięcia i przyjęcie sprzed zgody nie są odtwarzane', !calls.some((c) => c[2] === 'kalkulator' || c[2] === 'formularz-po-wpisie'));

    await page.goto(`${base}/wiedza/${ostatni}.html`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.__wyslane));
    await Promise.all([
      page.waitForURL(`${base}/#kalkulator`),
      page.locator('article a[href="/#kalkulator"]').first().click(),
    ]);
    await page.waitForFunction(() => Boolean(window.__wyslane));
    check('Wiedza: przejście do kalkulatora przypisane do ostatniego wpisu', (await zdarzenia(page)).filter((c) => c[2] === 'kalkulator' && c[3] === ostatni).length === 1);
    await page.goto(`${base}/kontakt.html`, { waitUntil: 'load' });
    await page.waitForFunction(() => Boolean(window.__wyslane));
    await przyjecie(page, 'niepoprawny-id');
    check('Wiedza: brak konwersji bez potwierdzenia przyjęcia z poprawnym lead_id', !(await zdarzenia(page)).some((c) => c[2] === 'formularz-po-wpisie'));

    if (isLocalHarness && await page.locator('#kontakt-form').count()) {
      // Realny kontakt.js + lokalna atrapa bramki: samo HTTP 202 nie może być konwersją.
      await context.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', (route) => route.fulfill({
        contentType: 'application/javascript',
        body: 'window.turnstile={render:function(s,o){o.callback("smoke-token");return "smoke";},getResponse:function(){return "smoke-token";},reset:function(){}};',
      }));
      let payload = null;
      let accepted = false;
      await context.route('**/api/kontakt', async (route) => {
        payload = route.request().postDataJSON();
        await route.fulfill({ status: 202, contentType: 'application/json', body: JSON.stringify(accepted ? { ok: true, lead_id: 'ld_0123456789abcdef0123456789abcdef' } : { ok: false }) });
      });
      await page.locator('#kontakt-name').fill('Osoba Testowa');
      await page.locator('#kontakt-email').fill('smoke@example.com');
      await page.locator('#kontakt-company').fill('Firma testowa');
      await page.locator('#kontakt-topic').selectOption('audyt');
      await page.locator('#kontakt-message').fill('Wiadomość testowa, wyłącznie do lokalnej atrapy.');
      const wyslij = async () => {
        await page.locator('#kontakt-form [type="submit"]').click();
        await page.waitForFunction(() => document.querySelector('#kontakt-form').getAttribute('aria-busy') === 'false');
      };
      await wyslij();
      check('Wiedza: HTTP 202 bez ok=true i lead_id nie tworzy konwersji', !(await zdarzenia(page)).some((c) => c[2] === 'formularz-po-wpisie'));
      accepted = true;
      await wyslij();
      check('Wiedza: do formularza i bramki nie dodano identyfikatora wpisu', payload && !JSON.stringify(payload).includes(ostatni) && !await page.locator('[name="last_blog_id"]').count());
    } else {
      // Wariant mailto nadal pozwala sprawdzić kontrakt istniejącego zdarzenia sukcesu.
      await przyjecie(page);
      skip('Wiedza: rzeczywisty submit kontakt.js z atrapą bramki', 'wymaga lokalnego harnessu i builda z formularzem; sprawdzony odbiornik lead:accepted');
    }
    const afterLead = await zdarzenia(page);
    check('Wiedza: przyjęty formularz po kalkulatorze ma ostatni slug, bez danych pól i lead_id',
      afterLead.filter((c) => c[2] === 'formularz-po-wpisie' && c[3] === ostatni).length === 1 &&
      afterLead.every((c) => c.length === 4 && [pierwszy, ostatni].includes(c[3])), JSON.stringify(afterLead));

    const views = afterLead.filter((c) => c[2] === 'wyswietlenie').length;
    for (const pathname of ['/wiedza.html', '/wiedza/finanse.html', '/wiedza/jak-powstaja-materialy.html']) {
      await page.goto(`${base}${pathname}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.__wyslane));
    }
    check('Wiedza: listing, hub i redakcja nie emitują odsłony wpisu', (await zdarzenia(page)).filter((c) => c[2] === 'wyswietlenie').length === views);
    await page.locator('footer [data-consent-open]').click();
    await Promise.all([page.waitForEvent('load'), page.locator('[data-consent="nie"]').click()]);
    const before = (await zdarzenia(page)).length;
    log.stats.length = 0;
    await przyjecie(page);
    await przewin(page);
    check('Wiedza: cofnięcie zgody usuwa ostatni wpis i zatrzymuje zdarzenia',
      await page.evaluate((key) => sessionStorage.getItem(key) === null && Array.isArray(window._paq) && window._paq.length === 0, blogKey) &&
      (await zdarzenia(page)).length === before && log.stats.length === 0);
    check('Wiedza: brak błędów JS i naruszeń CSP', log.errors.length === 0 && log.failed.length === 0, [...log.errors, ...log.failed].join(' | '));
  } finally { await context.close(); }

  // Osobne konteksty: brak atrybucji w nowej karcie, odrzucony zapis spoza kontraktu i niedostępna pamięć.
  for (const mode of ['nowa-karta', 'bledny-zapis', 'bez-pamieci']) {
    const { context, page, log } = await otworz();
    try {
      await context.addInitScript(({ mode, blogKey }) => {
        localStorage.setItem('revagy-zgoda-analityka', 'tak');
        if (mode === 'bledny-zapis') sessionStorage.setItem(blogKey, 'osoba@example.com?name=Test');
        if (mode === 'bez-pamieci') Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('pamięć zablokowana'); } });
      }, { mode, blogKey });
      await page.goto(`${base}${mode === 'bez-pamieci' ? `/wiedza/${pierwszy}.html` : '/kontakt.html'}`, { waitUntil: 'load' });
      await page.waitForFunction(() => Boolean(window.__wyslane));
      await przyjecie(page);
      const calls = await zdarzenia(page);
      check(`Wiedza: ${mode} — bez błędów i fałszywej atrybucji`, log.errors.length === 0 &&
        (mode === 'bez-pamieci' ? calls.some((c) => c[2] === 'wyswietlenie' && c[3] === pierwszy) : !calls.some((c) => c[2] === 'formularz-po-wpisie')), JSON.stringify(calls));
    } finally { await context.close(); }
  }
}

module.exports = { sprawdzPomiarWiedzy };
