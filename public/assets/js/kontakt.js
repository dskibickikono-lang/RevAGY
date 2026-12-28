/* REVAGY — formularz lead.v2 (lead.v1 + company_size, #124). Dane pól nie trafiają do analityki ani logów. */
(() => {
  'use strict';
  const form = document.getElementById('kontakt-form');
  if (!form) return;
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('[type="submit"]');
  if (!status || !button) return;
  // Wersje językowe (D-103, T-20261221-200): na stronie z <html lang="en"> komunikaty po angielsku. Logika, pola,
  // zdarzenia i dane wysyłane do bramki są te same; tx() zwraca tekst polski bez zmian, gdy strona jest polska.
  const EN = document.documentElement.lang === 'en';
  const TEKSTY_EN = {
    "Ta przeglądarka nie może wysłać formularza. Napisz:": "This browser can't send the form. Write to:",
    "Nie udało się wysłać. Spróbuj ponownie albo napisz:": "Sending failed. Try again or write to:",
    "Ochrona przed spamem nie załadowała się, więc formularz może nie zadziałać. Możesz też napisać:": "Spam protection didn't load, so the form may not work. You can also write to:",
    "Nie udało się uruchomić ochrony przed spamem.": "Spam protection could not start.",
    "Podaj imię i nazwisko: od 2 do 120 znaków, w jednym wierszu.": "Enter your full name: 2 to 120 characters, on one line.",
    "Podaj poprawny służbowy adres e-mail, do 254 znaków.": "Enter a valid work email address, up to 254 characters.",
    "Podaj nazwę firmy: do 160 znaków, w jednym wierszu.": "Enter your company name: up to 160 characters, on one line.",
    "Podaj od 6 do 32 znaków: cyfry, spacje, +, nawiasy lub myślnik.": "Enter 6 to 32 characters: digits, spaces, +, brackets or a hyphen.",
    "Wybierz temat zapytania.": "Choose a topic for your enquiry.",
    "Wybierz jedną z podanych wielkości lub „Nie podaję”.": "Choose one of the sizes listed or “Prefer not to say”.",
    "Wiadomość może mieć najwyżej 4000 znaków.": "Your message can be up to 4,000 characters.",
    "Sprawdź zaznaczone pola.": "Please check the highlighted fields.",
    "Sprawdzamy ochronę przed spamem…": "Checking spam protection…",
    "Potwierdź, że nie jesteś botem, i wyślij ponownie.": "Confirm you're not a bot and send again.",
    "Wiadomość jest za długa.": "Your message is too long.",
    "Wysyłanie…": "Sending…",
    "Dziękujemy, zapytanie dotarło. Odpiszemy w ciągu jednego dnia roboczego. Potwierdzenie wyślemy na podany adres e-mail. Termin rozmowy możesz też wybrać od razu:": "Thank you, your enquiry has arrived. We'll reply within one working day. We'll send a confirmation to the email address you gave. You can also pick a call time right away:",
    "Wybierz termin": "Pick a time",
    "Odśwież stronę i wyślij ponownie — zaktualizowaliśmy informację o danych. Przed odświeżeniem skopiuj treść wiadomości: po odświeżeniu formularz może być pusty.": "Refresh the page and send again: we've updated the data notice. Copy your message before refreshing, as the form may be empty afterwards.",
    "Wyślij zapytanie ponownie. Wpisana treść została zachowana.": "Send your enquiry again. What you typed has been kept.",
    "Za dużo prób. Spróbuj za minutę albo napisz:": "Too many attempts. Try again in a minute or write to:"
  };
  const tx = (pl) => (EN && TEKSTY_EN[pl]) || pl;

  let statusFromChallenge = false;
  // Na ekranie stoi wynik wysyłki: późniejsza awaria samej ochrony go nie zastępuje (#542). Kończy go nowe pisanie albo wysłanie.
  let wynikWysylki = false;
  function say(text, mail = false) {
    statusFromChallenge = false;
    status.textContent = text;
    if (mail) {
      const link = document.createElement('a');
      // Adres jak w src/config/marka.mjs (MARKA.email); skrypt z public/ nie importuje konfiguracji builda.
      link.href = 'mailto:kontakt@revagy.pl';
      link.textContent = 'kontakt@revagy.pl';
      status.append(' ', link);
    }
  }
  if (!window.fetch || !window.crypto || !window.AbortController || typeof window.TextEncoder !== 'function' || typeof Object.fromEntries !== 'function') {
    say(tx('Ta przeglądarka nie może wysłać formularza. Napisz:'), true);
    return;
  }
  button.disabled = false;

  const names = ['name', 'email', 'company', 'phone', 'topic', 'company_size', 'message'];
  const fields = Object.fromEntries(names.map((name) => [name, form.elements.namedItem(name)]));
  const hasField = (name) => Object.prototype.hasOwnProperty.call(fields, name);
  // Niepuste wartości opcji listy <select> (pusta opcja to „nie wybrano”).
  const opcjePola = (name) => (fields[name] && fields[name].options ? Array.from(fields[name].options, (o) => o.value).filter(Boolean) : []);
  const genericError = tx('Nie udało się wysłać. Spróbuj ponownie albo napisz:');
  const preloadError = tx('Ochrona przed spamem nie załadowała się, więc formularz może nie zadziałać. Możesz też napisać:');
  // Brak miejsca na komunikat ochrony w HTML nie może przerwać wysyłki: wtedy komunikat trafia do elementu poza stroną (#115).
  const challengeError = document.getElementById('kontakt-challenge-error') || document.createElement('p');
  const started = Date.now();
  let key = null;
  // Pola Conversions API (T-20261208-001) związane z kluczem idempotencji: ten sam event_id i te same fbp/fbc przy
  // każdym ponowieniu tego samego zapytania (zmiana dałaby 409 idempotency_conflict w bramce).
  let capi = null;
  let previousContent = null;
  let sending = false;
  let widgetId;
  let loading = null;
  let challengeScript = null;
  let challengeErrored = false;
  const tokenWaiters = new Set();
  let latestToken = null;

  function notifyTokenWaiters(value) {
    const waiters = Array.from(tokenWaiters);
    tokenWaiters.clear();
    waiters.forEach((resolve) => resolve(value));
  }
  function waitForToken(ms = 15000) {
    if (latestToken) return Promise.resolve(latestToken);
    return new Promise((resolve) => {
      let timer;
      const waiter = (tok) => {
        clearTimeout(timer);
        tokenWaiters.delete(waiter);
        resolve(tok || null);
      };
      timer = setTimeout(() => {
        tokenWaiters.delete(waiter);
        resolve(null);
      }, ms);
      tokenWaiters.add(waiter);
    });
  }

  // Zapisujemy wyłącznie dozwolone pola; zapis z pamięci także traktujemy jako dane wejściowe.
  const touchNames = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'referrer', 'landing_path'];
  const singleLine = (value, max) => String(value || '').replace(/[\r\n]/g, '').slice(0, max);
  const cleanTouch = (data) => Object.fromEntries(touchNames.filter((n) => Boolean(data && typeof data[n] === 'string'))
    .map((n) => [n, singleLine(data[n], n.startsWith('utm_') ? 100 : 300)]));
  const params = new URLSearchParams(location.search);
  let firstTouch = cleanTouch(Object.assign({}, Object.fromEntries(params), { referrer: document.referrer, landing_path: location.pathname }));
  try {
    const saved = sessionStorage.getItem('fg_first_touch');
    if (saved) firstTouch = cleanTouch(JSON.parse(saved));
    else sessionStorage.setItem('fg_first_touch', JSON.stringify(firstTouch));
  } catch (_) { /* Przy zablokowanej pamięci zostają dane bieżącego wejścia. */ }

  function uuid4() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const h = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  // Pola Conversions API (event_id, event_source_url, fbp, fbc) wyłącznie przy włączonym pikselu Meta
  // i aktywnej zgodzie marketingowej (D-075, art. 6 ust. 1 lit. a RODO). Bez zgody formularz nie wysyła
  // event_id, więc forms-gateway pomija krok capi (skipped: missing_event_id) i nic nie trafia do Meta.
  function capiFields() {
    const pixelScript = document.querySelector('script[data-meta-piksel]');
    const pixelId = pixelScript ? (pixelScript.getAttribute('data-meta-piksel') || '').trim() : '';
    if (!/^[0-9]{5,25}$/.test(pixelId)) return {};
    // Stan zgody z panelu (analytics.js, #94): wygasła albo nieznana zgoda = brak zgody.
    const zgoda = window.revagyZgoda && typeof window.revagyZgoda.marketing === 'function' && window.revagyZgoda.marketing();
    if (!zgoda) return {};
    const out = { event_id: uuid4().toLowerCase() };
    if (location.protocol === 'https:' && (location.hostname === 'revagy.pl' || location.hostname === 'www.revagy.pl')) {
      out.event_source_url = `https://${location.hostname}${location.pathname}`.slice(0, 2048);
    }
    const cookie = (name) => {
      const hit = document.cookie.split('; ').find((c) => c.indexOf(`${name}=`) === 0);
      if (!hit) return '';
      try { return singleLine(decodeURIComponent(hit.slice(name.length + 1)), 1e4); } catch (_) { return ''; }
    };
    const fbp = cookie('_fbp');
    const fbc = cookie('_fbc');
    if (fbp && fbp.length <= 256) out.fbp = fbp;
    if (fbc && fbc.length <= 512) out.fbc = fbc;
    return out;
  }
  function challengeUnavailable() {
    challengeError.textContent = tx('Nie udało się uruchomić ochrony przed spamem.');
    // Komunikat o nieudanej wysyłce tylko wtedy, gdy użytkownik faktycznie wysyła formularz.
    // Przy samym ładowaniu ochrony (przewinięcie, wejście w pole) informujemy, że formularz może nie zadziałać,
    // i podajemy adres e-mail; tego samego tekstu nie wpisujemy drugi raz, żeby czytnik ekranu go nie powtarzał.
    if (!sending && wynikWysylki) return;
    if (sending) say(genericError, true);
    else if (status.textContent.indexOf(preloadError) !== 0) say(preloadError, true);
    statusFromChallenge = true;
  }
  function resetChallenge() {
    challengeErrored = false;
    challengeError.textContent = '';
    latestToken = null;
    if (window.turnstile && widgetId !== undefined) {
      try {
        window.turnstile.reset(widgetId);
      } catch (_) {
        challengeErrored = true;
        notifyTokenWaiters(null);
        challengeUnavailable();
      }
    }
  }
  function renderChallenge() {
    if (widgetId !== undefined) return;
    challengeErrored = false;
    latestToken = null;
    challengeError.textContent = '';
    if (!sending && statusFromChallenge) {
      statusFromChallenge = false;
      status.textContent = '';
    }
    widgetId = window.turnstile.render('#kontakt-challenge', {
      sitekey: form.dataset.sitekey,
      action: 'kontakt-revagy', language: EN ? 'en' : 'pl', appearance: 'interaction-only',
      theme: 'dark', size: 'compact',
      callback: (tok) => {
        challengeErrored = false;
        challengeError.textContent = '';
        if (!sending && statusFromChallenge) {
          statusFromChallenge = false;
          status.textContent = '';
        }
        latestToken = tok || (window.turnstile && widgetId !== undefined ? window.turnstile.getResponse(widgetId) : '') || null;
        notifyTokenWaiters(latestToken);
      },
      'expired-callback': resetChallenge,
      'timeout-callback': resetChallenge,
      'error-callback': () => {
        challengeErrored = true;
        latestToken = null;
        notifyTokenWaiters(null);
        challengeUnavailable();
        return true;
      },
    });
  }
  function loadChallenge() {
    if (window.turnstile && typeof window.turnstile.render === 'function') {
      try {
        renderChallenge();
        loading = Promise.resolve(true);
        return loading;
      } catch (_) {
        loading = null;
        challengeErrored = true;
        latestToken = null;
        notifyTokenWaiters(null);
        challengeUnavailable();
        return Promise.resolve(false);
      }
    }
    if (loading) return loading;
    loading = new Promise((resolve) => {
      let script = (challengeScript && challengeScript.isConnected)
        ? challengeScript
        : document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]');
      if (script && script.dataset.fgState === 'loaded') {
        script.remove();
        if (challengeScript === script) challengeScript = null;
        script = null;
      }
      const reusing = Boolean(script && script.isConnected && script.dataset.fgState !== 'error');
      if (!reusing) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
      }
      challengeScript = script;
      if (!script.dataset.fgState) {
        script.dataset.fgState = 'loading';
        script.addEventListener('load', () => {
          script.dataset.fgState = 'loaded';
          if (window.turnstile && typeof window.turnstile.render === 'function') {
            try { renderChallenge(); } catch (_) { /* obsłuży aktywne lub kolejne wywołanie loadChallenge */ }
          }
        }, { once: true });
        script.addEventListener('error', () => {
          script.dataset.fgState = 'error';
          script.remove();
          if (challengeScript === script) challengeScript = null;
        }, { once: true });
      }
      let finished = false;
      let timer;
      const finish = (ok) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        script.removeEventListener('load', onLoad);
        script.removeEventListener('error', onError);
        if (!ok) {
          loading = null;
          latestToken = null;
          notifyTokenWaiters(null);
          challengeUnavailable();
        }
        resolve(ok);
      };
      const onError = () => {
        script.dataset.fgState = 'error';
        script.remove();
        if (challengeScript === script) challengeScript = null;
        finish(false);
      };
      const onLoad = () => {
        if (finished) return;
        try {
          renderChallenge();
          finish(true);
        } catch (_) { finish(false); }
      };
      timer = setTimeout(() => finish(false), 20000);
      script.addEventListener('error', onError);
      script.addEventListener('load', onLoad);
      if (!reusing) document.head.appendChild(script);
    });
    return loading;
  }
  // Turnstile (~1,7 MB z challenges.cloudflare.com) ładuje się przy pierwszej interakcji z formularzem.
  // Wejście formularza w widok też je uruchamia (także przez kotwicę /#kontakt); tylko formularz w pierwszym ekranie
  // dokumentu (/kontakt.html) czeka na interakcję (#120). Szybkie wysłanie pokrywa waitForToken przy submit.
  form.addEventListener('focusin', loadChallenge);
  form.addEventListener('pointerdown', loadChallenge);
  if ('IntersectionObserver' in window) {
    let pierwszyOdczyt = true;
    const observer = new IntersectionObserver((entries) => {
      const widac = entries.some((entry) => entry.isIntersecting);
      // „Od wejścia” tylko wtedy, gdy formularz leży w pierwszym ekranie dokumentu (/kontakt.html). Wejście przez kotwicę
      // (/#kontakt) przewija do formularza głęboko na stronie, więc Turnstile ładuje się od razu jak dotąd.
      const odWejscia = pierwszyOdczyt && form.getBoundingClientRect().top + window.scrollY < window.innerHeight;
      pierwszyOdczyt = false;
      if (!widac || odWejscia) return;
      observer.disconnect();
      loadChallenge();
    });
    observer.observe(form);
  }

  const errors = {
    name: tx('Podaj imię i nazwisko: od 2 do 120 znaków, w jednym wierszu.'),
    email: tx('Podaj poprawny służbowy adres e-mail, do 254 znaków.'),
    company: tx('Podaj nazwę firmy: do 160 znaków, w jednym wierszu.'),
    phone: tx('Podaj od 6 do 32 znaków: cyfry, spacje, +, nawiasy lub myślnik.'),
    topic: tx('Wybierz temat zapytania.'),
    company_size: tx('Wybierz jedną z podanych wielkości lub „Nie podaję”.'),
    message: tx('Wiadomość może mieć najwyżej 4000 znaków.'),
  };
  function markError(name) {
    if (!hasField(name)) return false;
    fields[name].setAttribute('aria-invalid', 'true');
    document.getElementById(`kontakt-${name}-error`).textContent = errors[name];
    return true;
  }
  function clearError(name) {
    fields[name].setAttribute('aria-invalid', 'false');
    document.getElementById(`kontakt-${name}-error`).textContent = '';
  }
  function focusError() {
    const firstBad = form.querySelector('[aria-invalid="true"]');
    if (firstBad) firstBad.focus();
  }
  function updateCount() {
    document.getElementById('kontakt-message-count').textContent = `${fields.message.value.length} / 4000 ${EN ? 'characters' : 'znaków'}`;
  }
  fields.message.addEventListener('input', updateCount);

  // Wstępne wypełnienie z odnośnika agenta AI (D-081): ?temat=&wielkosc=&proces=. temat i wielkosc tylko z opcji list na
  // stronie (src/config/kontakt.ts), proces jako zwykły tekst w polu wiadomości (value, nigdy HTML), do 500 znaków
  // (PROCES_Z_ODNOSNIKA_MAX). Pola już wypełnione (np. przywrócone przez przeglądarkę) zostają. Formularz nie wysyła się sam.
  {
    const temat = params.get('temat');
    const wielkosc = params.get('wielkosc');
    const proces = params.get('proces');
    if (temat && !fields.topic.value && opcjePola('topic').includes(temat)) fields.topic.value = temat;
    if (wielkosc && !fields.company_size.value && opcjePola('company_size').includes(wielkosc)) fields.company_size.value = wielkosc;
    if (proces && !fields.message.value) {
      // eslint-disable-next-line no-control-regex
      const tekst = Array.from(proces.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim()).slice(0, 500).join('');
      if (tekst) {
        fields.message.value = tekst;
        updateCount();
      }
    }
    // Podpowiedzi są już w polach: znikają z adresu, zanim analytics.js wyśle go do Matomo (#543). Kampania i kotwica zostają.
    if (temat !== null || wielkosc !== null || proces !== null) {
      const adres = new URL(location.href);
      ['temat', 'wielkosc', 'proces'].forEach((n) => adres.searchParams.delete(n));
      try { history.replaceState(history.state, '', adres.pathname + adres.search + adres.hash); } catch (_) { /* adres zostaje */ }
    }
  }
  function invalidFields(body) {
    const invalid = new Set();
    names.filter((n) => n !== 'message').forEach((n) => { if (/[\r\n]/.test(body[n] || '')) invalid.add(n); });
    if (body.name.trim().length < 2 || body.name.length > 120) invalid.add('name');
    if (!body.email || body.email.length > 254 || fields.email.validity.typeMismatch) invalid.add('email');
    if (!body.company.trim() || body.company.length > 160) invalid.add('company');
    const phone = body.phone.trim();
    if (phone && !/^[+0-9 ()-]{6,32}$/.test(phone)) invalid.add('phone');
    // Dozwolone wartości to opcje list na stronie (jedno źródło: src/config/kontakt.ts, #106).
    if (!opcjePola('topic').includes(body.topic)) invalid.add('topic');
    if (body.company_size && !opcjePola('company_size').includes(body.company_size)) invalid.add('company_size');
    if (body.message.length > 4000) invalid.add('message');
    return invalid;
  }
  const fieldValues = () => Object.fromEntries(names.map((name) => [name, fields[name].value]));
  // Poprawione pole traci oznaczenie od razu, bez ponownego „Wyślij”. Nowych błędów w trakcie pisania nie pokazujemy.
  function clearIfFixed(name) {
    if (!hasField(name) || fields[name].getAttribute('aria-invalid') !== 'true') return;
    if (invalidFields(fieldValues()).has(name)) return;
    clearError(name);
    if (!form.querySelector('[aria-invalid="true"]') && status.textContent === tx('Sprawdź zaznaczone pola.')) say('');
  }
  form.addEventListener('input', (event) => { wynikWysylki = false; clearIfFixed(event.target.name); });
  // Odnośnik na stronie może podpowiedzieć temat (data-kontakt-temat) i treść wiadomości (data-kontakt-wiadomosc: wynik
  // kalkulatora #368, pakiet #472). Wyboru i tekstu klienta nie zmieniamy; nietkniętą podpowiedź zastępuje nowsza.
  let podpowiedz = '';
  let podpowiedzianyTemat = '';
  fields.topic.addEventListener('change', () => { podpowiedzianyTemat = ''; });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-kontakt-temat]');
    if (!link) return;
    if ((!fields.topic.value || fields.topic.value === podpowiedzianyTemat) && opcjePola('topic').includes(link.dataset.kontaktTemat)) {
      podpowiedzianyTemat = link.dataset.kontaktTemat;
      fields.topic.value = podpowiedzianyTemat;
      clearIfFixed('topic');
    }
    const wiadomosc = (link.dataset.kontaktWiadomosc || '').slice(0, 500);
    if (wiadomosc && (!fields.message.value.trim() || fields.message.value === podpowiedz)) {
      podpowiedz = wiadomosc;
      fields.message.value = wiadomosc;
      updateCount();
      clearIfFixed('message');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    wynikWysylki = false;
    names.forEach(clearError);
    const body = Object.assign({ schema_version: 'lead.v2' }, firstTouch, fieldValues());
    // Weryfikacja CR/LF następuje przed trim, aby nie ukrywać niepoprawnej treści.
    const invalid = invalidFields(body);
    if (invalid.size) {
      invalid.forEach(markError);
      say(tx('Sprawdź zaznaczone pola.'));
      focusError();
      return;
    }
    body.name = body.name.trim();
    body.email = body.email.trim();
    body.company = body.company.trim();
    body.phone = body.phone.trim();
    // Opcjonalne pola z enumem lub wzorcem pomijamy, gdy są puste.
    if (!body.phone) delete body.phone;
    // „Nie podaję” = brak klucza: bramka niczego nie zapisuje i nie nadpisuje w CRM (#124).
    if (!body.company_size) delete body.company_size;
    body.website = form.elements.namedItem('website').value;
    body.notice_version = form.dataset.noticeVersion;
    const content = JSON.stringify(body);
    if (content !== previousContent) key = null;
    previousContent = content;
    sending = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    form.setAttribute('aria-busy', 'true');
    let timeout;
    try {
      say(tx('Sprawdzamy ochronę przed spamem…'));
      const hadChallengeError = challengeErrored;
      if (!await loadChallenge()) return;
      if (hadChallengeError) resetChallenge();
      let token = latestToken || window.turnstile.getResponse(widgetId);
      if (!token && !challengeErrored) {
        token = (await waitForToken(15000)) || latestToken || window.turnstile.getResponse(widgetId);
      }
      if (!token) {
        if (challengeErrored) challengeUnavailable();
        else {
          challengeError.textContent = tx('Potwierdź, że nie jesteś botem, i wyślij ponownie.');
          say(challengeError.textContent, true);
        }
        return;
      }
      if (token.length > 2048 || /[\r\n]/.test(token)) {
        challengeError.textContent = tx('Potwierdź, że nie jesteś botem, i wyślij ponownie.');
        say(challengeError.textContent);
        return;
      }
      // forms-gateway (forms_gateway/validation.py) wyklucza cf-turnstile-response, t_ms i website z payload_sha256 i odtwarza 202 przed ponownym sprawdzeniem Turnstile.
      body['cf-turnstile-response'] = token;
      body.t_ms = Math.max(0, Date.now() - started);
      if (!key) { key = uuid4(); capi = capiFields(); }
      Object.assign(body, capi);
      const json = JSON.stringify(body);
      if (new TextEncoder().encode(json).length > 16384) { key = null; say(tx('Wiadomość jest za długa.')); return; }
      say(tx('Wysyłanie…'));
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 20000);
      const response = await fetch('/api/kontakt', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: json,
      });
      const data = await response.json().catch(() => ({}));
      const code = response.status;
      wynikWysylki = true;
      if (code === 202 && data && data.ok === true && /^ld_[0-9a-f]{32}$/.test(data.lead_id)) {
        key = null;
        previousContent = null;
        form.reset();
        updateCount();
        resetChallenge();
        say(tx('Dziękujemy, zapytanie dotarło. Odpiszemy w ciągu jednego dnia roboczego. Potwierdzenie wyślemy na podany adres e-mail. Termin rozmowy możesz też wybrać od razu:'));
        // Strona rezerwacji Google (D-082): najpierw zgłoszenie trafia do CRM, potem wybór terminu. Adres jak
        // REZERWACJA_TERMINU w src/config/kontakt.ts; skrypt z public/ nie importuje konfiguracji builda.
        const termin = document.createElement('a');
        termin.href = 'https://calendar.app.google/E5uMoi8Bxre3qy8Y6';
        termin.target = '_blank';
        termin.rel = 'noopener';
        termin.dataset.track = 'Formularz: Wybierz termin';
        termin.textContent = tx('Wybierz termin');
        status.append(' ', termin);
        status.focus();
        const detail = capi && capi.event_id ? { lead_id: data.lead_id, event_id: capi.event_id } : { lead_id: data.lead_id };
        document.dispatchEvent(new CustomEvent('lead:accepted', { detail }));
      } else {
        resetChallenge();
        if (code === 400 && data && data.error === 'validation') {
          const rejected = Array.isArray(data && data.fields) ? data.fields : [];
          rejected.forEach(markError);
          say(rejected.some(hasField) ? tx('Sprawdź zaznaczone pola.') : genericError, !rejected.some(hasField));
          focusError();
        } else if (code === 400 && data && data.error === 'challenge_failed') {
          say(tx('Potwierdź, że nie jesteś botem, i wyślij ponownie.'));
        } else if (code === 409 && data && data.error === 'notice_outdated') {
          // Strona nie zapisuje treści formularza (bez sessionStorage z danymi osobowymi), więc komunikat nie obiecuje jej zachowania (#115).
          say(tx('Odśwież stronę i wyślij ponownie — zaktualizowaliśmy informację o danych. Przed odświeżeniem skopiuj treść wiadomości: po odświeżeniu formularz może być pusty.'));
        } else if (code === 409 && data && data.error === 'idempotency_conflict') {
          key = null;
          say(tx('Wyślij zapytanie ponownie. Wpisana treść została zachowana.'));
        } else if (code === 413) say(tx('Wiadomość jest za długa.'));
        else if (code === 429) say(tx('Za dużo prób. Spróbuj za minutę albo napisz:'), true);
        else say(genericError, true);
        // Na telefonie komunikat leży pod dolną krawędzią ekranu; błędne pole ma pierwszeństwo (#606).
        if (!form.querySelector('[aria-invalid="true"]')) status.focus();
      }
    } catch (_) {
      resetChallenge();
      wynikWysylki = true;
      say(genericError, true);
      status.focus();
    }
    finally {
      clearTimeout(timeout);
      sending = false;
      button.disabled = false;
      button.setAttribute('aria-busy', 'false');
      form.setAttribute('aria-busy', 'false');
    }
  });
})();
