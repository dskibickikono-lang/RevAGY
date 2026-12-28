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
  // Wersje językowe (D-103, T-20261221-200): na stronie z <html lang="en"> teksty panelu zgód po angielsku. Logika,
  // kategorie, stany domyślne, klucze zapisu i zdarzenia są te same; bt() zwraca tekst polski, gdy strona jest polska.
  const EN = document.documentElement.lang === 'en';
  const TEKSTY_EN = {
    tytul: 'Privacy and measurement',
    wstep: 'We start none of these tools without your consent. Details: ',
    polityka: 'privacy policy',
    analityka: 'Visit statistics',
    marketing: 'Meta ad measurement',
    nie: 'Reject',
    tak: 'I agree',
    zapisz: 'Save my choice',
    szczegoly: 'Details',
    zwin: 'Hide',
    tytulStatystyk: 'Visit statistics',
    wstepStatystyk: 'With your consent we record which sections you view, what you click and for how long, together with your IP address and browser details. We keep statistics on our own server (Matomo) and in Microsoft Clarity. Details: ',
    opisAnalityka: 'We record which sections you view, what you click and for how long, together with your IP address and browser details. We keep statistics on our own server (Matomo) and in Microsoft Clarity.',
    opisMarketing: 'We start the Meta pixel (Facebook, Instagram) and Conversions API. Meta receives information about page views and a submitted form (with a SHA-256 hash of your email and phone, without the message content), your IP address, browser details and identifiers from the _fbp and _fbc cookies, so we can measure the effectiveness of our ads. Meta may process this data in the USA.',
  };
  const bt = (klucz, pl) => (EN ? TEKSTY_EN[klucz] : pl);
  const policyUrl = EN ? '/en/privacy-policy.html' : '/polityka-prywatnosci.html';
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- zapis decyzji ---------- */
  const pamiec = new Map(); // decyzja z tej strony, gdy przeglądarka nie pozwala jej zapisać
  const czytajZapis = (k) => { if (pamiec.has(k)) return pamiec.get(k); try { return localStorage.getItem(k); } catch (err) { return null; } };
  const zapiszZapis = (k, v) => { try { localStorage.setItem(k, v); pamiec.delete(k); } catch (err) { pamiec.set(k, v); } };
  const readChoice = () => czytajZapis(CFG.storageKey);
  const saveChoice = (value) => zapiszZapis(CFG.storageKey, value);

  /* ---------- Matomo ---------- */
  let started = false;
  let zatrzymane = false;
  window._paq = window._paq || [];
  // Zawsze przez window._paq: po załadowaniu matomo.js podmienia tę kolejkę na własny obiekt,
  // więc zapamiętana wcześniej tablica przestałaby cokolwiek wysyłać.
  const paq = { push: (call) => window._paq.push(call) };
  // Najpierw odsłona, potem zdarzenia (T-20261228-040). Dopóki Matomo nie zapisze odsłony, wizyty jeszcze nie ma, a każde
  // równoległe zdarzenie zakłada własną: jedno wejście dawało do trzech wizyt. matomo.js czeka po pierwszym zgłoszeniu
  // tylko 800 ms, co nie wystarcza przy wolnym łączu, więc zdarzenia czekają tu 3 s od jego uruchomienia.
  // Wyjście ze strony wypuszcza je od razu, żeby nic nie przepadło.
  const CZEKANIE_NA_ODSLONE_MS = 3000;
  let wstrzymane = []; // null = odsłona ma już swój czas za sobą, zdarzenia idą na bieżąco
  const wypusc = () => {
    const zalegle = wstrzymane || [];
    wstrzymane = null;
    zalegle.forEach(paq.push);
  };
  const track = (category, action, name, value) => {
    if (!started || zatrzymane) return;
    const call = ['trackEvent', category, action];
    if (name !== undefined) call.push(String(name).slice(0, 180));
    if (value !== undefined && Number.isFinite(value)) call.push(Math.round(value));
    if (wstrzymane) wstrzymane.push(call);
    else paq.push(call);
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

  // #471: zgoda padła dopiero na kolejnej stronie. Odsyłaczem jest już revagy.pl, a parametrów kampanii nie ma w adresie, więc
  // wizyta wyglądałaby na wejście bezpośrednie. Źródło z początku sesji zapisał wejscie.js; przekazujemy je przy starcie
  // z decyzji, nie przy starcie z zapisanej zgody, żeby kolejne strony nie zaczynały nowej wizyty.
  function pierwszeZrodlo() {
    try {
      if (!CFG.hosts.includes(new URL(document.referrer).hostname)) return;
      const wejscie = JSON.parse(sessionStorage.getItem('fg_first_touch')) || {};
      const adres = new URL(location.href);
      const kampania = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].filter((n) => typeof wejscie[n] === 'string' && wejscie[n]);
      if (!kampania.some((n) => adres.searchParams.has(n)) && kampania.length) {
        kampania.forEach((n) => adres.searchParams.set(n, wejscie[n]));
        paq.push(['setCustomUrl', adres.href]);
      }
      const odsylacz = new URL(wejscie.referrer);
      if (/^https?:$/.test(odsylacz.protocol) && !CFG.hosts.includes(odsylacz.hostname)) paq.push(['setReferrerUrl', odsylacz.href]);
    } catch (_) { /* brak odsyłacza, brak zapisu albo pamięć niedostępna: pomiar jak dotąd */ }
  }

  // Ciasteczka Matomo kasujemy sami, bo przy nieważnej zgodzie jego skrypt nie działa (#540).
  // Nazwy mają przyrostek (_pk_id.1.xxxx), a ciasteczko mogło powstać dla hosta albo domeny nadrzędnej.
  function usunCiasteczkaMatomo() {
    const czesci = location.hostname.split('.');
    const domeny = [''];
    for (let i = 0; i < czesci.length - 1; i++) domeny.push(`; domain=.${czesci.slice(i).join('.')}`);
    document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => n.startsWith('_pk_'))
      .forEach((n) => domeny.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/${d}`; }));
  }
  // Od decyzji do przeładowania strony nic już nie wychodzi i żadne ciasteczko nie wraca (#509).
  function wycofajMatomo() {
    if (started) {
      zatrzymane = true;
      wstrzymane = wstrzymane && []; // zdarzenia jeszcze niewysłane przepadają razem ze zgodą
      if (Array.isArray(window._paq)) window._paq.length = 0; // matomo.js niewczytany: odsłona też nie może wyjść
      paq.push(['disableCookies']);
      paq.push(['requireConsent']); // zatrzymuje też linki i błędy JS, które Matomo wysyła samo
      paq.push(['deleteCookies']);
    }
    usunCiasteczkaMatomo();
  }

  function start(zDecyzji) {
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
    if (zDecyzji) pierwszeZrodlo();
    paq.push(['trackPageView']);
    const s = document.createElement('script');
    s.async = true;
    s.src = `${CFG.matomoUrl}matomo.js`;
    s.onload = () => setTimeout(wypusc, CZEKANIE_NA_ODSLONE_MS);
    document.head.appendChild(s);
    instrument();
    instrumentBlog();
    // Po instrument(): czas sekcji liczony przy wyjściu trafia do kolejki przed jej wypuszczeniem.
    document.addEventListener('visibilitychange', () => { if (document.hidden) wypusc(); });
    window.addEventListener('pagehide', wypusc);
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
    const read = () => czytajZapis(KEY);
    const save = (value) => zapiszZapis(KEY, value);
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
    return { enabled: Boolean(pixelId), readChoice: read, saveChoice: save, start, withdraw, running: () => running };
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

  // Host strony rezerwacji jak REZERWACJA_TERMINU w src/config/kontakt.ts (skrypt z public/ nie importuje konfiguracji).
  const HOST_REZERWACJI = 'calendar.app.google';
  function drogaKontaktu(link) {
    if (!link) return null;
    if (link.protocol === 'tel:') return 'Telefon';
    if (link.protocol === 'mailto:') return 'E-mail';
    return link.hostname === HOST_REZERWACJI ? 'Termin' : null;
  }

  // Strona błędu (#343): jakiego adresu ktoś szukał. Sama ścieżka, bez parametrów; „inny”, gdy zapis nie wygląda na adres
  // strony (np. wklejony e-mail albo numer), żeby do nazwy zdarzenia nie trafiły dane osobowe.
  function bladAdresu() {
    if (!document.querySelector('main.lost-outer')) return;
    const sciezka = location.pathname.toLowerCase();
    const zwykla = /^[a-z0-9/_.-]{1,120}$/.test(sciezka) && !/\d{7}/.test(sciezka.replace(/[-_.]/g, ''));
    track('404', 'Adres', zwykla ? sciezka : 'inny');
  }

  function instrument() {
    bladAdresu();
    // 1. Każde kliknięcie w link, przycisk lub kontrolkę: gdzie i w co
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-consent], [data-consent-zapisz]')) return; // decyzja o zgodzie nie jest zdarzeniem
      const el = e.target.closest('a, button, label, summary, [data-track]');
      if (el) track('Klik', sectionName(el), labelOf(el));
      // Droga kontaktu poza formularzem (#332): osobne zdarzenie obok „Klik”, nazwa = sekcja, bez adresu i numeru.
      const droga = drogaKontaktu(e.target.closest('a[href]'));
      if (droga) track('Kontakt', droga, sectionName(el));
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
          // Sekcja wyższa od ekranu nigdy nie pokaże 30% naraz: wystarczy, że zajmie pół okna (#603).
          const okno = entry.rootBounds ? entry.rootBounds.height : window.innerHeight;
          const widoczna = entry.isIntersecting && (entry.intersectionRatio >= 0.3 || entry.intersectionRect.height >= okno * 0.5);
          if (widoczna && inView.has(el)) return; // kolejny próg nie zeruje czasu
          if (widoczna) {
            inView.add(el);
            if (!document.hidden) visibleSince.set(el, performance.now());
            if (!seen.has(el)) { seen.add(el); track('Sekcja', 'Widok', sectionName(el)); }
          } else { inView.delete(el); closeSpan(el); }
        });
      }, { threshold: Array.from({ length: 31 }, (_, i) => i / 100) });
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

  /* ---------- panel zgód (#261, #94, #112) ----------
     Jeden panel dla statystyk (Matomo + Microsoft Clarity) i pomiaru reklam Meta (tylko gdy jest ID piksela).
     Klucze decyzji bez zmian: revagy-zgoda-analityka i revagy-zgoda-marketing („tak”/„nie”). Klucz revagy-zgoda-meta
     trzyma wersję tekstu panelu i datę decyzji: po 12 miesiącach albo po zmianie wersji panel pyta ponownie,
     a do nowej decyzji nic z pomiaru nie startuje. Decyzje sprzed tego klucza zostają i dostają dzisiejszą datę. */
  const ZGODA_META = 'revagy-zgoda-meta';
  const ZGODA_WERSJA = '2026-12';
  const ZGODA_WAZNOSC_DNI = 365;
  const dzis = () => new Date().toISOString().slice(0, 10);
  const zapiszMeta = () => { try { localStorage.setItem(ZGODA_META, JSON.stringify({ wersja: ZGODA_WERSJA, data: dzis() })); } catch (err) { /* tryb prywatny */ } };
  function zgodaWazna() {
    let raw;
    try { raw = localStorage.getItem(ZGODA_META); } catch (err) { return true; }
    if (!raw) {
      // Decyzja sprzed panelu (bez daty): uznajemy ją i zaczynamy liczyć 12 miesięcy od dziś.
      if (readChoice() || meta.readChoice()) zapiszMeta();
      return true;
    }
    try {
      const m = JSON.parse(raw);
      const wiek = (Date.parse(dzis()) - Date.parse(m.data)) / 864e5;
      return m.wersja === ZGODA_WERSJA && Number.isFinite(wiek) && wiek >= 0 && wiek <= ZGODA_WAZNOSC_DNI;
    } catch (err) { return false; }
  }
  const wazna = zgodaWazna();
  // Stan widziany przez resztę strony: przy wygasłej zgodzie obie decyzje traktujemy jak niepodjęte.
  const stan = () => ({
    analityka: wazna || decyzjaPoPanelu ? readChoice() : null,
    marketing: meta.enabled && (wazna || decyzjaPoPanelu) ? meta.readChoice() : null,
  });
  let decyzjaPoPanelu = false;
  // Wspólna konfiguracja zgody dla clarity.js (#112): jeden klucz, jedne hosty, jedno zdarzenie zmiany.
  window.revagyZgoda = {
    hosty: CFG.hosts.slice(),
    analityka: () => stan().analityka === 'tak',
    marketing: () => stan().marketing === 'tak',
  };
  const ogloś = () => document.dispatchEvent(new CustomEvent('revagy:zgoda', { detail: stan() }));

  let banner;
  let odstep = null; // pusty element na końcu strony, gdy panel jest otwarty (T-039)
  let opener = null; // przycisk „Ustawienia prywatności”, który otworzył panel (fokus wraca do niego)
  function closeBanner() {
    if (!banner) return;
    banner.remove();
    banner = null;
    document.documentElement.style.scrollPaddingBottom = '';
    if (odstep) { odstep.remove(); odstep = null; }
    if (opener && opener.isConnected) opener.focus();
    opener = null;
  }
  const OPISY = {
    analityka: bt('opisAnalityka', 'Zapisujemy, które sekcje oglądasz, w co klikasz i jak długo, razem z adresem IP i danymi przeglądarki. Statystyki prowadzimy na własnym serwerze (Matomo) i w narzędziu Microsoft Clarity.'),
    marketing: bt('opisMarketing', 'Uruchamiamy piksel Meta (Facebook, Instagram) i Conversions API. Meta dostaje informację o odsłonach stron i wysłanym formularzu (ze skrótem SHA-256 e-maila i telefonu, bez treści wiadomości), adres IP, dane przeglądarki i identyfikatory z ciasteczek _fbp i _fbc, żeby mierzyć skuteczność naszych reklam. Meta może przetwarzać te dane w USA.'),
  };
  function opcja(nazwa, etykieta, zaznaczona) {
    return `
        <div class="consent-opcja">
          <label><input type="checkbox" data-zgoda-pole="${nazwa}"${zaznaczona ? ' checked' : ''}> ${etykieta}</label>
          <button type="button" class="link-btn" data-zgoda-szczegoly aria-expanded="false" aria-controls="consent-opis-${nazwa}">${bt('szczegoly', 'Szczegóły')}</button>
          <p id="consent-opis-${nazwa}" hidden>${OPISY[nazwa]}</p>
        </div>`;
  }
  // Zastosowanie decyzji: start albo wycofanie każdego narzędzia, zapis daty i wersji, zdarzenie dla clarity.js.
  function zastosuj(analityka, marketing) {
    saveChoice(analityka);
    if (meta.enabled) meta.saveChoice(marketing);
    zapiszMeta();
    decyzjaPoPanelu = true;
    closeBanner();
    ogloś();
    let przeladuj = false;
    if (analityka === 'tak') start(true);
    else {
      blogEnabled = false;
      clearBlog();
      if (started) przeladuj = true;
      wycofajMatomo();
    }
    if (meta.enabled) {
      if (marketing === 'tak') meta.start();
      else meta.withdraw(false);
      if (marketing !== 'tak' && meta.running()) przeladuj = true;
    }
    // Załadowane skrypty zostają w pamięci strony do przeładowania: przeładowanie zatrzymuje je od razu.
    if (przeladuj) setTimeout(() => location.reload(), 150);
  }
  function openBanner(event, fokusNa) {
    // Otwarcie przez użytkownika: fokus do panelu, a Escape zamyka go bez zmiany decyzji.
    // Przy pierwszej wizycie panel nie zabiera fokusu z czytanej strony.
    const byUser = Boolean(event && event.currentTarget);
    if (banner) { if (byUser) banner.focus(); return; }
    const s = stan();
    const teraz = { analityka: s.analityka === 'tak', marketing: s.marketing === 'tak' };
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'consent-title');
    banner.tabIndex = -1;
    banner.innerHTML = meta.enabled ? `
      <h2 id="consent-title">${bt('tytul', 'Prywatność i pomiar')}</h2>
      <p>${bt('wstep', 'Bez Twojej zgody nie uruchamiamy żadnego z tych narzędzi. Szczegóły: ')}<a href="${policyUrl}">${bt('polityka', 'polityka prywatności')}</a>.</p>
      <div class="consent-opcje">${opcja('analityka', bt('analityka', 'Statystyki odwiedzin'), teraz.analityka)}${opcja('marketing', bt('marketing', 'Pomiar reklam Meta'), teraz.marketing)}
      </div>
      <div class="consent-actions">
        <button type="button" class="btn btn-quiet" data-consent="nie">${bt('nie', 'Odrzucam')}</button>
        <button type="button" class="btn btn-accent" data-consent="tak">${bt('tak', 'Zgadzam się')}</button>
      </div>
      <button type="button" class="link-btn consent-zapisz" data-consent-zapisz>${bt('zapisz', 'Zapisz mój wybór')}</button>` : `
      <h2 id="consent-title">${bt('tytulStatystyk', 'Statystyki odwiedzin')}</h2>
      <p>${bt('wstepStatystyk', 'Za Twoją zgodą zapisujemy, które sekcje oglądasz, w co klikasz i jak długo, razem z adresem IP i danymi przeglądarki. Statystyki prowadzimy na własnym serwerze (Matomo) i w narzędziu Microsoft Clarity. Szczegóły: ')}<a href="${policyUrl}">${bt('polityka', 'polityka prywatności')}</a>.</p>
      <div class="consent-actions">
        <button type="button" class="btn btn-quiet" data-consent="nie">${bt('nie', 'Odrzucam')}</button>
        <button type="button" class="btn btn-accent" data-consent="tak">${bt('tak', 'Zgadzam się')}</button>
      </div>`;
    banner.addEventListener('click', (e) => {
      const szczegoly = e.target.closest('[data-zgoda-szczegoly]');
      if (szczegoly) {
        const opis = banner.querySelector(`#${szczegoly.getAttribute('aria-controls')}`);
        const otworz = szczegoly.getAttribute('aria-expanded') !== 'true';
        szczegoly.setAttribute('aria-expanded', String(otworz));
        szczegoly.textContent = otworz ? bt('zwin', 'Zwiń') : bt('szczegoly', 'Szczegóły');
        if (opis) opis.hidden = !otworz;
        return;
      }
      if (e.target.closest('[data-consent-zapisz]')) {
        const pole = (n) => (banner.querySelector(`[data-zgoda-pole="${n}"]`).checked ? 'tak' : 'nie');
        zastosuj(pole('analityka'), pole('marketing'));
        return;
      }
      const btn = e.target.closest('[data-consent]');
      if (btn) zastosuj(btn.dataset.consent, btn.dataset.consent);
    });
    banner.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && opener) { e.stopPropagation(); closeBanner(); }
    });
    document.body.appendChild(banner);
    // Fokus klawiatury nie chowa się pod panelem (WCAG 2.4.11): przewijanie do elementu z fokusem zostawia nad
    // panelem tyle miejsca, ile panel zajmuje (T-039).
    const wysokosc = Math.ceil(banner.getBoundingClientRect().height) + 32;
    document.documentElement.style.scrollPaddingBottom = `${wysokosc}px`;
    // Odstęp na końcu strony: linki stopki na samym dole też da się przewinąć nad panel.
    odstep = document.createElement('div');
    odstep.setAttribute('aria-hidden', 'true');
    odstep.style.height = `${wysokosc}px`;
    document.body.insertBefore(odstep, banner);
    if (byUser) {
      opener = event.currentTarget;
      const cel = fokusNa && banner.querySelector(`[data-zgoda-pole="${fokusNa}"]`);
      (cel || banner).focus();
    }
  }

  // Element z fokusem, który jest już w oknie, ale pod panelem: margines przewijania go nie odsłoni, więc przewijamy
  // stronę o tyle, żeby dolna krawędź elementu wypadła nad panelem (WCAG 2.4.11, T-039).
  // Otwarte menu nawigacji (T-053, D-064): nakładka zakrywa stronę i panel, a panel ma inert — tła nie przewijamy.
  document.addEventListener('focusin', (e) => {
    if (!banner || banner.contains(e.target) || e.target === document.body) return;
    if (banner.inert || document.querySelector('.site-header.menu-open')) return;
    const r = e.target.getBoundingClientRect();
    const b = banner.getBoundingClientRect();
    if (r.bottom > b.top && r.top < b.bottom && r.right > b.left && r.left < b.right) {
      window.scrollBy({ top: r.bottom - b.top + 16, behavior: 'instant' });
    }
  });

  $$('[data-consent-open]').forEach((btn) => btn.addEventListener('click', (e) => openBanner(e)));
  // Polityka prywatności: ten sam panel z fokusem na zgodzie marketingowej.
  $$('[data-zgoda-marketing-open]').forEach((btn) => btn.addEventListener('click', (e) => {
    if (meta.enabled) openBanner(e, 'marketing');
  }));

  // Pierwsza wizyta (T-039, D-056): panel pokazuje się dopiero po wczytaniu krojów, żeby nie zmieniał wysokości
  // na ekranie. Na telefonie i tablecie (do 900 px) dopiero po przewinięciu o 200 px: wcześniej zasłaniałby przyciski
  // pierwszego ekranu. Pomiar i tak nie startuje przed zgodą. „Ustawienia prywatności” otwierają panel od razu.
  const brakDecyzji = () => {
    const s = stan();
    return !s.analityka || (meta.enabled && !s.marketing);
  };
  function openBannerLater() {
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(() => {
      if (banner || !brakDecyzji()) return;
      if (!window.matchMedia('(max-width: 900px)').matches || window.scrollY >= 200) { openBanner(null); return; }
      const onScroll = () => {
        if (window.scrollY < 200) return;
        window.removeEventListener('scroll', onScroll);
        if (!banner && brakDecyzji()) openBanner(null);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    });
  }

  // Zgoda cofnięta w innej karcie albo przed powrotem przyciskiem „Wstecz” (#605): ta strona też przestaje mierzyć.
  function sprawdzCofniecie() {
    const bezA = started && !zatrzymane && readChoice() !== 'tak';
    const bezM = meta.running() && meta.readChoice() !== 'tak';
    if (!bezA && !bezM) return;
    if (bezA) { blogEnabled = false; clearBlog(); wycofajMatomo(); }
    if (bezM) meta.withdraw(false);
    ogloś();
    setTimeout(() => location.reload(), 150);
  }
  window.addEventListener('storage', (e) => { if (e.key === null || e.key.startsWith('revagy-zgoda-')) sprawdzCofniecie(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) sprawdzCofniecie(); });

  const s0 = stan();
  if (s0.analityka !== 'tak') { clearBlog(); usunCiasteczkaMatomo(); }
  if (s0.analityka === 'tak') start();
  if (s0.marketing === 'tak') meta.start();
  ogloś();
  if (brakDecyzji()) openBannerLater();
})();
