/* REVAGY — treść i pierwsze pokazanie panelu zgód (T-20261229-010, D-114).
   Ten mały skrypt stoi zaraz za <body> i działa przed pierwszym malowaniem: na telefonie i tablecie (do 900 px) przy pierwszej
   wizycie wstawia panel nad paskiem REVAGY, więc strona od początku ma go w układzie i nic później nie przeskakuje.
   Niczego nie mierzy, nie wysyła i nie zapisuje. Decyzje zapisuje i pomiar uruchamia dopiero analytics.js, który
   przejmuje gotowy panel (window.revagyPanel.gora). Gdy analytics.js się nie wczyta (blokada reklam, podgląd PR),
   panel znika, bo jego przyciski nic by nie robiły. */
(() => {
  'use strict';

  const skrypt = document.currentScript;
  const zMeta = Boolean(skrypt) && /^[0-9]{10,20}$/.test(skrypt.dataset.metaPiksel || '');

  /* ---------- teksty ----------
     Wersje językowe (D-103, T-20261221-200): na stronie z <html lang="en"> teksty po angielsku. Logika, kategorie, stany
     domyślne, klucze zapisu i zdarzenia są te same; bt() zwraca tekst polski, gdy strona jest polska. */
  const EN = document.documentElement.lang === 'en';
  const TEKSTY_EN = {
    tytul: 'Privacy and measurement',
    wstep: 'With your consent we turn on statistics (Matomo, Microsoft Clarity) and Meta ad measurement. ',
    polityka: 'Privacy policy',
    analityka: 'Visit statistics',
    marketing: 'Meta ad measurement',
    nie: 'Reject',
    tak: 'I agree',
    ustawienia: 'Settings',
    tytulUstawien: 'Privacy settings',
    wstepUstawien: 'Tick what you agree to. An empty box means no consent. ',
    zapisz: 'Save my choice',
    wroc: 'Back',
    szczegoly: 'Details',
    zwin: 'Hide',
    tytulStatystyk: 'Visit statistics',
    wstepStatystyk: 'With your consent we record which sections you view, what you click and for how long, together with your IP address and browser details. We keep statistics on our own server (Matomo) and in Microsoft Clarity. ',
    opisAnalityka: 'We record which sections you view, what you click and for how long, together with your IP address and browser details. We keep statistics on our own server (Matomo) and in Microsoft Clarity.',
    opisMarketing: 'We start the Meta pixel (Facebook, Instagram) and Conversions API. Meta receives information about page views and a submitted form (with a SHA-256 hash of your email and phone, without the message content), your IP address, browser details and identifiers from the _fbp and _fbc cookies, so we can measure the effectiveness of our ads. Meta may process this data in the USA.',
  };
  const bt = (klucz, pl) => (EN ? TEKSTY_EN[klucz] : pl);
  const OPISY = {
    analityka: bt('opisAnalityka', 'Zapisujemy, które sekcje oglądasz, w co klikasz i jak długo, razem z adresem IP i danymi przeglądarki. Statystyki prowadzimy na własnym serwerze (Matomo) i w narzędziu Microsoft Clarity.'),
    marketing: bt('opisMarketing', 'Uruchamiamy piksel Meta (Facebook, Instagram) i Conversions API. Meta dostaje informację o odsłonach stron i wysłanym formularzu (ze skrótem SHA-256 e-maila i telefonu, bez treści wiadomości), adres IP, dane przeglądarki i identyfikatory z ciasteczek _fbp i _fbc, żeby mierzyć skuteczność naszych reklam. Meta może przetwarzać te dane w USA.'),
  };
  const polityka = `<a href="${EN ? '/en/privacy-policy.html' : '/polityka-prywatnosci.html'}">${bt('polityka', 'Polityka prywatności')}</a>`;

  function opcja(nazwa, etykieta, zaznaczona) {
    return `
        <div class="consent-opcja">
          <label><input type="checkbox" data-zgoda-pole="${nazwa}"${zaznaczona ? ' checked' : ''}> ${etykieta}</label>
          <button type="button" class="link-btn" data-zgoda-szczegoly aria-expanded="false" aria-controls="consent-opis-${nazwa}">${bt('szczegoly', 'Szczegóły')}</button>
          <p id="consent-opis-${nazwa}" hidden>${OPISY[nazwa]}</p>
        </div>`;
  }
  const ODRZUCAM = `<button type="button" class="btn btn-light" data-consent="nie">${bt('nie', 'Odrzucam')}</button>`;
  const ZGADZAM_SIE = `<button type="button" class="btn btn-light" data-consent="tak">${bt('tak', 'Zgadzam się')}</button>`;

  /** Treść panelu. Widok „glowny”: na co jest zgoda i dwa równe przyciski. Widok „ustawienia”: osobny wybór dla statystyk
      i reklam (pola pokazują `teraz`). Bez piksela Meta jest jedna zgoda, więc nie ma ustawień. */
  function tresc(widok, teraz) {
    if (!zMeta) return `
      <h2 id="consent-title">${bt('tytulStatystyk', 'Statystyki odwiedzin')}</h2>
      <p>${bt('wstepStatystyk', 'Za Twoją zgodą zapisujemy, które sekcje oglądasz, w co klikasz i jak długo, razem z adresem IP i danymi przeglądarki. Statystyki prowadzimy na własnym serwerze (Matomo) i w narzędziu Microsoft Clarity. ')}${polityka}</p>
      <div class="consent-actions">${ODRZUCAM}${ZGADZAM_SIE}</div>`;
    if (widok === 'ustawienia') return `
      <h2 id="consent-title">${bt('tytulUstawien', 'Ustawienia prywatności')}</h2>
      <p>${bt('wstepUstawien', 'Zaznacz, na co się zgadzasz. Puste pole oznacza brak zgody. ')}${polityka}</p>
      <div class="consent-opcje">${opcja('analityka', bt('analityka', 'Statystyki odwiedzin'), teraz.analityka)}${opcja('marketing', bt('marketing', 'Pomiar reklam Meta'), teraz.marketing)}
      </div>
      <div class="consent-actions">${ODRZUCAM}<button type="button" class="btn btn-light" data-consent-zapisz>${bt('zapisz', 'Zapisz mój wybór')}</button></div>
      <button type="button" class="link-btn consent-widok" data-consent-widok="glowny">${bt('wroc', 'Wróć')}</button>`;
    return `
      <h2 id="consent-title">${bt('tytul', 'Prywatność i pomiar')}</h2>
      <p>${bt('wstep', 'Za Twoją zgodą włączamy statystyki (Matomo, Microsoft Clarity) i pomiar reklam Meta. ')}${polityka}</p>
      <div class="consent-actions">${ODRZUCAM}${ZGADZAM_SIE}</div>
      <button type="button" class="link-btn consent-widok" data-consent-widok="ustawienia">${bt('ustawienia', 'Ustawienia')}</button>`;
  }

  function utworz(widok, teraz) {
    const el = document.createElement('section');
    el.className = 'consent';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-labelledby', 'consent-title');
    el.tabIndex = -1;
    el.dataset.widok = widok;
    el.innerHTML = tresc(widok, teraz);
    return el;
  }

  /* ---------- ważność decyzji (#94) ----------
     Klucz revagy-zgoda-meta trzyma wersję tekstu panelu i datę decyzji: po 12 miesiącach albo po zmianie wersji panel pyta
     ponownie. Decyzja sprzed tego klucza (bez daty) jest ważna; dzisiejszą datę dopisuje analytics.js. */
  const ZGODA_META = 'revagy-zgoda-meta';
  const ZGODA_WERSJA = '2026-12';
  const ZGODA_WAZNOSC_DNI = 365;
  const dzis = () => new Date().toISOString().slice(0, 10);
  const czytaj = (k) => { try { return localStorage.getItem(k); } catch (err) { return null; } };
  function wazna() {
    const raw = czytaj(ZGODA_META);
    if (!raw) return true;
    try {
      const m = JSON.parse(raw);
      const wiek = (Date.parse(dzis()) - Date.parse(m.data)) / 864e5;
      return m.wersja === ZGODA_WERSJA && Number.isFinite(wiek) && wiek >= 0 && wiek <= ZGODA_WAZNOSC_DNI;
    } catch (err) { return false; }
  }

  const panel = {
    zMeta, bt, tresc, utworz, wazna,
    maDate: () => Boolean(czytaj(ZGODA_META)),
    zapiszDate: () => { try { localStorage.setItem(ZGODA_META, JSON.stringify({ wersja: ZGODA_WERSJA, data: dzis() })); } catch (err) { /* tryb prywatny */ } },
    gora: null, // panel wstawiony nad paskiem, zanim przejmie go analytics.js
    klik: null, // przycisk naciśnięty przed przejęciem: analytics.js wykona go zaraz po starcie
  };
  window.revagyPanel = panel;

  /* ---------- pierwsza wizyta na telefonie i tablecie ---------- */
  const brakDecyzji = !wazna() || !czytaj('revagy-zgoda-analityka') || (zMeta && !czytaj('revagy-zgoda-marketing'));
  if (!skrypt || !brakDecyzji || !window.matchMedia('(max-width: 900px)').matches) return;
  panel.gora = utworz('glowny', { analityka: false, marketing: false });
  panel.gora.classList.add('consent-gora');
  const zapamietaj = (e) => { panel.klik = e.target.closest('button') || panel.klik; };
  panel.gora.addEventListener('click', zapamietaj);
  panel.przejmij = () => { const el = panel.gora; panel.gora = null; if (el) el.removeEventListener('click', zapamietaj); return el; };
  skrypt.parentNode.insertBefore(panel.gora, skrypt.nextSibling);
  document.addEventListener('DOMContentLoaded', () => { if (panel.gora) panel.przejmij().remove(); });
})();
