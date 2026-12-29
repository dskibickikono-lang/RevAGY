'use strict';
/* Walidator wydania a blog /wiedza/ (T-20261204-007, zgłoszenie z PR #140): pliki bloga są dopuszczone wzorcem
   (bez wpisów w dom-contract.json) i sprawdzane regułami sprawdzBlog: skrypty, odnośniki lokalne, <link rel="alternate">
   do kanału RSS i lustra Markdown, lustra tylko dla stron bez noindex, kanał RSS wskazuje strony bloga z mapy witryny.
   Testy działają na małym katalogu tymczasowym, bez buildu. */
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

const { jestPlikiemBloga, sprawdzBlog, collectFiles } = require('../validate-dist.cjs');

// Skrypty z parametrem ?v= = 8 znaków SHA-256 treści pliku (src/config/zasoby.mjs), jak w prawdziwym dist/.
const NAZWY_SKRYPTOW = ['panel-zgody', 'nav', 'app', 'wejscie', 'analytics', 'clarity'];
const trescSkryptu = (n) => `// ${n}\n`;
const wersja = (n) => crypto.createHash('sha256').update(trescSkryptu(n)).digest('hex').slice(0, 8);
const znaczniki = (nazwy) => nazwy.map((n) => `<script src="/assets/js/${n}.js?v=${wersja(n)}"${n === 'panel-zgody' ? '' : ' defer'}></script>`).join('\n');
// Lista wpisów /wiedza.html ma dodatkowo filtr działów i wyszukiwanie (#331), zaraz po app.js.
const NAZWY_SKRYPTOW_LISTINGU = ['panel-zgody', 'nav', 'app', 'wiedza-filtr', 'wejscie', 'analytics', 'clarity'];

function strona({ tytul, adres, noindex = false, rss = true, lustro = true, obraz = 'https://revagy.pl/assets/img/og.jpg' }) {
  const SKRYPTY = znaczniki(adres.endsWith('/wiedza.html') ? NAZWY_SKRYPTOW_LISTINGU : NAZWY_SKRYPTOW);
  const plik = new URL(adres).pathname;
  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<title>${tytul}</title>
<link rel="canonical" href="${adres}">
<meta property="og:image" content="${obraz}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${rss ? '<link rel="alternate" type="application/rss+xml" href="/wiedza/rss.xml" title="RSS">' : ''}
${lustro ? `<link rel="alternate" type="text/markdown" href="${plik}.md" title="Markdown">` : ''}
</head>
<body>
<main id="start"><h1>${tytul}</h1><a href="/wiedza.html">Wiedza</a></main>
${SKRYPTY}
</body>
</html>
`;
}

const lustroMd = (tytul, adres) => `# ${tytul}

> Opis strony do testu walidatora, wystarczająco długi, żeby przypominał prawdziwe lustro strony bloga.

- Adres: ${adres}
- Lustro Markdown: ${adres}.md
- Aktualizacja: 2026-12-05

---

Treść strony.
`;

const rss = (adresy) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Wiedza</title>
${adresy.map((a) => `    <item><title>Wpis</title><link>${a}</link></item>`).join('\n')}
  </channel>
</rss>
`;

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const OBRAZ = 'https://revagy.pl/assets/img/wiedza/pierwszy-wpis.jpg';
const LISTING = 'https://revagy.pl/wiedza.html';
const WPIS = 'https://revagy.pl/wiedza/pierwszy-wpis.html';
const HUB = 'https://revagy.pl/wiedza/finanse.html';

function katalog(zmien = () => {}) {
  const pliki = {
    'wiedza.html': strona({ tytul: 'Wiedza | REVAGY', adres: LISTING }),
    'wiedza.html.md': lustroMd('Wiedza | REVAGY', LISTING),
    'wiedza/pierwszy-wpis.html': strona({ tytul: 'Pierwszy wpis | REVAGY', adres: WPIS, obraz: OBRAZ }),
    'assets/img/wiedza/pierwszy-wpis.jpg': JPEG,
    'wiedza/pierwszy-wpis.html.md': lustroMd('Pierwszy wpis | REVAGY', WPIS),
    'wiedza/finanse.html': strona({ tytul: 'Finanse | REVAGY', adres: HUB, noindex: true, lustro: false }),
    'wiedza/rss.xml': rss([WPIS]),
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset><url><loc>${LISTING}</loc><lastmod>2026-12-05</lastmod></url><url><loc>${WPIS}</loc><lastmod>2026-12-05</lastmod></url></urlset>\n`,
  };
  for (const n of NAZWY_SKRYPTOW_LISTINGU) pliki[`assets/js/${n}.js`] = trescSkryptu(n);
  zmien(pliki);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-walidator-bloga-'));
  for (const [rel, tresc] of Object.entries(pliki)) {
    if (tresc === null) continue;
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), tresc);
  }
  return dir;
}

function bledy(zmien) {
  const dir = katalog(zmien);
  try {
    return sprawdzBlog(dir, collectFiles(dir).actualMap);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('wzorzec plików bloga: strony, lustra i kanał; nic poza /wiedza/', () => {
  for (const rel of ['wiedza.html', 'wiedza.html.md', 'wiedza/finanse.html', 'wiedza/jak-powstaja-materialy.html.md', 'wiedza/rss.xml', 'assets/img/wiedza/pierwszy-wpis.jpg']) {
    assert.ok(jestPlikiemBloga(rel), rel);
  }
  for (const rel of ['wiedza.xml', 'wiedza/rss2.xml', 'wiedza/a/b.html', 'wiedza/Duze.html', 'wiedza/x.js', 'kontakt.html', 'wiedzax.html', 'assets/img/wiedza/a.png', 'assets/img/wiedza/x/a.jpg']) {
    assert.ok(!jestPlikiemBloga(rel), rel);
  }
});

test('poprawny blog przechodzi bez błędów', () => {
  assert.deepEqual(bledy(), []);
});

test('brak linku RSS przy istniejącym kanale = błąd', () => {
  const b = bledy((p) => { p['wiedza.html'] = strona({ tytul: 'Wiedza | REVAGY', adres: LISTING, rss: false }); });
  assert.ok(b.some((x) => /wiedza\.html: brak <link rel="alternate" type="application\/rss\+xml"/.test(x)), b.join('\n'));
});

test('link RSS bez kanału w katalogu = błąd', () => {
  const b = bledy((p) => { p['wiedza/rss.xml'] = null; });
  assert.ok(b.some((x) => /odnośnik do kanału RSS, którego nie ma/.test(x)), b.join('\n'));
});

test('strona z mapy bez lustra albo bez linku do lustra = błąd', () => {
  const b1 = bledy((p) => { p['wiedza/pierwszy-wpis.html.md'] = null; });
  assert.ok(b1.some((x) => /brak lustra Markdown wiedza\/pierwszy-wpis\.html\.md/.test(x)), b1.join('\n'));
  const b2 = bledy((p) => { p['wiedza/pierwszy-wpis.html'] = strona({ tytul: 'Pierwszy wpis | REVAGY', adres: WPIS, lustro: false }); });
  assert.ok(b2.some((x) => /brak <link rel="alternate" type="text\/markdown"/.test(x)), b2.join('\n'));
});

test('strona z noindex nie ma lustra ani linku do niego', () => {
  const b = bledy((p) => {
    p['wiedza/finanse.html'] = strona({ tytul: 'Finanse | REVAGY', adres: HUB, noindex: true });
    p['wiedza/finanse.html.md'] = lustroMd('Finanse | REVAGY', HUB);
  });
  assert.ok(b.some((x) => /lustro strony z noindex/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /strona z noindex linkuje lustro Markdown/.test(x)), b.join('\n'));
});

test('kanał RSS: wpis spoza stron bloga z mapy i brak deklaracji XML = błąd', () => {
  const b = bledy((p) => { p['wiedza/rss.xml'] = rss([HUB]).replace(/^<\?xml[^\n]*\n/, ''); });
  assert.ok(b.some((x) => /wiedza\/rss\.xml: wpis https:\/\/revagy\.pl\/wiedza\/finanse\.html nie jest stroną bloga bez noindex/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /brak deklaracji XML/.test(x)), b.join('\n'));
});

test('skrypty i odnośniki lokalne stron bloga', () => {
  const b = bledy((p) => {
    p['wiedza.html'] = p['wiedza.html'].replace(`<script src="/assets/js/app.js?v=${wersja('app')}" defer></script>\n`, '').replace('href="/wiedza.html">Wiedza', 'href="/brak.html">Wiedza');
  });
  assert.ok(b.some((x) => /wiedza\.html: nieprawidłowe skrypty/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /wiedza\.html: <a href="\/brak\.html"> wskazuje na nieistniejący plik/.test(x)), b.join('\n'));
});

test('filtr działów (#331) tylko na liście wpisów: skrypt filtra na wpisie = błąd', () => {
  const b = bledy((p) => {
    p['wiedza/pierwszy-wpis.html'] = p['wiedza/pierwszy-wpis.html'].replace(`<script src="/assets/js/wejscie.js`, `<script src="/assets/js/wiedza-filtr.js?v=${wersja('wiedza-filtr')}" defer></script>\n<script src="/assets/js/wejscie.js`);
  });
  assert.ok(b.some((x) => /wiedza\/pierwszy-wpis\.html: nieprawidłowe skrypty/.test(x)), b.join('\n'));
});

test('obraz udostępnienia: JPEG, tylko dla wpisu z mapy, wskazany w og:image', () => {
  const b1 = bledy((p) => { p['assets/img/wiedza/finanse.jpg'] = Buffer.from('nie jpeg'); });
  assert.ok(b1.some((x) => /finanse\.jpg: plik nie jest JPEG/.test(x)), b1.join('\n'));
  assert.ok(b1.some((x) => /finanse\.jpg: obraz wpisu z noindex/.test(x)), b1.join('\n'));
  const b2 = bledy((p) => { p['wiedza/pierwszy-wpis.html'] = strona({ tytul: 'Pierwszy wpis | REVAGY', adres: WPIS }); });
  assert.ok(b2.some((x) => /og:image nie wskazuje obrazu wpisu/.test(x)), b2.join('\n'));
  const b3 = bledy((p) => { p['assets/img/wiedza/nie-ma-wpisu.jpg'] = JPEG; });
  assert.ok(b3.some((x) => /obraz wpisu, którego nie ma w katalogu/.test(x)), b3.join('\n'));
});

// T-20261204-011: blok „Poradniki do tego tematu” na stronach usług sprawdza sprawdzPoradnikiUslug:
// 1–3 odnośniki do opublikowanych wpisów /wiedza/<slug>.html; kontrola treści liczy stronę bez niego (bezPoradnikow).
test('poradniki na stronie usługi: blok poza treścią strony, odnośniki tylko do opublikowanych wpisów', () => {
  const { bezPoradnikow, sprawdzPoradnikiUslug } = require('../validate-dist.cjs');
  const blok = (hrefy) => `<section class="section wrap" id="poradniki" data-llms-ignore>\n<div class="trio">${hrefy.map((h) => `<article class="trust"><p>K</p><h3 class="h4"><a href="${h}">T</a></h3></article>`).join('')}</div>\n</section>`;
  const usluga = (b) => `<!doctype html><html lang="pl"><body><main><section>A</section>\n\n  ${b}\n\n  <section class="section" id="wezwanie">B</section></main></body></html>\n`;
  assert.equal(bezPoradnikow(usluga(blok(['/wiedza/a.html']))), bezPoradnikow(usluga('')));
  assert.notEqual(bezPoradnikow(usluga('<p>inna treść</p>')), bezPoradnikow(usluga('')));

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-poradniki-'));
  try {
    fs.mkdirSync(path.join(dir, 'wiedza'));
    fs.writeFileSync(path.join(dir, 'wiedza', 'a.html'), strona({ tytul: 'A', adres: 'https://revagy.pl/wiedza/a.html' }));
    fs.writeFileSync(path.join(dir, 'wiedza', 'szkic.html'), strona({ tytul: 'S', adres: 'https://revagy.pl/wiedza/szkic.html', noindex: true }));
    const sprawdz = (b) => {
      fs.writeFileSync(path.join(dir, 'finanse.html'), usluga(b));
      return sprawdzPoradnikiUslug(dir, collectFiles(dir).actualMap);
    };
    assert.deepEqual(sprawdz(blok(['/wiedza/a.html'])), []);
    assert.deepEqual(sprawdz(''), []);
    assert.match(sprawdz(blok(['/wiedza/nie-ma.html'])).join('\n'), /nie ma w katalogu/);
    assert.match(sprawdz(blok(['/wiedza/szkic.html'])).join('\n'), /noindex/);
    assert.match(sprawdz(blok(['/wiedza/a.html', '/wiedza/a.html', '/wiedza/a.html', '/wiedza/a.html'])).join('\n'), /4 wpis\(ów\), dozwolone 1–3/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
