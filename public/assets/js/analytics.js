/* REVAGY — analityka własna (Matomo na stats.revagy.pl) uruchamiana dopiero po zgodzie.
   Bez zgody ten plik niczego nie wysyła i nie zapisuje ciasteczek; zostają tylko logi serwera.
   Co zbieramy po zgodzie: odsłony, źródło wejścia, kliknięcia, widoki i czas sekcji,
   głębokość przewinięcia, czas na stronie, użycie kalkulatora. IP i przeglądarkę zapisuje Matomo. */
(() => {
  'use strict';

  const CFG = {
    matomoUrl: 'https://stats.revagy.pl/',
    siteId: '1',
    hosts: ['revagy.pl', 'www.revagy.pl'], // poza produkcją tracker się nie ładuje
    cookieDomain: '*.revagy.pl',
    storageKey: 'revagy-zgoda-analityka',
  };

  const onProduction = CFG.hosts.includes(location.hostname);
  const policyUrl = '/polityka-prywatnosci.html';
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- zapis decyzji ---------- */
  const readChoice = () => { try { return localStorage.getItem(CFG.storageKey); } catch (err) { return null; } };
  const saveChoice = (value) => { try { localStorage.setItem(CFG.storageKey, value); } catch (err) { /* tryb prywatny */ } };

  /* ---------- Matomo ---------- */
  let started = false;
  window._paq = window._paq || [];
  // Zawsze przez window._paq: po załadowaniu matomo.js podmienia tę kolejkę na własny obiekt,
  // więc zapamiętana wcześniej tablica przestałaby cokolwiek wysyłać.
  const paq = { push: (call) => window._paq.push(call) };
  const track = (category, action, name, value) => {
    if (!started) return;
    const call = ['trackEvent', category, action];
    if (name !== undefined) call.push(String(name).slice(0, 180));
    if (value !== undefined && Number.isFinite(value)) call.push(Math.round(value));
    paq.push(call);
  };

  // T-20261204-015: wyłącznie statystyka po zgodzie, bez pól formularza i identyfikatora leada.
  // Pamięć ostatniego wpisu dotyczy tej karty przeglądarki; nie trafia do forms-gateway ani CRM.
  const blogKey = 'revagy-wiedza-ostatni-wpis';
  const blogId = (value) => typeof value === 'string' && value.length <= 180 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? value : null;
  let blogEnabled = false;
  let lastBlog = null;
  const clearBlog = () => {
    lastBlog = null;
    try { sessionStorage.removeItem(blogKey); } catch (_) { /* pamięć niedostępna */ }
  };
  const trackBlog = (action, id) => {
    if (blogEnabled && blogId(id)) track('wiedza', action, id);
  };

  function instrumentBlog() {
    blogEnabled = true;
    try { lastBlog = blogId(sessionStorage.getItem(blogKey)); } catch (_) { /* pamięć niedostępna */ }
    const article = document.querySelector('main article[data-wiedza-id]');
    const id = blogId(article && article.dataset.wiedzaId);
    if (!id) return; // listing, hub i redakcja nie są wpisami
    lastBlog = id;
    try { sessionStorage.setItem(blogKey, id); } catch (_) { /* pomiar bieżącego wpisu działa bez pamięci */ }
    trackBlog('wyswietlenie', id);

    let scrolled = false;
    const onBlogScroll = () => {
      if (!blogEnabled || scrolled || document.hidden) return;
      const rect = article.getBoundingClientRect();
      if (rect.height > 0 && window.innerHeight - rect.top >= rect.height * 0.75) {
        scrolled = true;
        trackBlog('przewiniecie-75', id);
        window.removeEventListener('scroll', onBlogScroll);
        window.removeEventListener('resize', onBlogScroll);
      }
    };
    window.addEventListener('scroll', onBlogScroll, { passive: true });
    window.addEventListener('resize', onBlogScroll);
    onBlogScroll(); // zgoda udzielona już po przewinięciu wpisu

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!blogEnabled || !link) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      const home = url.pathname === '/' || url.pathname === '/index.html';
      if (home && url.hash === '#kalkulator') trackBlog('kalkulator', id);
      const position = link.closest('[data-wiedza-cta]');
      if (!position || !(url.pathname === '/kontakt.html' || (home && url.hash === '#kontakt'))) return;
      const action = position.dataset.wiedzaCta;
      if (action === 'cta-srodek' || action === 'cta-koniec') trackBlog(action, id);
    }, true);
  }

  document.addEventListener('lead:accepted', (event) => {
    const leadId = event.detail && event.detail.lead_id;
    if (typeof leadId === 'string' && /^ld_[0-9a-f]{32}$/.test(leadId)) {
      track('Formularz', 'Przyjęty', `revagy / ${leadId}`);
      trackBlog('formularz-po-wpisie', lastBlog);
    }
  });

  function start() {
    if (started || !onProduction) return;
    started = true;
    paq.push(['setTrackerUrl', `${CFG.matomoUrl}matomo.php`]);
    paq.push(['setSiteId', CFG.siteId]);
    paq.push(['setCookieDomain', CFG.cookieDomain]);
    paq.push(['setDomains', CFG.hosts]);
    paq.push(['setSecureCookie', true]);
    paq.push(['alwaysUseSendBeacon']);
    paq.push(['enableJSErrorTracking']);
    paq.push(['enableLinkTracking']);
    paq.push(['enableHeartBeatTimer', 10]); // dokładny czas także dla jednej odsłony
    paq.push(['trackPageView']);
    const s = document.createElement('script');
    s.async = true;
    s.src = `${CFG.matomoUrl}matomo.js`;
    document.head.appendChild(s);
    instrument();
    instrumentBlog();
  }

  /* ---------- piksel Meta i Conversions API (T-20261208-001, docs/meta-capi.md) ----------
     Osobna zgoda marketingowa (klucz revagy-zgoda-marketing), niezależna od zgody na statystyki.
     Bez ID piksela w atrybucie data-meta-piksel nic z tej części nie działa. Bez zgody „tak” zero żądań do domen Meta
     i zero POST /api/capi/pageview. Token Conversions API jest wyłącznie po stronie forms-gateway. */
  const meta = (() => {
    const KEY = 'revagy-zgoda-marketing';
    const skrypt = document.currentScript;
    const pixelId = skrypt && /^[0-9]{10,20}$/.test(skrypt.dataset.metaPiksel || '') ? skrypt.dataset.metaPiksel : '';
    const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const read = () => { try { return localStorage.getItem(KEY); } catch (err) { return null; } };
    const save = (value) => { try { localStorage.setItem(KEY, value); } catch (err) { /* tryb prywatny */ } };
    function uuid4() {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      if (!window.crypto || !crypto.getRandomValues) return '';
      const b = crypto.getRandomValues(new Uint8Array(16));
      b[6] = (b[6] & 15) | 64;
      b[8] = (b[8] & 63) | 128;
      const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
      return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    }
    const cookie = (name) => {
      const hit = document.cookie.split('; ').find((c) => c.indexOf(`${name}=`) === 0);
      if (!hit) return '';
      try { return decodeURIComponent(hit.slice(name.length + 1)); } catch (err) { return ''; }
    };
    // Adres strony bez parametrów i portu; tylko domena marki (kontrakt forms-gateway: event_source_url).
    const sourceUrl = () => (location.protocol === 'https:' && CFG.hosts.includes(location.hostname)
      ? `https://${location.hostname}${location.pathname}`.slice(0, 2048) : '');
    let running = false;
    function start() {
      if (running || !pixelId || !onProduction || read() !== 'tak') return;
      running = true;
      // Kolejka jak w oficjalnym fragmencie Meta, bez skryptu inline (CSP): wywołania czekają do załadowania fbevents.js.
      if (!window.fbq) {
        const fbq = function () { if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments); };
        fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = [];
        window.fbq = fbq;
        if (!window._fbq) window._fbq = fbq;
      }
      // Bez automatycznej konfiguracji: piksel nie zbiera sam kliknięć ani treści strony (pola formularza zostają u nas).
      window.fbq('set', 'autoConfig', false, pixelId);
      window.fbq('init', pixelId);
      const eventId = uuid4();
      window.fbq('track', 'PageView', {}, { eventID: eventId });
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      // PageView z serwera (deduplikacja po event_id): po załadowaniu piksela, żeby zabrać ciasteczko _fbp.
      // Best-effort: błąd sieci, 404 (brak trasy w nginx), 429 i 503 niczego na stronie nie psują.
      let wyslane = false;
      const wyslij = () => {
        if (wyslane || !UUID.test(eventId) || !sourceUrl() || !window.fetch) return;
        wyslane = true;
        const body = { event_id: eventId, event_source_url: sourceUrl() };
        const fbp = cookie('_fbp'); const fbc = cookie('_fbc');
        if (fbp && fbp.length <= 256 && !/[\r\n]/.test(fbp)) body.fbp = fbp;
        if (fbc && fbc.length <= 512 && !/[\r\n]/.test(fbc)) body.fbc = fbc;
        try {
          fetch('/api/capi/pageview', {
            method: 'POST', credentials: 'same-origin', cache: 'no-store', keepalive: true,
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
          }).catch(() => { /* best-effort */ });
        } catch (err) { /* best-effort */ }
      };
      s.addEventListener('load', () => setTimeout(wyslij, 0));
      s.addEventListener('error', wyslij);
      setTimeout(wyslij, 4000);
      document.head.appendChild(s);
    }
    // Ciasteczka piksela: bez domeny i dla każdej domeny nadrzędnej (jak w clarity.js).
    function usunCiasteczka() {
      const czesci = location.hostname.split('.');
      const domeny = [''];
      for (let i = 0; i < czesci.length - 1; i++) domeny.push(`; domain=.${czesci.slice(i).join('.')}`);
      ['_fbp', '_fbc'].forEach((nazwa) => domeny.forEach((domena) => {
        document.cookie = `${nazwa}=; Max-Age=0; path=/${domena}`;
      }));
    }
    function withdraw(byla) {
      if (typeof window.fbq === 'function') window.fbq('consent', 'revoke');
      usunCiasteczka();
      // Załadowany piksel zostaje w pamięci strony do przeładowania: przeładowanie zatrzymuje go od razu.
      if (byla && running) setTimeout(() => location.reload(), 150);
    }
    // Lead w pikselu tylko po zgodzie i po przyjęciu formularza, z tym samym event_id co w POST /api/kontakt.
    document.addEventListener('lead:accepted', (event) => {
      const id = event.detail && event.detail.event_id;
      if (running && typeof id === 'string' && UUID.test(id)) window.fbq('track', 'Lead', {}, { eventID: id });
    });
    return { enabled: Boolean(pixelId), readChoice: read, saveChoice: save, start, withdraw };
  })();

  /* ---------- zdarzenia ---------- */
  function sectionName(el) {
    const s = el.closest('main > section, header, footer, .consent');
    if (!s) return 'strona';
    if (s.classList.contains('hero-outer')) return 'hero';
    if (s.classList.contains('stats')) return 'liczby';
    if (s.classList.contains('consent')) return 'zgoda';
    if (s.id) return s.id === 'top' ? 'nagłówek' : s.id;
    return s.tagName === 'FOOTER' ? 'stopka' : s.tagName.toLowerCase();
  }
  const labelOf = (el) => (el.dataset.track || el.getAttribute('aria-label') || el.textContent || el.value || '')
    .replace(/\s+/g, ' ').trim().slice(0, 80) || el.tagName.toLowerCase();

  function instrument() {
    // 1. Każde kliknięcie w link, przycisk lub kontrolkę: gdzie i w co
    document.addEventListener('click', (e) => {
      const el = e.target.closest('a, button, label, summary, [data-track]');
      if (el) track('Klik', sectionName(el), labelOf(el));
    }, true);

    // 2. Sekcje: pierwsze zobaczenie i łączny czas w kadrze
    const sections = $$('main > section');
    const seen = new Set();
    const visibleSince = new Map();
    const totals = new Map();
    const inView = new Set(); // sekcje teraz w kadrze: po powrocie na kartę pomiar startuje od nowa (#113)
    const closeSpan = (el) => {
      if (!visibleSince.has(el)) return;
      totals.set(el, (totals.get(el) || 0) + (performance.now() - visibleSince.get(el)) / 1000);
      visibleSince.delete(el);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            inView.add(el);
            if (!document.hidden) visibleSince.set(el, performance.now());
            if (!seen.has(el)) { seen.add(el); track('Sekcja', 'Widok', sectionName(el)); }
          } else { inView.delete(el); closeSpan(el); }
        });
      }, { threshold: 0.3 });
      sections.forEach((el) => io.observe(el));
    }

    // 3. Głębokość przewinięcia
    const marks = [25, 50, 75, 100];
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 100;
      while (marks.length && pct >= marks[0] - 1) track('Przewinięcie', 'Głębokość', `${marks.shift()}%`);
      if (!marks.length) window.removeEventListener('scroll', onScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // 4. Aktywny czas na stronie (liczony tylko, gdy karta jest widoczna)
    const steps = [30, 60, 180, 600];
    let active = 0;
    setInterval(() => {
      if (document.hidden) return;
      active += 5;
      if (steps.length && active >= steps[0]) track('Czas', 'Aktywny czas na stronie', `${steps.shift()} s`, active);
    }, 5000);

    // 5. Kalkulator: z jakimi ustawieniami odwiedzający kończy
    const calcInputs = $$('#kalkulator input');
    let calcTimer;
    calcInputs.forEach((input) => input.addEventListener('input', () => {
      clearTimeout(calcTimer);
      calcTimer = setTimeout(() => {
        const v = (id) => (document.getElementById(id) || {}).value;
        const share = (document.querySelector('input[name="share"]:checked') || {}).value;
        const hours = Number(((document.getElementById('res-hours') || {}).textContent || '').replace(/\s/g, ''));
        track('Kalkulator', 'Ustawienia', `osoby=${v('calc-people')} godz=${v('calc-hours')} stawka=${v('calc-rate')} udział=${share}`, hours);
      }, 2000);
    }));

    // 6. Przy wyjściu: czas spędzony w każdej sekcji
    let flushed = false;
    const flush = () => {
      if (flushed) return;
      flushed = true;
      sections.forEach(closeSpan);
      totals.forEach((sec, el) => { if (sec >= 1) track('Sekcja', 'Czas w kadrze (s)', sectionName(el), sec); });
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) flush();
      else {
        flushed = false;
        totals.clear();
        const now = performance.now();
        inView.forEach((el) => visibleSince.set(el, now));
      }
    });
    window.addEventListener('pagehide', flush);
  }

  /* ---------- baner zgody ---------- */
  let banner;
  let odstep = null; // pusty element na końcu strony, gdy baner jest otwarty (T-039)
  let opener = null; // przycisk „Ustawienia prywatności”, który otworzył baner (fokus wraca do niego)
  function closeBanner() {
    if (!banner) return;
    banner.remove();
    banner = null;
    document.documentElement.style.scrollPaddingBottom = '';
    if (odstep) { odstep.remove(); odstep = null; }
    if (opener && opener.isConnected) opener.focus();
    opener = null;
  }
  function openBanner(event, rodzaj) {
    // Otwarcie przez użytkownika: fokus do banera, a Escape zamyka go bez zmiany decyzji.
    // Przy pierwszej wizycie baner nie zabiera fokusu z czytanej strony.
    // rodzaj 'marketing' (T-20261208-001): osobny baner zgody marketingowej, pokazywany po decyzji o statystykach.
    const byUser = Boolean(event && event.currentTarget);
    const marketingowy = rodzaj === 'marketing';
    if (banner) { if (byUser) banner.focus(); return; }
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'consent-title');
    banner.tabIndex = -1;
    banner.innerHTML = marketingowy ? `
      <h2 id="consent-title">Pomiar reklam Meta</h2>
      <p>Za Twoją zgodą uruchamiamy piksel Meta (Facebook, Instagram) i Conversions API. Meta dostaje wtedy informację o odsłonach stron i wysłanym formularzu (ze skrótem SHA-256 e-maila i telefonu, bez treści wiadomości), adres IP, dane przeglądarki i identyfikatory z ciasteczek _fbp i _fbc, żeby mierzyć skuteczność naszych reklam. Meta może przetwarzać te dane w USA. Szczegóły: <a href="${policyUrl}">polityka prywatności</a>.</p>
      <div class="consent-actions">
        <button type="button" class="btn btn-quiet" data-zgoda-marketing="nie">Odrzucam</button>
        <button type="button" class="btn btn-accent" data-zgoda-marketing="tak">Zgadzam się</button>
      </div>` : `
      <h2 id="consent-title">Statystyki odwiedzin</h2>
      <p>Za Twoją zgodą zapisujemy, które sekcje oglądasz, w co klikasz i jak długo, razem z adresem IP i danymi przeglądarki. Statystyki prowadzimy na własnym serwerze (Matomo) i w narzędziu Microsoft Clarity. Szczegóły: <a href="${policyUrl}">polityka prywatności</a>.</p>
      <div class="consent-actions">
        <button type="button" class="btn btn-quiet" data-consent="nie">Odrzucam</button>
        <button type="button" class="btn btn-accent" data-consent="tak">Zgadzam się</button>
      </div>${meta.enabled && byUser ? `
      <p><button type="button" class="link-btn" data-zgoda-marketing-open>Zmień zgodę na pomiar reklam Meta</button></p>` : ''}`;
    banner.addEventListener('click', (e) => {
      // „Ustawienia prywatności”: przejście do zgody marketingowej bez zmiany decyzji o statystykach.
      if (e.target.closest('[data-zgoda-marketing-open]')) {
        const op = opener;
        closeBanner();
        openBanner(op ? { currentTarget: op } : null, 'marketing');
        return;
      }
      const btnM = e.target.closest('[data-zgoda-marketing]');
      if (btnM) {
        const beforeM = meta.readChoice();
        meta.saveChoice(btnM.dataset.zgodaMarketing);
        closeBanner();
        if (btnM.dataset.zgodaMarketing === 'tak') meta.start();
        else meta.withdraw(beforeM === 'tak');
        return;
      }
      const btn = e.target.closest('[data-consent]');
      if (!btn) return;
      const before = readChoice();
      const zUstawien = opener; // przycisk „Ustawienia prywatności” albo null (pierwsza wizyta)
      saveChoice(btn.dataset.consent);
      closeBanner();
      if (btn.dataset.consent === 'tak') start();
      else {
        blogEnabled = false;
        clearBlog();
        if (before === 'tak' && started) { paq.push(['deleteCookies']); setTimeout(() => location.reload(), 150); return; }
      }
      // Po decyzji o statystykach: baner marketingowy, jeśli piksel jest włączony, a decyzji marketingowej jeszcze nie ma.
      // Zmianę wcześniejszej decyzji daje przycisk „Zmień zgodę na pomiar reklam Meta” w „Ustawieniach prywatności”.
      if (meta.enabled && !meta.readChoice()) openBanner(zUstawien ? { currentTarget: zUstawien } : null, 'marketing');
    });
    banner.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && opener) { e.stopPropagation(); closeBanner(); }
    });
    document.body.appendChild(banner);
    // Fokus klawiatury nie chowa się pod banerem (WCAG 2.4.11): przewijanie do elementu z fokusem zostawia nad
    // banerem tyle miejsca, ile baner zajmuje (T-039).
    const wysokosc = Math.ceil(banner.getBoundingClientRect().height) + 32;
    document.documentElement.style.scrollPaddingBottom = `${wysokosc}px`;
    // Odstęp na końcu strony: linki stopki na samym dole też da się przewinąć nad baner.
    odstep = document.createElement('div');
    odstep.setAttribute('aria-hidden', 'true');
    odstep.style.height = `${wysokosc}px`;
    document.body.insertBefore(odstep, banner);
    if (byUser) { opener = event.currentTarget; banner.focus(); }
  }

  // Element z fokusem, który jest już w oknie, ale pod banerem: margines przewijania go nie odsłoni, więc przewijamy
  // stronę o tyle, żeby dolna krawędź elementu wypadła nad banerem (WCAG 2.4.11, T-039).
  // Otwarte menu nawigacji (T-053, D-064): nakładka zakrywa stronę i baner, a baner ma inert — tła nie przewijamy.
  document.addEventListener('focusin', (e) => {
    if (!banner || banner.contains(e.target) || e.target === document.body) return;
    if (banner.inert || document.querySelector('.site-header.menu-open')) return;
    const r = e.target.getBoundingClientRect();
    const b = banner.getBoundingClientRect();
    if (r.bottom > b.top && r.top < b.bottom && r.right > b.left && r.left < b.right) {
      window.scrollBy({ top: r.bottom - b.top + 16, behavior: 'instant' });
    }
  });

  $$('[data-consent-open]').forEach((btn) => btn.addEventListener('click', openBanner));

  // Pierwsza wizyta (T-039, D-056): baner pokazuje się dopiero po wczytaniu krojów, żeby nie zmieniał wysokości
  // na ekranie. Na telefonie i tablecie (do 900 px) dopiero po przewinięciu o 200 px: wcześniej zasłaniałby przyciski
  // pierwszego ekranu. Statystyki i tak nie startują przed zgodą. „Ustawienia prywatności” otwierają baner od razu.
  // rodzaj 'marketing': ta sama zasada dla banera zgody marketingowej (gdy decyzja o statystykach już zapadła).
  function openBannerLater(rodzaj) {
    const marketingowy = rodzaj === 'marketing';
    const decyzja = () => (marketingowy ? meta.readChoice() : readChoice());
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(() => {
      if (banner || decyzja()) return;
      if (!window.matchMedia('(max-width: 900px)').matches || window.scrollY >= 200) { openBanner(null, rodzaj); return; }
      const onScroll = () => {
        if (window.scrollY < 200) return;
        window.removeEventListener('scroll', onScroll);
        if (!banner && !decyzja()) openBanner(null, rodzaj);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    });
  }

  // Polityka prywatności: przycisk zmiany samej zgody marketingowej.
  $$('[data-zgoda-marketing-open]').forEach((btn) => btn.addEventListener('click', (e) => {
    if (meta.enabled) openBanner(e, 'marketing');
  }));

  const choice = readChoice();
  if (choice !== 'tak') clearBlog();
  if (choice === 'tak') start();
  else if (choice !== 'nie') openBannerLater();
  if (meta.readChoice() === 'tak') meta.start();
  else if (meta.enabled && choice && !meta.readChoice()) openBannerLater('marketing');
})();
