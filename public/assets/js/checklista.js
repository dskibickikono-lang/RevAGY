/* REVAGY — zapis na checklistę (PAK2-009), kontrakt lead.v2 + lead_magnet. Dane pól nie trafiają do analityki ani logów.
   Konsultacja (kontakt.js, /api/kontakt) pozostaje bez zmian. Pierwsze wejście (UTM) z tego samego klucza sessionStorage co kontakt.js. */
(() => {
  'use strict';
  const form = document.getElementById('checklista-form');
  if (!form) return;
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('[type="submit"]');
  if (!status || !button) return;
  if (!window.fetch || !window.crypto || !window.AbortController || typeof window.TextEncoder !== 'function' || typeof Object.fromEntries !== 'function') {
    status.textContent = 'Ta przeglądarka nie może wysłać formularza. Napisz: kontakt@revagy.pl';
    return;
  }
  button.disabled = false;
  const names = ['name', 'email', 'company'];
  const fields = Object.fromEntries(names.map((n) => [n, form.elements.namedItem(n)]));
  const consent = form.elements.namedItem('marketing_consent');
  const errors = {
    name: 'Podaj imię: od 2 do 120 znaków, w jednym wierszu.',
    email: 'Podaj poprawny służbowy adres e-mail, do 254 znaków.',
    company: 'Podaj nazwę firmy: do 160 znaków, w jednym wierszu.',
  };
  const genericError = 'Nie udało się wysłać. Spróbuj ponownie albo napisz: kontakt@revagy.pl';
  const started = Date.now();
  let key = null;
  let previousContent = null;
  let sending = false;
  let widgetId;
  let latestToken = null;
  const waiters = new Set();

  const touchNames = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'referrer', 'landing_path'];
  const singleLine = (v, max) => String(v || '').replace(/[\r\n]/g, '').slice(0, max);
  const cleanTouch = (d) => Object.fromEntries(touchNames.filter((n) => Boolean(d && typeof d[n] === 'string'))
    .map((n) => [n, singleLine(d[n], n.startsWith('utm_') ? 100 : 300)]));
  const params = new URLSearchParams(location.search);
  let firstTouch = cleanTouch(Object.assign({}, Object.fromEntries(params), { referrer: document.referrer, landing_path: location.pathname }));
  try {
    const saved = sessionStorage.getItem('fg_first_touch');
    if (saved) firstTouch = cleanTouch(JSON.parse(saved));
    else sessionStorage.setItem('fg_first_touch', JSON.stringify(firstTouch));
  } catch (_) { /* zablokowana pamięć: zostają dane bieżącego wejścia */ }

  function uuid4() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  function say(t) { status.textContent = t; }
  function challengeMsg(t) { document.getElementById('checklista-challenge-error').textContent = t; }
  function notify(v) { Array.from(waiters).forEach((w) => w(v)); waiters.clear(); }
  function waitForToken(ms) {
    if (latestToken) return Promise.resolve(latestToken);
    return new Promise((resolve) => {
      const t = setTimeout(() => { waiters.delete(w); resolve(null); }, ms);
      const w = (v) => { clearTimeout(t); resolve(v || null); };
      waiters.add(w);
    });
  }
  function renderChallenge() {
    if (widgetId !== undefined) return;
    widgetId = window.turnstile.render('#checklista-challenge', {
      sitekey: form.dataset.sitekey, action: 'checklista-revagy', language: 'pl', appearance: 'interaction-only', theme: 'dark', size: 'compact',
      callback: (tok) => { latestToken = tok || null; challengeMsg(''); notify(latestToken); },
      'expired-callback': resetChallenge, 'timeout-callback': resetChallenge,
      'error-callback': () => { latestToken = null; notify(null); challengeMsg('Nie udało się uruchomić ochrony przed spamem.'); return true; },
    });
  }
  function resetChallenge() {
    latestToken = null;
    if (window.turnstile && widgetId !== undefined) { try { window.turnstile.reset(widgetId); } catch (_) { /* kolejna próba przy wysyłce */ } }
  }
  let loading = null;
  function loadChallenge() {
    if (window.turnstile && typeof window.turnstile.render === 'function') { renderChallenge(); return Promise.resolve(true); }
    if (loading) return loading;
    loading = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      const timer = setTimeout(() => { loading = null; resolve(false); }, 20000);
      s.addEventListener('load', () => { clearTimeout(timer); try { renderChallenge(); resolve(true); } catch (_) { loading = null; resolve(false); } });
      s.addEventListener('error', () => { clearTimeout(timer); s.remove(); loading = null; resolve(false); });
      document.head.appendChild(s);
    });
    return loading;
  }
  form.addEventListener('focusin', loadChallenge);
  form.addEventListener('pointerdown', loadChallenge);

  function clearErrors() {
    names.forEach((n) => { fields[n].setAttribute('aria-invalid', 'false'); document.getElementById(`checklista-${n}-error`).textContent = ''; });
  }
  function markError(n) {
    if (!fields[n]) return;
    fields[n].setAttribute('aria-invalid', 'true');
    document.getElementById(`checklista-${n}-error`).textContent = errors[n];
  }
  function validate(b) {
    const bad = new Set();
    names.forEach((n) => { if (/[\r\n]/.test(b[n] || '')) bad.add(n); });
    if (b.name.trim().length < 2 || b.name.length > 120) bad.add('name');
    if (!b.email || b.email.length > 254 || fields.email.validity.typeMismatch) bad.add('email');
    if (!b.company.trim() || b.company.length > 160) bad.add('company');
    bad.forEach(markError);
    return bad.size === 0;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    clearErrors();
    const body = Object.assign({ schema_version: 'lead.v2', lead_magnet: form.dataset.leadMagnet }, firstTouch);
    names.forEach((n) => { body[n] = fields[n].value; });
    if (!validate(body)) {
      say('Sprawdź zaznaczone pola.');
      const bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }
    body.name = body.name.trim(); body.email = body.email.trim(); body.company = body.company.trim();
    // Zgoda marketingowa: zawsze jawna wartość logiczna, niezależna od pobrania PDF-u (domyślnie false).
    body.marketing_consent = Boolean(consent && consent.checked && form.dataset.marketingClauseVersion);
    if (body.marketing_consent) body.marketing_clause_version = form.dataset.marketingClauseVersion;
    body.website = form.elements.namedItem('website').value;
    body.notice_version = form.dataset.noticeVersion;
    // Ten sam klucz dla tej samej treści (ponowienie); zmiana treści albo zgody = nowy klucz.
    const content = JSON.stringify(body);
    if (content !== previousContent) key = null;
    previousContent = content;
    sending = true; button.disabled = true; button.setAttribute('aria-busy', 'true');
    let timeout;
    try {
      say('Sprawdzamy ochronę przed spamem…');
      if (!await loadChallenge()) { challengeMsg('Nie udało się uruchomić ochrony przed spamem.'); say(genericError); return; }
      let token = latestToken || window.turnstile.getResponse(widgetId);
      if (!token) token = (await waitForToken(15000)) || latestToken || window.turnstile.getResponse(widgetId);
      if (!token) { challengeMsg('Potwierdź, że nie jesteś botem, i wyślij ponownie.'); say('Potwierdź, że nie jesteś botem, i wyślij ponownie.'); return; }
      body['cf-turnstile-response'] = token;
      body.t_ms = Math.max(0, Date.now() - started);
      if (!key) key = uuid4();
      say('Wysyłanie…');
      const controller = new AbortController();
      timeout = setTimeout(() => controller.abort(), 20000);
      const response = await fetch(form.dataset.endpoint, {
        method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      const code = response.status;
      if (code === 202 && data && data.ok === true && /^ld_[0-9a-f]{32}$/.test(data.lead_id)) {
        key = null; previousContent = null;
        form.reset(); resetChallenge();
        say('Dziękujemy. Przyjęliśmy zgłoszenie. Checklista powinna dotrzeć na podany adres w ciągu kilku minut. Jeśli jej nie widzisz, sprawdź folder ze spamem.');
        status.focus();
        // Przyjęcie zgłoszenia, nie potwierdzona dostawa: dostawę potwierdza dopiero zdarzenie po stronie serwera.
        document.dispatchEvent(new CustomEvent('lead:accepted', { detail: { lead_id: data.lead_id, lead_magnet: body.lead_magnet } }));
      } else {
        resetChallenge();
        if (code === 400 && data && data.error === 'validation') {
          (Array.isArray(data.fields) ? data.fields : []).forEach(markError);
          say('Sprawdź zaznaczone pola.');
        } else if (code === 400 && data && data.error === 'challenge_failed') say('Potwierdź, że nie jesteś botem, i wyślij ponownie.');
        else if (code === 409 && data && (data.error === 'notice_outdated' || data.error === 'clause_outdated')) say('Odśwież stronę i wyślij ponownie: zaktualizowaliśmy informację o danych.');
        else if (code === 409 && data && data.error === 'idempotency_conflict') { key = null; say('Wyślij formularz ponownie.'); }
        else if (code === 429) say('Za dużo prób. Spróbuj za minutę.');
        else say(genericError);
      }
    } catch (_) {
      resetChallenge();
      say(genericError);
    } finally {
      clearTimeout(timeout);
      sending = false; button.disabled = false; button.setAttribute('aria-busy', 'false');
    }
  });
})();
