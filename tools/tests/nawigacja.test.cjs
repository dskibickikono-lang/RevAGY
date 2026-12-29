'use strict';
/* Nawigacja, stopka i okruszki (T-053, D-064) w surowym HTML, bez wykonywania JS.
   1. Funkcje sprawdzNawigacjeSsr i sprawdzOkruszkiSsr (tools/lib/smoke.cjs) na wzorcowym HTML i jego zepsutych wariantach.
   2. Jedno źródło danych src/config/nawigacja.mjs: spójność (bez duplikatów, adresy istniejących stron, okruszki).
   3. Zbudowane strony (dist/; lista oczekiwanych wyliczana z tools/podstrony.json, #119): skip link, jeden <nav>, adresy grup i link bezpośredni zgodne z src/config/nawigacja.mjs,
      0 martwych odnośników (także 404 pod zagnieżdżonym adresem), stopka 5 kolumn, okruszki 1:1 z BreadcrumbList.
   Testy na dist są pomijane bez builda. */
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { NAWIGACJA_D064, sprawdzNawigacjeSsr, sprawdzOkruszkiSsr, maOkruszki, sciezkaStrony } = require('../lib/smoke.cjs');
const { jestPlikiemBloga, jestStronaWdrozenia } = require('../validate-dist.cjs');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const IDS = ['start', 'proces', 'pakiety', 'faq', 'kalkulator'];

/** Wzorcowy HTML strony według D-064 (ten sam kształt, który generują komponenty). */
function wzorzec({ plik = 'finanse.html', okruszek = 'Finanse' } = {}) {
  const biezaca = sciezkaStrony(plik);
  const a = (et, h, kl = '') => `<a${kl ? ` class="${kl}"` : ''} href="${h}"${h === biezaca ? ' aria-current="page"' : ''}>${et}</a>`;
  const grupy = NAWIGACJA_D064.grupy.map((g, i) => {
    const aktywna = g.linki.some(([, h]) => h === biezaca);
    return `<div class="nav-item"><button class="nav-link${aktywna ? ' jest-aktywna' : ''}" type="button">${g.etykieta}</button>`
      + `<div class="nav-panel" id="p${i}"><ul>${g.linki.map(([et, h]) => `<li>${a(et, h)}</li>`).join('')}</ul></div></div>`;
  }).join('');
  const stopka = NAWIGACJA_D064.stopka.map((k) => `<nav aria-label="${k.naglowek}"><h4 aria-level="2">${k.naglowek}</h4>${k.linki.map(([et, h]) => `<a href="${h}"${h.includes('linkedin') ? ' rel="me"' : ''}>${et}</a>`).join('')}</nav>`).join('');
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Strona główna', item: 'https://revagy.pl/' },
    { '@type': 'ListItem', position: 2, name: okruszek, item: `https://revagy.pl/${plik}` },
  ] }] };
  const okruszki = maOkruszki(plik)
    ? `<nav class="okruszki" aria-label="Ścieżka nawigacji"><ol><li><a href="/">Strona główna</a></li><li><a href="/${plik}" aria-current="page">${okruszek}</a></li></ol></nav>`
    : '';
  return `<!doctype html><html lang="pl"><head><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body>`
    + '<a class="skip" href="#start">Przejdź do treści</a>'
    + `<header class="site-header"><div class="header-row"><a class="logo" href="/" aria-label="REVAGY, strona główna">REVAGY</a>`
    + `<div id="menu-glowne" popover><nav class="main-nav" aria-label="Główna nawigacja">${grupy}${a(...NAWIGACJA_D064.bezposredni, 'nav-link')}</nav>`
    + `<div class="menu-cta"><a class="btn" href="/#kalkulator">Policz oszczędność czasu</a><a class="btn" href="/kontakt.html"${plik === 'kontakt.html' ? ' aria-current="page"' : ''}>Umów konsultację</a></div></div>`
    + '<a class="btn cta-kompakt" href="/kontakt.html">Konsultacja</a></div></header>'
    + `${okruszki}<main id="start"><h1>Strona</h1></main>`
    + `<footer><a class="logo" href="/">REVAGY</a>${stopka}<button type="button" data-consent-open>Ustawienia prywatności</button></footer></body></html>`;
}
const sprawdz = (html, o = {}) => sprawdzNawigacjeSsr(html, { plik: 'finanse.html', idsGlownej: IDS, istnieje: () => true, ...o });

test('nawigacja SSR: wzorzec D-064 przechodzi na podstronie, stronie głównej i 404', () => {
  assert.deepEqual(sprawdz(wzorzec()), []);
  assert.deepEqual(sprawdz(wzorzec({ plik: 'index.html' }), { plik: 'index.html' }), []);
  assert.deepEqual(sprawdz(wzorzec({ plik: '404.html' }), { plik: '404.html', adres: '/nie-ma/takiej/strony' }), []);
  assert.deepEqual(sprawdz(wzorzec({ plik: 'kontakt.html', okruszek: 'Kontakt' }), { plik: 'kontakt.html' }), []);
  assert.deepEqual(sprawdz(wzorzec({ plik: 'wdrozenia.html', okruszek: 'Wdrożenia' }), { plik: 'wdrozenia.html' }), []);
});

test('nawigacja SSR: wykrywa zepsute warianty', () => {
  const html = wzorzec();
  const przypadki = [
    ['skip link nie jest pierwszy', html.replace('<body><a class="skip" href="#start">Przejdź do treści</a>', '<body><div></div><a class="skip" href="#start">Przejdź do treści</a>'), /pierwszym elementem <body>/],
    ['brak celu #start', html.replace('<main id="start">', '<main>'), /id="start"/],
    ['dwa <nav> w nagłówku', html.replace('<div class="menu-cta">', '<nav aria-label="x"></nav><div class="menu-cta">'), /dokładnie jednego <nav>, jest 2/],
    ['zduplikowane #mobile-menu', html.replace('</header>', '<div id="mobile-menu"></div></header>'), /#mobile-menu/],
    ['zduplikowany adres', html.replace('href="/finanse.html" aria-current="page">Finanse', 'href="/sprzedaz.html">Finanse'), /zduplikowane adresy|różne od src\/config\/nawigacja\.mjs/],
    ['brakująca strona w grupie', html.replace(/<li><a href="\/agenci-ai\.html">Agenci AI<\/a><\/li>/, ''), /grupy w <nav> różne od src\/config\/nawigacja\.mjs/],
    ['inna etykieta', html.replace('>Produkcja i logistyka</a></li>', '>Produkcja</a></li>'), /różne od src\/config\/nawigacja\.mjs/],
    ['kotwica ./#sekcja w stopce', html.replace('href="/#proces"', 'href="./#proces"'), /nie zaczyna się od \//],
    ['kotwica do nieistniejącej sekcji', html.replace('href="/#faq"', 'href="/#nie-ma"'), /stopka różna|nie ma sekcji #nie-ma/],
    ['logo do #top', html.replace('<a class="logo" href="/" aria-label', '<a class="logo" href="#top" aria-label'), /logo prowadzi do „#top”/],
    ['brak aria-current na bieżącej stronie', html.replace(' aria-current="page">Finanse', '>Finanse'), /„Finanse”: aria-current/],
    ['grupa bez stanu aktywnego', html.replace('nav-link jest-aktywna', 'nav-link'), /„Dla działów”: stan aktywny brak/],
    ['brak „Policz oszczędność czasu” w nagłówku', html.replace('<a class="btn" href="/#kalkulator">Policz oszczędność czasu</a>', ''), /Policz oszczędność czasu/],
    ['stopka bez kolumny „Wiedza”', html.replace(/<nav aria-label="Wiedza">.*?<\/nav>/, ''), /stopka różna od src\/config\/nawigacja\.mjs/],
    ['LinkedIn bez rel="me"', html.replace(' rel="me"', ''), /rel="me"/],
    ['aria-expanded w SSR (#77)', html.replace('type="button">Rozwiązania', 'type="button" aria-expanded="false">Rozwiązania'), /aria-expanded w HTML bez JS/],
    ['aria-controls w SSR (#77)', html.replace('type="button">Wiedza', 'type="button" aria-controls="p2">Wiedza'), /aria-controls w HTML bez JS/],
    ['panel bez id', html.replace('<div class="nav-panel" id="p0">', '<div class="nav-panel">'), /\.nav-panel bez id/],
  ];
  for (const [nazwa, zly, wzor] of przypadki) {
    assert.notEqual(zly, html, `${nazwa}: wariant nie zmienił HTML`);
    assert.match(sprawdz(zly).join(' | '), wzor, nazwa);
  }
  assert.match(sprawdz(html, { istnieje: (p) => p !== '/sprzedaz.html' }).join(' | '), /martwy odnośnik „\/sprzedaz\.html”/);
  assert.match(sprawdz(html, { idsGlownej: ['start'] }).join(' | '), /nie ma sekcji #proces/);
});

test('okruszki SSR: 1:1 z BreadcrumbList na podstronach, brak na / i 404', () => {
  assert.deepEqual(sprawdzOkruszkiSsr(wzorzec(), { plik: 'finanse.html' }), []);
  assert.deepEqual(sprawdzOkruszkiSsr(wzorzec({ plik: 'index.html' }), { plik: 'index.html' }), []);
  assert.deepEqual(sprawdzOkruszkiSsr(wzorzec({ plik: '404.html' }), { plik: '404.html' }), []);
  assert.match(sprawdzOkruszkiSsr(wzorzec({ plik: 'finanse.html' }), { plik: 'index.html' }).join(), /nie powinna mieć okruszków/);
  assert.match(sprawdzOkruszkiSsr(wzorzec().replace('aria-current="page">Finanse</a></li></ol>', 'aria-current="page">Finanse i księgowość</a></li></ol>'), { plik: 'finanse.html' }).join(), /różne od BreadcrumbList/);
  assert.match(sprawdzOkruszkiSsr(wzorzec().replace('<li><a href="/finanse.html" aria-current="page">Finanse</a></li></ol>', '<li><a href="/finanse.html">Finanse</a></li></ol>'), { plik: 'finanse.html' }).join(), /aria-current/);
  assert.match(sprawdzOkruszkiSsr(wzorzec().replace(/<nav class="okruszki".*?<\/nav>/, ''), { plik: 'finanse.html' }).join(), /jest 0/);
  const wMain = wzorzec().replace(/(<nav class="okruszki".*?<\/nav>)<main id="start">/, '<main id="start">$1');
  assert.match(sprawdzOkruszkiSsr(wMain, { plik: 'finanse.html' }).join(), /wewnątrz <main>/);
});

test('src/config/nawigacja.mjs: jedno źródło spójne (bez duplikatów, adresy istniejących stron, stopka z grup, okruszki)', async () => {
  const n = await import(pathToFileURL(path.join(ROOT, 'src/config/nawigacja.mjs')).href);
  const hrefy = [...n.GRUPY.flatMap((g) => g.linki.map((l) => l.href)), n.BEZPOSREDNI.href];
  assert.equal(new Set(hrefy).size, hrefy.length, `zduplikowane adresy w menu: ${hrefy}`);
  const etykiety = n.GRUPY.flatMap((g) => g.linki.map((l) => l.etykieta));
  assert.equal(new Set(etykiety).size, etykiety.length, 'zduplikowane etykiety w menu');
  for (const g of n.GRUPY) assert.ok(g.etykieta && g.linki.length > 0, `pusta grupa ${g.etykieta}`);
  // Każdy adres menu prowadzi do strony ze źródeł (src/pages/<plik>.astro albo wpis/listing bloga).
  const istnieje = (h) => {
    const plik = h.replace(/^\//, '').replace(/\.html$/, '');
    return fs.existsSync(path.join(ROOT, 'src/pages', `${plik}.astro`))
      || (plik === 'wiedza' && fs.existsSync(path.join(ROOT, 'src/pages/[wiedza].astro')))
      || (plik.startsWith('wiedza/') && fs.existsSync(path.join(ROOT, 'src/content', `${plik}.md`)));
  };
  for (const h of hrefy) assert.ok(istnieje(h), `adres menu bez strony w src/: ${h}`);
  // Trzy pierwsze kolumny stopki to grupy menu (te same etykiety i adresy).
  n.GRUPY.forEach((g, i) => assert.deepEqual(n.STOPKA[i].linki.map((l) => l.href), g.linki.map((l) => l.href)));
  // Wyrocznia testów jest liczona z tego pliku.
  assert.deepEqual(NAWIGACJA_D064.bezposredni, [n.BEZPOSREDNI.etykieta, n.BEZPOSREDNI.href]);
  assert.deepEqual(n.okruszkiStrony('Finanse', 'https://revagy.pl/finanse.html'), [
    { nazwa: 'Strona główna', adres: 'https://revagy.pl/', href: '/' },
    { nazwa: 'Finanse', adres: 'https://revagy.pl/finanse.html', href: '/finanse.html' },
  ]);
  // Strony w podkatalogu (blog /wiedza/, P-2): poziomy pośrednie od /, 3–4 poziomy.
  assert.deepEqual(n.okruszkiStrony('Wpis', 'https://revagy.pl/wiedza/wpis.html', [{ nazwa: 'Wiedza', href: '/wiedza.html' }, { nazwa: 'Finanse', href: '/wiedza/finanse.html' }]), [
    { nazwa: 'Strona główna', adres: 'https://revagy.pl/', href: '/' },
    { nazwa: 'Wiedza', adres: 'https://revagy.pl/wiedza.html', href: '/wiedza.html' },
    { nazwa: 'Finanse', adres: 'https://revagy.pl/wiedza/finanse.html', href: '/wiedza/finanse.html' },
    { nazwa: 'Wpis', adres: 'https://revagy.pl/wiedza/wpis.html', href: '/wiedza/wpis.html' },
  ]);
  assert.throws(() => n.okruszkiStrony('Wpis', 'https://revagy.pl/wiedza/wpis.html', [{ nazwa: 'Wiedza', href: 'wiedza.html' }]), /poziom pośredni 1/);
  assert.throws(() => n.okruszkiStrony('Wpis', 'https://revagy.pl/wiedza/wpis.html', [{ nazwa: '', href: '/wiedza.html' }]));
  assert.throws(() => n.okruszkiStrony('Wpis', 'https://revagy.pl/wiedza/wpis.html', [{ nazwa: 'Wpis', href: '/wiedza/wpis.html' }]), /bieżącą stroną/);
  assert.throws(() => n.okruszkiStrony('', 'https://revagy.pl/finanse.html'));
  assert.throws(() => n.okruszkiStrony('Obca', 'https://example.com/a.html'));
});

// Strony z BaseLayout (główna, kontakt, polityka, 404) + podstrony z tools/podstrony.json (#119: bez liczb zaszytych w teście).
const STRONY_BAZOWE = ['index.html', 'kontakt.html', 'polityka-prywatnosci.html', '404.html'];
const PODSTRONY = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'podstrony.json'), 'utf8')).strony.map((s) => s.plik);
const OCZEKIWANE = [...STRONY_BAZOWE, ...PODSTRONY].sort();
const stronyDist = (kat, pref = '') => fs.readdirSync(kat, { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? stronyDist(path.join(kat, e.name), `${pref}${e.name}/`)
  : e.name.endsWith('.html') ? [`${pref}${e.name}`] : []));
// Wersje językowe (D-103): strony z katalogów rynków mają własną nawigację (NAWIGACJA_RYNKOW) i osobne testy niżej;
// polskie strony są sprawdzane tak jak przed etapem 2.
const PREFIKSY_RYNKOW = ['en/', 'de-de/', 'de-at/', 'cs-cz/', 'nl-nl/'];
const zRynku = (p) => PREFIKSY_RYNKOW.some((x) => p.startsWith(x));
const wszystkieStrony = fs.existsSync(DIST) ? stronyDist(DIST).sort() : [];
const strony = wszystkieStrony.filter((p) => !zRynku(p));
const stronyEn = wszystkieStrony.filter((p) => p.startsWith('en/'));
// Strony bloga /wiedza/ powstają z kolekcji wpisów (od pierwszego opublikowanego wpisu), więc nie ma ich w
// tools/podstrony.json; dopuszczamy je tym samym wzorcem co walidator wydania i sprawdzamy nawigację jak każdą stronę.
const stronyBloga = strony.filter(jestPlikiemBloga);
// Strony wdrożeń /wdrozenia/<slug>.html (#314, D-099) powstają z src/data/dowody.mjs: też poza tools/podstrony.json.
const stronyWdrozen = strony.filter(jestStronaWdrozenia);
const zbudowane = strony.includes('index.html');

test('lista oczekiwanych stron z tools/podstrony.json: bez duplikatów, bez stron bazowych', () => {
  assert.equal(new Set(OCZEKIWANE).size, OCZEKIWANE.length, 'zdublowany plik w tools/podstrony.json');
  assert.ok(PODSTRONY.length > 0);
});

test('dist: strony bazowe + tools/podstrony.json (i 404.html pod zagnieżdżonym adresem) — nawigacja SSR bez martwych odnośników', { skip: pominBezBuildu(!zbudowane, 'brak builda') }, () => {
  assert.deepEqual(strony.filter((p) => !jestPlikiemBloga(p) && !jestStronaWdrozenia(p)), OCZEKIWANE);
  const glowna = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const idsGlownej = [...glowna.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  // Katalog (np. /en/, D-103) → jego index.html.
  const istnieje = (p) => { const rel = p === '/' ? 'index.html' : decodeURIComponent(p.slice(1)).replace(/\/$/, '/index.html'); const f = path.join(DIST, rel); return fs.existsSync(f) && fs.statSync(f).isFile(); };
  const problemy = [];
  for (const plik of strony) {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8');
    problemy.push(...sprawdzNawigacjeSsr(html, { plik, idsGlownej, istnieje }).map((p) => `${plik}: ${p}`));
    problemy.push(...sprawdzOkruszkiSsr(html, { plik }).map((p) => `${plik}: okruszki: ${p}`));
  }
  const html404 = fs.readFileSync(path.join(DIST, '404.html'), 'utf8');
  problemy.push(...sprawdzNawigacjeSsr(html404, { plik: '404.html', adres: '/nie-ma/takiej/strony', idsGlownej, istnieje }).map((p) => `404 pod /nie-ma/takiej/strony: ${p}`));
  assert.deepEqual(problemy, []);
  // Okruszki na wszystkich stronach poza główną i 404.
  assert.equal(strony.filter(maOkruszki).length, OCZEKIWANE.length - 2 + stronyBloga.length + stronyWdrozen.length);
});

test('dist: nagłówek i stopka z jednego komponentu (identyczne na wszystkich stronach poza stanem aktywnym)', { skip: pominBezBuildu(!zbudowane, 'brak builda') }, () => {
  const wytnij = (html, tag) => {
    const od = html.indexOf(`<${tag} `);
    return html.slice(od, html.indexOf(`</${tag}>`, od)).replace(/ aria-current="page"/g, '').replace(/ jest-aktywna/g, '');
  };
  const wzor = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  for (const plik of strony) {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8');
    for (const tag of ['header', 'footer']) assert.equal(wytnij(html, tag), wytnij(wzor, tag), `${plik}: <${tag}> różni się od strony głównej`);
  }
});

test('dist: rok w stopce każdej strony PL i EN to rok builda, bez roku wpisanego na stałe (#607)', { skip: pominBezBuildu(!zbudowane, 'brak builda') }, () => {
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'src', 'components', 'Stopka.astro'), 'utf8'), /© 20\d\d/);
  const strony = fs.readdirSync(DIST, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
  let zeStopka = 0;
  for (const plik of strony) {
    const p = path.join(DIST, plik);
    const lata = [...fs.readFileSync(p, 'utf8').matchAll(/© (\d{4}) REVAGY/g)].map((m) => Number(m[1]));
    if (!lata.length) continue;
    zeStopka += 1;
    assert.deepEqual(lata, [fs.statSync(p).mtime.getFullYear()], plik);
  }
  assert.ok(zeStopka >= 2, 'brak stron ze stopką');
  for (const plik of ['index.html', path.join('en', 'index.html')]) assert.match(fs.readFileSync(path.join(DIST, plik), 'utf8'), /© \d{4} REVAGY/, plik);
});

test('dist: D-067 — „Kanał RSS” w stopce każdej strony, grupa „Wiedza” podświetlona na stronach bloga (T-20261204-011)', { skip: pominBezBuildu(!zbudowane, 'brak builda') }, () => {
  assert.ok(fs.existsSync(path.join(DIST, 'wiedza', 'rss.xml')), 'brak dist/wiedza/rss.xml, a stopka do niego prowadzi');
  for (const plik of strony) {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8');
    const stopka = html.slice(html.indexOf('<footer '), html.indexOf('</footer>'));
    assert.equal((stopka.match(/<a href="\/wiedza\/rss\.xml">Kanał RSS<\/a>/g) || []).length, 1, `${plik}: link „Kanał RSS” w stopce`);
    const naglowek = html.slice(html.indexOf('<header '), html.indexOf('</header>'));
    const aktywne = [...naglowek.matchAll(/class="nav-link jest-aktywna"[^>]*>([^<]+)</g)].map((m) => m[1]);
    if (jestPlikiemBloga(plik)) assert.deepEqual(aktywne, ['Wiedza'], `${plik}: grupa „Wiedza” podświetlona`);
  }
});

test('dist EN (D-103): jeden nagłówek i jedna stopka na wszystkich stronach /en/, odnośniki istnieją; polskie strony: tylko link „English” w stopce', { skip: pominBezBuildu(!stronyEn.length, 'brak stron EN w buildzie') }, () => {
  const wytnij = (html, tag) => {
    const od = html.indexOf(`<${tag} `);
    return html.slice(od, html.indexOf(`</${tag}>`, od)).replace(/ aria-current="page"/g, '');
  };
  const istnieje = (href) => {
    const czysty = href.split('#')[0];
    const rel = czysty.endsWith('/') ? `${czysty.slice(1)}index.html` : czysty.slice(1);
    return rel === '' ? fs.existsSync(path.join(DIST, 'index.html')) : fs.existsSync(path.join(DIST, rel));
  };
  const wzor = fs.readFileSync(path.join(DIST, 'en', 'index.html'), 'utf8');
  for (const plik of stronyEn) {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8');
    assert.match(html, /<html lang="en">/, `${plik}: lang`);
    assert.match(html, /<a class="skip" href="#start">Skip to content<\/a>/, `${plik}: skip link po angielsku`);
    for (const tag of ['header', 'footer']) {
      const fragment = wytnij(html, tag);
      // Przełącznik języka wskazuje polską wersję danej strony, więc porównujemy bez jego adresu.
      const bezPrzelacznika = (t) => t.replace(/<a class="btn btn-ghost" href="[^"]*" hreflang="pl"/, '<a class="btn btn-ghost" href="#" hreflang="pl"');
      assert.equal(bezPrzelacznika(fragment), bezPrzelacznika(wytnij(wzor, tag)), `${plik}: <${tag}> różni się od /en/`);
      for (const m of fragment.matchAll(/href="(\/[^"]*)"/g)) assert.ok(istnieje(m[1]), `${plik}: <${tag}> martwy odnośnik ${m[1]}`);
      // Poza przełącznikiem nagłówek i stopka EN prowadzą tylko do stron /en/ (bez polskiej części serwisu).
      const pl = [...fragment.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]).filter((h) => !h.startsWith('/en/'));
      assert.deepEqual(tag === 'header' ? pl.length <= 1 : pl.length === 0, true, `${plik}: <${tag}> linki poza /en/: ${pl.join(', ')}`);
    }
    if (plik !== 'en/index.html' && plik !== 'en/404.html') assert.match(html, /<nav class="okruszki wrap" aria-label="Breadcrumbs">\s*<ol>\s*<li><a href="\/en\/">Home<\/a><\/li>/, `${plik}: okruszki od /en/`);
  }
  // Decyzja właściciela 23.12.2026 („Tak, z linkiem w stopce PL”): polskie strony mają dokładnie jeden odnośnik do
  // wersji EN, w wierszu prawnym stopki; menu (nagłówek) i kolumny stopki bez zmian (D-064).
  for (const plik of strony) {
    const html = fs.readFileSync(path.join(DIST, plik), 'utf8');
    assert.doesNotMatch(wytnij(html, 'header'), /href="\/en\//, `${plik}: <header> z linkiem do wersji EN (zmiana menu wymaga zgody, D-064)`);
    const stopka = wytnij(html, 'footer');
    const linki = [...stopka.matchAll(/<a href="\/en\/[^"]*"[^>]*>[^<]*<\/a>/g)].map((m) => m[0]);
    assert.deepEqual(linki, ['<a href="/en/" hreflang="en" lang="en">English</a>'], `${plik}: stopka ma jeden link „English” do /en/`);
    const grid = stopka.slice(stopka.indexOf('<div class="footer-grid">'), stopka.indexOf('<div class="footer-legal">'));
    assert.doesNotMatch(grid, /href="\/en\//, `${plik}: link EN poza kolumnami stopki`);
  }
});

// #110: adresy stron w podkatalogu i kontrola adresów względnych w walidatorze.
test('src/config/podstrony.mjs: adresStrony przyjmuje plik w katalogu głównym i w podkatalogu, odrzuca ścieżki względne', async () => {
  const { adresStrony } = await import(pathToFileURL(path.join(ROOT, 'src/config/podstrony.mjs')).href);
  assert.equal(adresStrony('finanse.html'), 'https://revagy.pl/finanse.html');
  assert.equal(adresStrony('wiedza/ksef-faktury-kosztowe.html'), 'https://revagy.pl/wiedza/ksef-faktury-kosztowe.html');
  for (const zly of ['/finanse.html', '../finanse.html', 'wiedza//a.html', 'Wiedza/a.html', 'wiedza/a.htm', 'wiedza/']) assert.throws(() => adresStrony(zly), zly);
});

test('tools/validate-dist.cjs: adresyWzgledne wykrywa href/src/poster/srcset bez / na początku', () => {
  const { adresyWzgledne } = require('../validate-dist.cjs');
  const html = '<link href="/a.css"><a href="kontakt.html">x</a><a href="#s">y</a><a href="./#k">z</a><a href="mailto:a@b.pl">m</a>'
    + '<img src="assets/x.jpg" srcset="/a.jpg 1x, b.jpg 2x"><video poster="/p.jpg"></video><a href="https://revagy.pl/">h</a>'
    + '<!-- <a href="w-komentarzu.html"> --><script type="application/ld+json">{"x":"<a href=\\"w-skrypcie.html\\">"}</script>';
  assert.deepEqual(adresyWzgledne(html), [
    { attr: 'href', val: 'kontakt.html' },
    { attr: 'href', val: './#k' },
    { attr: 'src', val: 'assets/x.jpg' },
    { attr: 'srcset', val: 'b.jpg' },
  ]);
});
