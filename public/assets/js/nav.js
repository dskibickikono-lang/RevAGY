/* REVAGY — nawigacja główna (T-053, D-064), wspólna dla wszystkich stron. Bez zależności, składnia ES2018.
   Komputer (od 1021 px), wzorzec W3C Disclosure Navigation:
   - klawiatura i klik wystarczają: Tab po pasku nie otwiera paneli, Enter / Spacja / klik przełącza panel;
   - mysz: podgląd po najechaniu (100 ms), przejście na sąsiednią grupę od razu i bez animacji (bez pustej klatki),
     zamknięcie po wyjściu (120 ms) tylko dla podglądu bez fokusu klawiatury w środku; mostek nad szczeliną daje CSS;
   - klik w przycisk z podglądem przypina panel, ponowny klik zamyka; najechanie nie podmienia panelu przypiętego ani
     sfokusowanego; Escape zamyka i oddaje fokus przyciskowi (bez ponownego podglądu do wyjścia kursora);
   - klik poza menu albo wybór odnośnika zamyka panel; otwarty jest najwyżej jeden panel.
   Telefon i tablet (do 1020 px): pełnoekranowa nakładka modalna (role="dialog", aria-modal="true", aria-label),
   inert na całym tle (także skip link i baner zgody dodany później), focus trap, blokada przewijania tła
   z przywróceniem scrollY, rozwinięta grupa bieżącej strony. Zamykają ją: „Zamknij”, Escape (fokus wraca na „Menu”),
   kotwica na tej samej stronie (najpierw odblokowanie, potem przewinięcie), szerokość od 1021 px, Wstecz i bfcache.
   Fokus ustawiany z preventScroll: przyklejony pasek przy focus() przewijałby stronę do swojego miejsca w układzie.
   Bez tego skryptu działa wariant awaryjny z HTML i CSS: popover z popovertarget oraz :hover / :focus-within. */
(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menu = document.getElementById('menu-glowne');
  if (!header || !menu) return;
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const naKomputerze = window.matchMedia('(min-width: 1021px)');
  const przyciskMenu = header.querySelector('.menu-toggle');
  const przyciskZamknij = menu.querySelector('.menu-zamknij');
  const maPopover = typeof menu.showPopover === 'function';

  /* ---------- przejęcie sterowania od wariantu bez JS ---------- */
  header.classList.add('nav-js');
  if (maPopover) {
    if (menu.matches(':popover-open')) menu.hidePopover();
    menu.setAttribute('popover', 'manual');
  } else {
    menu.removeAttribute('popover');
  }
  [przyciskMenu, przyciskZamknij].forEach((b) => {
    if (!b) return;
    b.removeAttribute('popovertarget');
    b.removeAttribute('popovertargetaction');
  });
  if (przyciskMenu) przyciskMenu.setAttribute('aria-expanded', 'false');

  /* ---------- pasek po przewinięciu ---------- */
  const naPrzewiniecie = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  // Odczyt w najbliższej klatce, a nie w trakcie skryptu (bez wymuszonego układu w zadaniu startowym, T-045).
  requestAnimationFrame(naPrzewiniecie);
  window.addEventListener('scroll', naPrzewiniecie, { passive: true });

  /* ---------- komputer: panele grup ---------- */
  const grupy = $$('.nav-item', menu).map((item) => ({
    item,
    btn: item.querySelector('.nav-link'),
    panel: item.querySelector('.nav-panel'),
    linki: $$('.nav-panel a[href]', item),
  }));
  // Stan przełącznika istnieje dopiero ze skryptem: SSR nie wypisuje aria-expanded / aria-controls na przyciskach grup,
  // bo bez JS panele są widoczne (nakładka, :hover / :focus-within) i „zwinięte” byłoby fałszywe (#77, WCAG 4.1.2).
  grupy.forEach((g) => {
    g.btn.setAttribute('aria-expanded', 'false');
    if (g.panel && g.panel.id) g.btn.setAttribute('aria-controls', g.panel.id);
  });
  let otwarta = null;
  let przypieta = false;
  let wyciszona = null;
  let timerOtwarcia = 0;
  let timerZamkniecia = 0;

  const ustawTabPanelu = (g, otw) => {
    // Zamknięty panel natychmiast wykluczony z kolejności Tab (nawet w trakcie animacji wygaszania opacity),
    // bez dokładania atrybutu inert, który jest zarezerwowany wyłącznie dla tła nakładki modalnej.
    g.linki.forEach((a) => (otw ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
  };
  const ustawGrupe = (g, otw) => {
    g.item.classList.toggle('is-open', otw);
    g.btn.setAttribute('aria-expanded', String(otw));
    ustawTabPanelu(g, otw);
  };
  grupy.forEach((g) => ustawTabPanelu(g, false));
  const fokusW = (g) => g.item.contains(document.activeElement);
  const bezAnimacji = () => {
    header.classList.add('nav-bez-animacji');
    requestAnimationFrame(() => requestAnimationFrame(() => header.classList.remove('nav-bez-animacji')));
  };
  function otworzPanel(g, przypnij, natychmiast) {
    clearTimeout(timerOtwarcia);
    clearTimeout(timerZamkniecia);
    if (otwarta && otwarta !== g) {
      if (natychmiast) bezAnimacji();
      ustawGrupe(otwarta, false);
    }
    otwarta = g;
    przypieta = przypnij;
    ustawGrupe(g, true);
  }
  function zamknijPanel() {
    clearTimeout(timerOtwarcia);
    clearTimeout(timerZamkniecia);
    if (otwarta) ustawGrupe(otwarta, false);
    otwarta = null;
    przypieta = false;
  }

  grupy.forEach((g) => {
    g.item.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !naKomputerze.matches || wyciszona === g) return;
      clearTimeout(timerZamkniecia);
      if (otwarta === g) return;
      if (otwarta) {
        if (przypieta || fokusW(otwarta)) return;
        otworzPanel(g, false, true);
        return;
      }
      clearTimeout(timerOtwarcia);
      timerOtwarcia = setTimeout(() => otworzPanel(g, false, false), 100);
    });
    g.item.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (wyciszona === g) wyciszona = null;
      clearTimeout(timerOtwarcia);
      if (otwarta !== g || przypieta || fokusW(g)) return;
      timerZamkniecia = setTimeout(() => {
        if (otwarta === g && !przypieta && !fokusW(g)) zamknijPanel();
      }, 120);
    });
    g.btn.addEventListener('click', (e) => {
      if (!naKomputerze.matches) {
        ustawGrupe(g, !g.item.classList.contains('is-open'));
        return;
      }
      wyciszona = null;
      const zKlawiatury = e.detail === 0;
      if (otwarta === g) {
        if (!przypieta && !zKlawiatury) {
          przypieta = true;
          clearTimeout(timerZamkniecia);
          return;
        }
        zamknijPanel();
        return;
      }
      otworzPanel(g, true, Boolean(otwarta));
    });
    g.item.addEventListener('focusout', (e) => {
      if (!naKomputerze.matches || otwarta !== g) return;
      if (e.relatedTarget && !g.item.contains(e.relatedTarget)) zamknijPanel();
    });
  });

  document.addEventListener('click', (e) => {
    if (!otwarta || !naKomputerze.matches) return;
    const cel = e.target;
    if (!(cel && cel.closest && cel.closest('.main-nav'))) zamknijPanel();
  });

  /* ---------- telefon i tablet: nakładka modalna ---------- */
  let nakladka = false;
  let zapisaneY = 0;
  let uspione = [];
  let obserwator = null;
  const uspij = (el) => {
    if (el.nodeType !== 1 || el.tagName === 'SCRIPT' || el.inert) return;
    el.inert = true;
    uspione.push(el);
  };
  const tlo = () => Array.from(document.body.children).filter((el) => el !== header)
    .concat(Array.from(menu.parentElement.children).filter((el) => el !== menu));
  const widoczne = () => $$('a[href], button:not([disabled])', menu).filter((x) => x.getClientRects().length);

  function otworzNakladke() {
    if (nakladka || naKomputerze.matches) return;
    nakladka = true;
    zapisaneY = window.scrollY;
    document.documentElement.classList.add('menu-zablokowane');
    header.classList.add('menu-open');
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', 'Menu główne');
    menu.classList.add('is-open');
    if (maPopover && !menu.matches(':popover-open')) menu.showPopover();
    const biezaca = grupy.filter((g) => g.btn.classList.contains('jest-aktywna'));
    grupy.forEach((g) => ustawGrupe(g, biezaca.length ? biezaca.includes(g) : g === grupy[0]));
    tlo().forEach(uspij);
    // Baner zgody (analytics.js) i inne elementy dodane do <body> przy otwartym menu też trafiają do tła.
    if ('MutationObserver' in window) {
      obserwator = new MutationObserver((zmiany) => zmiany.forEach((z) => Array.from(z.addedNodes).forEach(uspij)));
      obserwator.observe(document.body, { childList: true });
    }
    przyciskMenu.setAttribute('aria-expanded', 'true');
    przyciskMenu.setAttribute('aria-label', 'Zamknij menu');
    if (przyciskZamknij) przyciskZamknij.focus({ preventScroll: true });
  }

  function zamknijNakladke(fokus) {
    if (!nakladka) return;
    nakladka = false;
    if (obserwator) { obserwator.disconnect(); obserwator = null; }
    uspione.forEach((el) => { el.inert = false; });
    uspione = [];
    menu.classList.remove('is-open');
    if (maPopover && menu.matches(':popover-open')) menu.hidePopover();
    ['role', 'aria-modal', 'aria-label'].forEach((a) => menu.removeAttribute(a));
    header.classList.remove('menu-open');
    document.documentElement.classList.remove('menu-zablokowane');
    if (Math.abs(window.scrollY - zapisaneY) > 1) window.scrollTo({ top: zapisaneY, behavior: 'instant' });
    grupy.forEach((g) => ustawGrupe(g, false));
    przyciskMenu.setAttribute('aria-expanded', 'false');
    przyciskMenu.setAttribute('aria-label', 'Otwórz menu');
    if (fokus === 'przycisk') {
      przyciskMenu.focus({ preventScroll: true });
    } else if (fokus === 'widoczny') {
      const cel = header.querySelector('.main-nav .nav-link.jest-aktywna') || header.querySelector('.main-nav .nav-link');
      if (cel) cel.focus({ preventScroll: true });
    }
  }

  // Przy otwartej nakładce przycisk menu jest w tle (tlo() nadaje inert całemu .header-actions), więc klik zawsze
  // otwiera; zamyka przycisk „Zamknij” w panelu albo Escape. aria-expanded/aria-label przycisku zostają dla stanu po zamknięciu (#115).
  if (przyciskMenu) przyciskMenu.addEventListener('click', () => otworzNakladke());
  if (przyciskZamknij) przyciskZamknij.addEventListener('click', () => zamknijNakladke('przycisk'));

  menu.addEventListener('click', (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (nakladka) {
      // Kotwica na tej samej stronie (np. /#kalkulator na stronie głównej): najpierw zdjęcie inert i odblokowanie
      // przewijania, potem domyślne przejście przeglądarki do sekcji (scroll-padding-top odsłania ją pod paskiem).
      const u = new URL(a.href, location.href);
      if (u.pathname === location.pathname && u.hash) zamknijNakladke(null);
    } else if (otwarta) {
      zamknijPanel();
    }
  });

  // Focus trap: Tab i Shift+Tab krążą wyłącznie w nakładce.
  menu.addEventListener('keydown', (e) => {
    if (!nakladka || e.key !== 'Tab') return;
    const f = widoczne();
    if (!f.length) return;
    const pierwszy = f[0];
    const ostatni = f[f.length - 1];
    if (e.shiftKey && document.activeElement === pierwszy) { e.preventDefault(); ostatni.focus({ preventScroll: true }); }
    else if (!e.shiftKey && document.activeElement === ostatni) { e.preventDefault(); pierwszy.focus({ preventScroll: true }); }
  });
  document.addEventListener('focusin', (e) => {
    if (nakladka && !menu.contains(e.target) && przyciskZamknij) przyciskZamknij.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (nakladka) {
      e.preventDefault();
      zamknijNakladke('przycisk');
      return;
    }
    if (otwarta) {
      const g = otwarta;
      zamknijPanel();
      // Wyciszenie podglądu tylko dla kursora, który już jest nad grupą (#76); inaczej pierwsze najechanie ginęło.
      wyciszona = g.item.matches(':hover') ? g : null;
      g.btn.focus({ preventScroll: true });
    }
  });

  const naZmianeSzerokosci = (e) => {
    if (e.matches) zamknijNakladke('widoczny');
    zamknijPanel();
  };
  if (naKomputerze.addEventListener) naKomputerze.addEventListener('change', naZmianeSzerokosci);
  else if (naKomputerze.addListener) naKomputerze.addListener(naZmianeSzerokosci);

  // Wstecz, zmiana kotwicy i powrót z bfcache: bez otwartej nakładki i bez inert w tle.
  window.addEventListener('popstate', () => zamknijNakladke(null));
  window.addEventListener('hashchange', () => zamknijNakladke(null));
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    zamknijNakladke(null);
    zamknijPanel();
  });
})();
