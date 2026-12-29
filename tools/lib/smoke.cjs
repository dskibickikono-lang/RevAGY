'use strict';
/* Logika testu dymnego, którą da się sprawdzić bez przeglądarki.
   Funkcje z przyrostkiem „WPrzegladarce” są przekazywane do page.evaluate(): muszą być samowystarczalne. */

/** Wysokości nagłówka, każdej sekcji `main > section` i stopki. Uruchamiane w przeglądarce. */
function zmierzWysokosciWPrzegladarce() {
  const out = [];
  const add = (klucz, el) => out.push({ klucz, wysokosc: Math.round(el.getBoundingClientRect().height * 100) / 100 });
  const header = document.querySelector('body > header');
  if (header) add('header', header);
  document.querySelectorAll('main > section').forEach((s, i) => add(s.id ? `#${s.id}` : `main > section:nth-of-type(${i + 1})`, s));
  const footer = document.querySelector('body > footer');
  if (footer) add('footer', footer);
  return out;
}

/**
 * Porównuje wysokości bazy i bieżącej strony.
 * @param {{klucz:string, wysokosc:number}[]} baza
 * @param {{klucz:string, wysokosc:number}[]} biezaca
 * @param {string[]} pominiete selektory z geometria.sekcje
 * @returns {{ problemy: string[], pominiete: string[] }}
 */
function porownajWysokosci(baza, biezaca, pominiete = []) {
  const problemy = [];
  const pom = [];
  // Sekcja zadeklarowana w geometria.sekcje może być nowa (jest teraz, nie było jej w bazie) albo usunięta:
  // porównujemy kolejność pozostałych sekcji.
  const kb = baza.map((x) => x.klucz).filter((k) => !pominiete.includes(k));
  const kc = biezaca.map((x) => x.klucz).filter((k) => !pominiete.includes(k));
  if (kb.join('|') !== kc.join('|')) {
    problemy.push(`inna lista sekcji: baza [${kb.join(', ')}], teraz [${kc.join(', ')}]`);
  }
  const mapa = new Map(biezaca.map((x) => [x.klucz, x.wysokosc]));
  for (const { klucz, wysokosc } of baza) {
    if (!mapa.has(klucz)) continue;
    if (pominiete.includes(klucz)) { pom.push(klucz); continue; }
    const teraz = mapa.get(klucz);
    if (teraz !== wysokosc) problemy.push(`${klucz}: ${wysokosc} px w bazie, ${teraz} px teraz (różnica ${Math.round((teraz - wysokosc) * 100) / 100} px)`);
  }
  return { problemy, pominiete: pom };
}

/** Wyliczone kolory, kroje i rozmiary pisma na wyrenderowanych elementach. Uruchamiane w przeglądarce. */
function zbierzStyleWPrzegladarce() {
  const kolory = new Set();
  const kroje = new Set();
  const rozmiary = new Set();
  for (const el of document.querySelectorAll('body, body *')) {
    if (!el.getClientRects().length) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    kolory.add(cs.backgroundColor);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const w = parseFloat(cs[`border${side}Width`]);
      const st = cs[`border${side}Style`];
      if (w > 0 && st !== 'none' && st !== 'hidden') kolory.add(cs[`border${side}Color`]);
    }
    const maTekst = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (maTekst) {
      kolory.add(cs.color);
      kroje.add(cs.fontFamily);
      rozmiary.add(cs.fontSize);
    }
  }
  return { kolory: [...kolory], kroje: [...kroje], rozmiary: [...rozmiary] };
}

/** Czego ze stylów podstrony nie ma w żadnej stronie wzorcowej. */
function roznicaStylow(wzorce, strona) {
  const out = {};
  for (const k of ['kolory', 'kroje', 'rozmiary']) {
    const ref = new Set(wzorce.flatMap((w) => w[k] || []));
    out[k] = (strona[k] || []).filter((v) => !ref.has(v));
  }
  return out;
}

/** Odnośniki nagłówka i stopki do sekcji strony głównej mają kanoniczną postać /#sekcja (T-053, D-064: działa też
    na zagnieżdżonym adresie 404), a sekcja musi istnieć na stronie głównej. */
function sprawdzMenuHref(hrefs, idsStronyGlownej) {
  const problemy = [];
  const ids = new Set(idsStronyGlownej);
  let doSekcji = 0;
  for (const h of hrefs) {
    if (h === null || h === undefined) continue;
    if (!h.includes('#')) continue;
    const m = /^\/#([A-Za-z][\w-]*)$/.exec(h);
    if (!m) { problemy.push(`odnośnik „${h}” zamiast /#sekcja`); continue; }
    doSekcji++;
    if (!ids.has(m[1])) problemy.push(`odnośnik „${h}” prowadzi do sekcji, której nie ma na stronie głównej`);
  }
  if (!doSekcji) problemy.push('menu nie ma żadnego odnośnika /#sekcja');
  return problemy;
}

/**
 * Ocena obecności ramki filmu na podstronie według wpisu w tools/podstrony.json.
 * @param {string|null|undefined} film pole "film" wpisu: nazwa miejsca na film albo null (strona bez filmu)
 * @param {object|null} ramka wynik pomiaru ramki .film w przeglądarce albo null, gdy jej nie ma
 * @returns {{ nazwa: string, ok: boolean, detail: string, dalej: boolean }} dalej: czy sprawdzać proporcje i stan ramki
 */
function ocenRamkeFilmu(film, ramka) {
  if (film === null) {
    return ramka
      ? { nazwa: 'strona bez filmu ("film": null) nie ma ramki .film', ok: false, detail: 'jest .film', dalej: false }
      : { nazwa: 'strona bez filmu ("film": null) nie ma ramki .film', ok: true, detail: '', dalej: false };
  }
  return ramka
    ? { nazwa: 'jest ramka .film', ok: true, detail: '', dalej: true }
    : { nazwa: 'jest ramka .film', ok: false, detail: 'brak .film', dalej: false };
}

const proporcje16x9 = (w, h, tol = 1) => Number.isFinite(w) && Number.isFinite(h) && w > 0 && Math.abs((w * 9) / 16 - h) <= tol;

const nazwaZrzutu = (plik, szerokosc) => `${plik === '/' || plik === 'index.html' ? 'index' : plik.replace(/\.html$/, '')}-${szerokosc}.png`;

/** Kanoniczny adres podstrony. */
const adresKanoniczny = (plik) => `https://revagy.pl/${plik}`;

/* ---------- T-053 (D-064): nawigacja w surowym HTML (SSR), bez wykonywania JS ---------- */

// Oczekiwana nawigacja (D-064, D-067) czytana z jedynego źródła src/config/nawigacja.mjs (plan T-20261205-008, krok 2).
// Zmiana menu to zmiana jednego pliku; testy sprawdzają, czy zbudowane strony zgadzają się z tym plikiem
// i czy nawigacja działa (brak duplikatów, 0 martwych linków, klawiatura, wariant bez JS, okruszki = BreadcrumbList).
const NAWIGACJA_D064 = (() => {
  const n = require('../../src/config/nawigacja.mjs');
  const pary = (linki) => linki.map((l) => [l.etykieta, l.href]);
  return {
    grupy: n.GRUPY.map((g) => ({ etykieta: g.etykieta, linki: pary(g.linki) })),
    bezposredni: [n.BEZPOSREDNI.etykieta, n.BEZPOSREDNI.href],
    cta: [[n.CTA.kalkulator.etykieta, n.CTA.kalkulator.href], [n.CTA.konsultacja.etykieta, n.CTA.konsultacja.href]],
    stopka: n.STOPKA.map((k) => ({ naglowek: k.naglowek, linki: pary(k.linki) })),
  };
})();
// Liczba unikalnych adresów w <nav>: grupy + link bezpośredni (wyliczana, nie wpisana na stałe).
const ADRESY_NAV = new Set([...NAWIGACJA_D064.grupy.flatMap((g) => g.linki.map(([, h]) => h)), NAWIGACJA_D064.bezposredni[1]]).size;

const ADRES_BAZOWY = 'https://revagy.pl';
const zewnetrzny = (h) => /^(mailto:|tel:|https?:\/\/(?!revagy\.pl\/))/i.test(h);

/** Strony z widocznymi okruszkami: wszystkie poza stroną główną i stroną błędu. */
const maOkruszki = (plik) => !['index.html', '404.html'].includes(plik);

/** Ścieżka strony w adresie: index.html → '/', 404.html → null (nie ma stałego adresu), inne → '/plik.html'. */
const sciezkaStrony = (plik) => (plik === 'index.html' ? '/' : plik === '404.html' ? null : `/${plik}`);

/**
 * Nawigacja strony w surowym HTML (D-064). Funkcja czysta: dostaje HTML i dane o witrynie, zwraca listę problemów.
 * @param {string} html surowy HTML strony
 * @param {{ plik: string, adres?: string, idsGlownej: string[], istnieje: (sciezka: string) => boolean }} o
 *   plik: nazwa pliku w dist (index.html, 404.html, …); adres: ścieżka, pod którą stronę podano (dla 404 np.
 *   /nie-ma/takiej/strony — względne adresy rozwiązywane są od niej); idsGlownej: identyfikatory na stronie głównej;
 *   istnieje: czy ścieżka (np. /finanse.html, /) to istniejący plik witryny.
 */
function sprawdzNawigacjeSsr(html, { plik, adres, idsGlownej = [], istnieje = () => true }) {
  const { parse, find, findAll, textOf, collapse, hasClass } = require('./html.cjs');
  const problemy = [];
  const doc = parse(html);
  const body = find(doc, (e) => e.name === 'body');
  if (!body) return ['brak <body>'];
  const tekst = (el) => collapse(textOf(el));
  const ids = new Set(findAll(doc, (e) => e.attrs.id !== undefined).map((e) => e.attrs.id));
  const glowna = new Set(idsGlownej);
  const bazowy = `${ADRES_BAZOWY}${adres || sciezkaStrony(plik) || '/404.html'}`;

  // 1. skip link: pierwszy element <body>, cel #start istnieje
  const pierwszy = body.children.find((c) => c.type === 'element');
  if (!pierwszy || pierwszy.name !== 'a' || !hasClass(pierwszy, 'skip') || pierwszy.attrs.href !== '#start') {
    problemy.push(`pierwszym elementem <body> nie jest <a class="skip" href="#start"> (jest <${pierwszy ? pierwszy.name : 'brak'}>)`);
  }
  if (!ids.has('start')) problemy.push('brak celu skip linku: elementu id="start"');

  // 2. nagłówek z dokładnie jednym <nav>
  const header = body.children.find((c) => c.type === 'element' && c.name === 'header');
  const footer = body.children.find((c) => c.type === 'element' && c.name === 'footer');
  if (!header) return [...problemy, 'brak <header> jako dziecka <body>'];
  if (!footer) problemy.push('brak <footer> jako dziecka <body>');
  const navy = findAll(header, (e) => e.name === 'nav');
  if (navy.length !== 1) return [...problemy, `w <header> oczekiwano dokładnie jednego <nav>, jest ${navy.length}`];
  const nav = navy[0];
  if (find(doc, (e) => e.attrs.id === 'mobile-menu')) problemy.push('zduplikowane menu #mobile-menu');

  // 3. grupy (przycisk + panel w .nav-item) i link bezpośredni. Bez JS panele są widoczne, więc SSR nie wypisuje
  //    aria-expanded ani aria-controls (fałszywe „zwinięte”, #77); nadaje je dopiero nav.js na podstawie id panelu.
  const elementy = findAll(nav, (e) => hasClass(e, 'nav-item'));
  const wPanelach = new Set();
  const grupy = elementy.map((item) => {
    const b = find(item, (e) => e.name === 'button') || { attrs: {}, children: [] };
    const panel = find(item, (e) => hasClass(e, 'nav-panel'));
    if (!panel) problemy.push(`grupa „${tekst(b)}”: brak .nav-panel w .nav-item`);
    else if (!panel.attrs.id) problemy.push(`grupa „${tekst(b)}”: .nav-panel bez id (nav.js nie nada aria-controls)`);
    for (const atr of ['aria-expanded', 'aria-controls']) {
      if (b.attrs[atr] !== undefined) problemy.push(`przycisk „${tekst(b)}”: ${atr} w HTML bez JS (nadaje go nav.js, #77)`);
    }
    const linki = panel ? findAll(panel, (e) => e.name === 'a') : [];
    linki.forEach((a) => wPanelach.add(a));
    return { etykieta: tekst(b), przycisk: b, linki: linki.map((a) => [tekst(a), a.attrs.href || '']) };
  });
  const oczek = NAWIGACJA_D064.grupy.map((g) => ({ etykieta: g.etykieta, linki: g.linki }));
  const jest = grupy.map((g) => ({ etykieta: g.etykieta, linki: g.linki }));
  if (JSON.stringify(jest) !== JSON.stringify(oczek)) problemy.push(`grupy w <nav> różne od src/config/nawigacja.mjs: ${JSON.stringify(jest)}`);
  const bezposrednie = findAll(nav, (e) => e.name === 'a' && !wPanelach.has(e)).map((a) => [tekst(a), a.attrs.href || '']);
  if (JSON.stringify(bezposrednie) !== JSON.stringify([NAWIGACJA_D064.bezposredni])) problemy.push(`linki bezpośrednie w <nav>: ${JSON.stringify(bezposrednie)}, oczekiwano ${JSON.stringify([NAWIGACJA_D064.bezposredni])}`);
  const hrefyNav = findAll(nav, (e) => e.name === 'a').map((a) => a.attrs.href);
  const unikalne = new Set(hrefyNav);
  if (unikalne.size !== hrefyNav.length) problemy.push(`zduplikowane adresy w <nav>: ${hrefyNav.filter((h, i) => hrefyNav.indexOf(h) !== i).join(', ')}`);
  if (unikalne.size !== ADRESY_NAV) problemy.push(`w <nav> oczekiwano ${ADRESY_NAV} unikalnych adresów podstron (src/config/nawigacja.mjs), jest ${unikalne.size}`);

  // 4. stan aktywny: aria-current="page" tylko przy bieżącej stronie, przycisk grupy oznaczony klasą jest-aktywna
  const biezaca = sciezkaStrony(plik);
  for (const a of findAll(nav, (e) => e.name === 'a')) {
    const powinien = biezaca !== null && a.attrs.href === biezaca;
    if (powinien !== (a.attrs['aria-current'] === 'page')) problemy.push(`<nav> „${tekst(a)}”: aria-current="${a.attrs['aria-current'] || ''}", oczekiwano ${powinien ? '"page"' : 'braku'}`);
  }
  for (const g of grupy) {
    // Strony bloga (/wiedza.html, /wiedza/…) podświetlają grupę „Wiedza”, także gdy ich adresu nie ma w grupie (D-067).
    const blog = biezaca !== null && (biezaca === '/wiedza.html' || biezaca.startsWith('/wiedza/'));
    const powinna = g.linki.some(([, h]) => h === biezaca) || (blog && g.etykieta === 'Wiedza');
    if (powinna !== hasClass(g.przycisk, 'jest-aktywna')) problemy.push(`przycisk grupy „${g.etykieta}”: stan aktywny ${powinna ? 'brak' : 'nadmiarowy'}`);
  }

  // 5. para CTA w <header>, poza <nav>; „Umów konsultację” z aria-current na /kontakt.html
  const linkiNaglowka = findAll(header, (e) => e.name === 'a');
  for (const [et, h] of NAWIGACJA_D064.cta) {
    const cta = linkiNaglowka.filter((a) => tekst(a) === et && !hrefyNav.includes(a.attrs.href));
    if (cta.length !== 1 || cta[0].attrs.href !== h) problemy.push(`<header>: oczekiwano jednego „${et}” → ${h}, jest ${JSON.stringify(cta.map((a) => a.attrs.href))}`);
    else if (h === '/kontakt.html' && (plik === 'kontakt.html') !== (cta[0].attrs['aria-current'] === 'page')) problemy.push('<header>: „Umów konsultację” — aria-current="page" tylko na /kontakt.html');
  }

  // 6. stopka: 5 kolumn z nagłówkami i odnośnikami jak w D-064
  if (footer) {
    const kolumny = findAll(footer, (e) => e.name === 'nav').map((n) => {
      const h = find(n, (e) => /^h[1-6]$/.test(e.name));
      return { naglowek: h ? tekst(h) : '', linki: findAll(n, (e) => e.name === 'a').map((a) => [tekst(a), a.attrs.href || '']) };
    });
    const oczekStopka = NAWIGACJA_D064.stopka.map((k) => ({ naglowek: k.naglowek, linki: k.linki }));
    if (JSON.stringify(kolumny) !== JSON.stringify(oczekStopka)) problemy.push(`stopka różna od src/config/nawigacja.mjs: ${JSON.stringify(kolumny)}`);
    const linkedin = findAll(footer, (e) => e.name === 'a' && (e.attrs.href || '').startsWith('https://www.linkedin.com/'));
    if (!linkedin.length || linkedin.some((a) => a.attrs.rel !== 'me')) problemy.push('stopka: LinkedIn bez rel="me"');
    if (!find(footer, (e) => e.name === 'button' && e.attrs['data-consent-open'] !== undefined)) problemy.push('stopka: brak przycisku „Ustawienia prywatności” (data-consent-open)');
  }

  // 7. spójne etykiety: ten sam adres ma w nagłówku i stopce ten sam napis (poza logo i kompaktową „Konsultacją”)
  const etykiety = new Map();
  for (const a of [...linkiNaglowka, ...(footer ? findAll(footer, (e) => e.name === 'a') : [])]) {
    const h = a.attrs.href || '';
    if (h === '/' || h === '/kontakt.html' || zewnetrzny(h)) continue;
    if (!etykiety.has(h)) etykiety.set(h, new Set());
    etykiety.get(h).add(tekst(a));
  }
  for (const [h, zbior] of etykiety) if (zbior.size > 1) problemy.push(`niespójne etykiety adresu ${h}: ${[...zbior].join(' | ')}`);

  // 8. logo i adresy: kanoniczne od „/”, 0 martwych odnośników w <header> i <footer>
  for (const a of findAll(doc, (e) => e.name === 'a' && hasClass(e, 'logo'))) {
    if (a.attrs.href !== '/') problemy.push(`logo prowadzi do „${a.attrs.href}”, oczekiwano „/”`);
  }
  for (const a of [...linkiNaglowka, ...(footer ? findAll(footer, (e) => e.name === 'a') : [])]) {
    const h = a.attrs.href;
    if (!h) { problemy.push(`odnośnik bez href: „${tekst(a)}”`); continue; }
    if (zewnetrzny(h)) continue;
    if (!h.startsWith('/')) { problemy.push(`odnośnik „${h}” („${tekst(a)}”) nie zaczyna się od /`); continue; }
    const u = new URL(h, bazowy);
    if (!istnieje(u.pathname)) problemy.push(`martwy odnośnik „${h}” („${tekst(a)}”)`);
    if (u.hash) {
      if (u.pathname !== '/') problemy.push(`odnośnik „${h}”: kotwica poza stroną główną`);
      else if (!glowna.has(decodeURIComponent(u.hash.slice(1)))) problemy.push(`odnośnik „${h}”: na stronie głównej nie ma sekcji ${u.hash}`);
    }
  }
  return problemy;
}

/**
 * Widoczne okruszki (D-064): na 15 podstronach <nav aria-label="Ścieżka nawigacji"> poza <header> i <main>, pozycje 1:1
 * (nazwa i pełny adres) z BreadcrumbList w JSON-LD, ostatnia z aria-current="page". Na / i 404.html — brak okruszków.
 */
function sprawdzOkruszkiSsr(html, { plik }) {
  const { parse, find, findAll, textOf, collapse } = require('./html.cjs');
  const problemy = [];
  const doc = parse(html);
  const navy = findAll(doc, (e) => e.name === 'nav' && e.attrs['aria-label'] === 'Ścieżka nawigacji');
  if (!maOkruszki(plik)) return navy.length ? [`${plik}: strona nie powinna mieć okruszków`] : [];
  if (navy.length !== 1) return [`oczekiwano jednego <nav aria-label="Ścieżka nawigacji">, jest ${navy.length}`];
  const nav = navy[0];
  for (let p = nav.parent; p; p = p.parent) if (p.name === 'main' || p.name === 'header') problemy.push(`okruszki wewnątrz <${p.name}>`);
  const widoczne = findAll(nav, (e) => e.name === 'a').map((a) => ({ nazwa: collapse(textOf(a)), adres: new URL(a.attrs.href || '', `${ADRES_BAZOWY}/${plik}`).href, biezaca: a.attrs['aria-current'] === 'page' }));
  let lista = null;
  for (const blok of findAll(doc, (e) => e.name === 'script' && e.attrs.type === 'application/ld+json')) {
    let dane;
    try { dane = JSON.parse(blok.children.map((c) => c.text || '').join('')); } catch { continue; }
    const graf = Array.isArray(dane['@graph']) ? dane['@graph'] : [dane];
    const bl = graf.find((n) => n && n['@type'] === 'BreadcrumbList');
    if (bl) lista = [...bl.itemListElement].sort((a, b) => a.position - b.position).map((x) => ({ nazwa: x.name, adres: x.item }));
  }
  if (!lista) return [...problemy, 'brak BreadcrumbList w JSON-LD'];
  const proste = widoczne.map(({ nazwa, adres }) => ({ nazwa, adres }));
  if (JSON.stringify(proste) !== JSON.stringify(lista)) problemy.push(`okruszki ${JSON.stringify(proste)} różne od BreadcrumbList ${JSON.stringify(lista)}`);
  const biezace = widoczne.map((w, i) => (w.biezaca ? i : -1)).filter((i) => i >= 0);
  if (biezace.length !== 1 || biezace[0] !== widoczne.length - 1) problemy.push('aria-current="page" ma mieć tylko ostatnia pozycja okruszków');
  if (find(nav, (e) => e.name === 'ol') === null) problemy.push('okruszki bez listy <ol>');
  return problemy;
}

// Zgoda tylko na statystyki w panelu zgód (#261). Z pikselem Meta (produkcja) pola wyboru są w „Ustawieniach” (D-114): zaznaczamy
// statystyki, Meta zostaje odznaczona i „Zapisz mój wybór”, żeby testy nigdy nie wysyłały zdarzeń do Meta.
// Bez piksela panel ma tylko „Odrzucam” i „Zgadzam się”.
async function zgodaNaStatystyki(page) {
  const pole = page.locator('.consent [data-zgoda-pole="analityka"]');
  const ustawienia = page.locator('.consent [data-consent-widok="ustawienia"]');
  if (await ustawienia.count()) await ustawienia.click();
  if (await pole.count()) {
    await pole.check();
    await page.locator('.consent [data-zgoda-pole="marketing"]').uncheck();
    await page.locator('.consent [data-consent-zapisz]').click();
  } else {
    await page.locator('.consent [data-consent="tak"]').click();
  }
}

/** Czeka, aż analytics.js wypuści zdarzenia wstrzymane po odsłonie (3 s od załadowania matomo.js, T-20261228-040).
    Bez matomo.js na stronie (brak zgody, inny host) wraca od razu. */
const poOdslonie = (page) => page.waitForFunction(() => {
  if (!document.querySelector('script[src$="/matomo.js"]')) return true;
  const plik = performance.getEntriesByType('resource').find((e) => e.name.endsWith('/matomo.js'));
  return Boolean(plik && plik.responseEnd) && performance.now() - plik.responseEnd > 3300;
}, null, { timeout: 10000 });

module.exports = {
  poOdslonie,
  zgodaNaStatystyki,
  NAWIGACJA_D064,
  sprawdzNawigacjeSsr,
  sprawdzOkruszkiSsr,
  maOkruszki,
  sciezkaStrony,
  zmierzWysokosciWPrzegladarce,
  porownajWysokosci,
  zbierzStyleWPrzegladarce,
  roznicaStylow,
  sprawdzMenuHref,
  proporcje16x9,
  ocenRamkeFilmu,
  nazwaZrzutu,
  adresKanoniczny,
};
