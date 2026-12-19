'use strict';
/* Strażnicy bloga /wiedza/ (T-20261204-009): tools/lib/wiedza-kontrole.cjs, rozszerzenia check-tresc.cjs
   i check-podstrony-css.cjs. Testy jednostkowe działają bez builda. Test produkcyjnego dist/ (#100): bez dist/
   pomija się tylko lokalnie; w CI (CI=true) albo z REVAGY_WYMAGAJ_DIST=1 brak builda jest błędem, nie cichym pominięciem. */
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmp, zapisz, uruchom, TOOLS, REPO } = require('./pomoc.cjs');
const {
  sprawdzZrodloWpisu, sprawdzStroneWiedzy, sprawdzWiedze, frazyOferty, bezLicznikow, blokWSkrocie, stronyWiedzy,
  nazwyDozwoloneWeWpisie,
} = require('../lib/wiedza-kontrole.cjs');

const OFERTA = { cenaAudytu: '1 990 zł netto', terminPierwszejAutomatyzacji: '14 dni roboczych od dnia, w którym mamy dostęp do systemów', cenaPilota: null };
const DIST = path.join(REPO, 'dist');

const md = ({ szkic = false, wSkrocie = '  - etykieta: Ile kosztuje\n    tresc: "Audyt {{oferta.cenaAudytu}}."', tresc = '## Sekcja\n\nTekst z [odnośnikiem](/kontakt.html) i [źródłem](https://www.gov.pl/).\n' } = {}) => `---
tytul: "Wpis"
klaster: finanse
wSkrocie:
${wSkrocie}
szkic: ${szkic}
---

${tresc}`;

test('wiedza: poprawne źródło wpisu bez błędów; blok „W skrócie” wydzielony z frontmattera', () => {
  assert.deepEqual(sprawdzZrodloWpisu({ plik: 'a.md', tekst: md(), oferta: OFERTA }), []);
  assert.match(blokWSkrocie('a: 1\nwSkrocie:\n  - x: y\nszkic: true'), /^wSkrocie:\n {2}- x: y$/);
  assert.deepEqual(sprawdzZrodloWpisu({ plik: 'a.md', tekst: md({ tresc: '```\n# komentarz w kodzie\n<script>\n```\n' }), oferta: OFERTA }), []);
});

test('wiedza: źródło — każda reguła zatrzymuje wpis', () => {
  const bledy = (opcje) => sprawdzZrodloWpisu({ plik: 'a.md', tekst: md(opcje), oferta: OFERTA }).join('\n');
  assert.match(sprawdzZrodloWpisu({ plik: 'a.md', tekst: 'bez metadanych' }).join(), /brak bloku metadanych/);
  assert.match(bledy({ tresc: '# Drugi h1\n' }), /nagłówek „# ” w treści/);
  assert.match(bledy({ tresc: '<iframe src="https://x.pl"></iframe>\n' }), /znacznik <iframe>/);
  assert.match(bledy({ tresc: '![](/assets/img/x.png)\n' }), /bez tekstu alternatywnego/);
  assert.match(bledy({ tresc: '[poradnik](porownanie.html)\n' }), /odnośnik względny „porownanie\.html”/);
  assert.match(bledy({ tresc: '[strona](http://example.com)\n' }), /odnośnik http:\/\//);
  assert.match(bledy({ tresc: '[kontakt](/kontakt.html?temat=ksef)\n' }), /nie czyta parametrów/);
  assert.match(bledy({ tresc: '<a href="kontakt.html">x</a>\n' }), /odnośnik HTML „kontakt\.html”/);
  assert.match(bledy({ wSkrocie: '  - etykieta: Ile kosztuje\n    tresc: "Audyt 1 990 zł netto."' }), /przepisuje wartość oferty „1 990 zł netto” — użyj \{\{oferta\.cenaAudytu\}\} \(#107\)/);
  assert.match(bledy({ wSkrocie: '  - etykieta: Ile trwa\n    tresc: "14 dni roboczych."' }), /„14 dni” — użyj \{\{oferta\.terminPierwszejAutomatyzacji\}\}/);
  assert.match(bledy({ tresc: '[Tekst makiety] Akapit.\n' }), /znacznik szkicu „\[Tekst makiety\]”/);
  assert.match(bledy({ tresc: 'Wynik: [liczba].\n' }), /znacznik szkicu „\[liczba\]”/);
  assert.match(bledy({ tresc: 'TODO dopisać.\n' }), /znacznik szkicu „TODO”/);
  // Szkic może mieć znaczniki szkicu; pozostałe reguły obowiązują także szkice.
  assert.deepEqual(sprawdzZrodloWpisu({ plik: 'a.md', tekst: md({ szkic: true, tresc: '[Tekst szkicu] [liczba]\n' }), oferta: OFERTA }), []);
  assert.match(sprawdzZrodloWpisu({ plik: 'a.md', tekst: md({ szkic: true, tresc: '[x](http://a.pl)\n' }), oferta: OFERTA }).join(), /http:\/\//);
});

test('wiedza: frazy oferty z src/data/oferta.mjs (#107) — pełne wartości i początek z liczbą', () => {
  const f = frazyOferty(OFERTA).map((x) => x.fraza);
  assert.ok(f.includes('1 990 zł netto') && f.includes('1 990 zł') && f.includes('14 dni'));
  assert.equal(frazyOferty({ a: null, b: '' }).length, 0);
  const { OFERTA: prawdziwa } = require(path.join(REPO, 'src', 'data', 'oferta.mjs'));
  assert.ok(frazyOferty(prawdziwa).some((x) => x.pole === 'cenaAudytu'), 'oferta.mjs bez pola cenaAudytu');
});

// ---------- strona z dist/ ----------
const strona = ({ tresc = '<p>Konsultacja trwa 25 minut.</p>', css = true } = {}) => `<!doctype html><html lang="pl"><head><title>Wpis | REVAGY</title>
${css ? '<link rel="stylesheet" href="/assets/css/wiedza.css?v=0123abcd">' : ''}</head><body><main id="start"><h1>Wpis</h1>
<p class="meta-wpisu"><span>Opublikowano <time datetime="2026-12-05">5 grudnia 2026</time></span><span>8 min czytania</span></p>
${tresc}
<ul class="tematy"><li><a href="/wiedza/finanse.html"><strong>Finanse</strong><span>Faktury · 3 artykuły</span></a></li></ul>
</main></body></html>`;
const REJESTR = { twierdzenia: [{ id: 'k', fraza: '25 minut', strony: ['*'], rodzaj: 'warunek-oferty', zrodlo: 'D-023', jakMierzone: null, status: 'potwierdzone' }] };
const sprawdz = (html) => sprawdzStroneWiedzy({ plik: 'wiedza/a.html', html, nazwy: ['HubSpot'], frazy: ['najlepszy na rynku'], rejestr: REJESTR });

test('wiedza: poprawna strona bloga bez błędów; liczniki szablonu i daty nie są twierdzeniami', () => {
  assert.deepEqual(sprawdz(strona()), []);
  assert.match(bezLicznikow('<span>12 min czytania</span>'), /<span>N min czytania/);
  assert.match(bezLicznikow('Faktury · 14 artykułów</span>'), /· N artykułów/);
  const tabela = '<h2>Kroki</h2><div class="doc-table" tabindex="0" role="region" aria-labelledby="tabela-1"><table><caption class="sr" id="tabela-1">Tabela: Kroki</caption><tr><td>a</td></tr></table></div>';
  assert.deepEqual(sprawdz(strona({ tresc: tabela })), []);
  assert.deepEqual(sprawdz(strona({ tresc: '<img src="/a.webp" alt="Schemat" width="800" height="450" loading="lazy">' })), []);
});

test('wiedza: strona bloga — każda reguła zatrzymuje build', () => {
  const bledy = (tresc, o = {}) => sprawdz(strona({ tresc, ...o })).join('\n');
  assert.match(bledy('<p>Dane z HubSpot.</p>'), /nazwa własna systemu „HubSpot”/);
  assert.match(bledy('<p>O 37% szybciej.</p>'), /liczba „37” bez wpisu w rejestrze/);
  assert.match(bledy('<p>Najlepszy na rynku.</p>'), /zakazana fraza/);
  assert.match(bledy('<h1>Drugi</h1>'), /dokładnie jeden <h1>, jest 2/);
  assert.match(bledy('<table><tr><td>a</td></tr></table>'), /1 z 1 tabel bez przewijanego regionu.*#123/);
  assert.match(bledy('<div class="doc-table"><table><tr><td>a</td></tr></table></div>'), /bez przewijanego regionu/);
  assert.match(bledy('<img src="/a.webp">'), /bez niepustego alt[\s\S]*bez width i height[\s\S]*bez loading="lazy"/);
  assert.match(bledy('<a href="/kontakt.html?temat=x">Kontakt</a>'), /z parametrem/);
  assert.match(bledy('', { css: false }), /brak stylu bloga/);
  assert.match(bledy('<p>[Szkic szablonu] Tytuł</p>'), /znacznik szkicu/);
});

// ---------- D-084: nazwy z białej listy w treści wpisu ----------
const LISTA_NAZW = {
  nazwy: ['HubSpot', 'Comarch', 'Comarch ERP', 'Microsoft 365', 'n8n', 'Bez Drogi'],
  odmiany: { HubSpot: ['HubSpota', 'HubSpocie'] },
  dopuszczone: [
    { nazwa: 'HubSpot', strony: ['sprzedaz.html'], droga: 'API' },
    { nazwa: 'Comarch ERP', strony: ['finanse.html'], droga: 'API' },
    { nazwa: 'Microsoft 365', strony: ['integracja-systemow.html'], droga: 'API' },
    { nazwa: 'Bez Drogi', strony: ['integracja-systemow.html'], droga: null },
  ],
};
const NAZWY_D084 = [...LISTA_NAZW.nazwy, 'HubSpota', 'HubSpocie'];
const DOZWOLONE = nazwyDozwoloneWeWpisie(LISTA_NAZW);
const wpisZNazwa = ({ tresc = '', title = 'Wpis | REVAGY', opis = 'Opis wpisu', ld = null } = {}) => `<!doctype html><html lang="pl"><head><title>${title}</title>
<meta name="description" content="${opis}"><meta property="og:title" content="${title}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
<link rel="stylesheet" href="/assets/css/wiedza.css?v=0123abcd"></head><body><main id="start"><h1>Wpis</h1>
${tresc}
</main></body></html>`;
const sprawdzWpis = (html, wpis = true) => sprawdzStroneWiedzy({ plik: 'wiedza/a.html', html, nazwy: NAZWY_D084, frazy: [], rejestr: REJESTR, wpis, dozwolone: DOZWOLONE });
const faq = (pytanie, odpowiedz) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: pytanie, acceptedAnswer: { '@type': 'Answer', text: odpowiedz } }] });

test('D-084: formy dozwolone we wpisie — tylko „dopuszczone” z drogą połączenia, z odmianami, najdłuższe najpierw', () => {
  assert.deepEqual(DOZWOLONE, ['Microsoft 365', 'Comarch ERP', 'HubSpocie', 'HubSpota', 'HubSpot']);
  assert.deepEqual(nazwyDozwoloneWeWpisie({}), []);
});

test('D-084: nazwa z białej listy w treści wpisu (akapit, lista, tabela, odpowiedź FAQ) przechodzi', () => {
  const tresc = '<h2>Połączenie z CRM</h2><p>Lead trafia do HubSpota przez API, a faktura do Comarch ERP.</p>'
    + '<ul><li>Microsoft 365: poczta i kalendarz.</li></ul><p>W HubSpocie powstaje zadanie.</p>';
  assert.deepEqual(sprawdzWpis(wpisZNazwa({ tresc, ld: faq('Jak działa połączenie?', 'Przez API HubSpot.') })), []);
});

test('D-084: nazwa w tytule, opisie, nagłówku i polach JSON-LD poza odpowiedzią FAQ zatrzymuje wpis', () => {
  const b = (o) => sprawdzWpis(wpisZNazwa(o)).join('\n');
  assert.match(b({ title: 'Lead w HubSpot | REVAGY' }), /„HubSpot” w: tytuł/);
  assert.match(b({ opis: 'Jak połączyć HubSpot z ERP' }), /„HubSpot” w: opis/);
  assert.match(b({ tresc: '<h2>Lead do HubSpota</h2>' }), /„HubSpota” w nagłówku <h2> wpisu \(D-084/);
  assert.match(b({ tresc: '<h3>Comarch ERP krok po kroku</h3>' }), /„Comarch ERP” w nagłówku <h3>/);
  assert.match(b({ ld: faq('Czy HubSpot wystarczy?', 'Tak.') }), /„HubSpot” w: dane strukturalne.*Question.*name/);
  assert.match(b({ ld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: 'HubSpot i faktury', datePublished: '2026-12-13', dateModified: '2026-12-13' } }), /„HubSpot” w: dane strukturalne.*headline/);
});

test('D-084: nazwy spoza białej listy, bez drogi albo poza wpisem dalej zakazane (D-033)', () => {
  const b = (tresc, wpis) => sprawdzWpis(wpisZNazwa({ tresc }), wpis).join('\n');
  assert.match(b('<p>Obieg w n8n.</p>', true), /„n8n”/);
  assert.match(b('<p>System Bez Drogi.</p>', true), /„Bez Drogi”/);
  assert.match(b('<p>Moduł Comarch Optima.</p>', true), /„Comarch”/);
  assert.match(b('<p>Lead w HubSpot.</p>', false), /„HubSpot” w: treść <main>/);
  assert.match(sprawdzStroneWiedzy({ plik: 'wiedza/a.html', html: wpisZNazwa({ tresc: '<p>Lead w HubSpot.</p>' }), nazwy: NAZWY_D084, frazy: [], rejestr: REJESTR }).join('\n'), /„HubSpot”/);
});

test('D-084: sprawdzWiedze — nazwa dozwolona tylko na stronie wpisu ze źródłem, nie na hubie ani listingu', () => {
  const { dist, zr } = katalogi({
    zrodla: { 'a.md': md() },
    strony: { 'wiedza/a.html': strona({ tresc: '<p>Lead trafia do HubSpota.</p>' }), 'wiedza/finanse.html': strona({ tresc: '<p>Lead trafia do HubSpota.</p>' }) },
  });
  const w = sprawdzWiedze({ dist, zrodla: zr, nazwy: NAZWY_D084, rejestr: REJESTR, listaNazw: LISTA_NAZW });
  assert.deepEqual(w.bledy.filter((x) => x.startsWith('wiedza/a.html')), []);
  assert.match(w.bledy.join('\n'), /wiedza\/finanse\.html: nazwa własna systemu „HubSpota”/);
});

// ---------- CLI: check-tresc --tylko-wiedza i pełny tryb ----------
function katalogi({ zrodla = {}, strony = {} } = {}) {
  const dir = tmp('revagy-wiedza-');
  const dist = path.join(dir, 'dist');
  const zr = path.join(dir, 'zrodla');
  fs.mkdirSync(dist, { recursive: true });
  fs.mkdirSync(zr, { recursive: true });
  for (const [f, t] of Object.entries(zrodla)) zapisz(zr, f, t);
  for (const [f, t] of Object.entries(strony)) zapisz(dist, f, t);
  return { dist, zr };
}
const CHECK = path.join(TOOLS, 'check-tresc.cjs');

test('check-tresc --tylko-wiedza: poprawny blog kod 0, zepsuty wpis kod 1, strona szkicu w dist/ kod 1', () => {
  const ok = katalogi({ zrodla: { 'a.md': md() }, strony: { 'wiedza/a.html': strona(), 'wiedza.html': strona() } });
  const r = uruchom([CHECK, `--dist=${ok.dist}`, `--wiedza=${ok.zr}`, '--tylko-wiedza']);
  assert.equal(r.kod, 0, r.out + r.err);
  assert.match(r.out, /OK: wiedza\/a\.html \(wiedza\)/);
  assert.match(r.out, /a\.md \(źródło\)/);

  const zly = katalogi({ zrodla: { 'a.md': md({ tresc: '# H1\n\n[x](porownanie.html)\n' }) }, strony: { 'wiedza/a.html': strona({ tresc: '<p>Dane z Zapier, a lead w Salesforce.</p>' }) } });
  const z = uruchom([CHECK, `--dist=${zly.dist}`, `--wiedza=${zly.zr}`, '--tylko-wiedza']);
  assert.equal(z.kod, 1, z.out);
  assert.match(z.err, /nagłówek „# ” w treści/);
  assert.match(z.err, /odnośnik względny/);
  assert.match(z.err, /wiedza\/a\.html: nazwa własna systemu „Zapier”/);
  assert.doesNotMatch(z.err, /„Salesforce”/);

  const szkic = katalogi({ zrodla: { 'a.md': md({ szkic: true }) }, strony: { 'wiedza/a.html': strona() } });
  const s = uruchom([CHECK, `--dist=${szkic.dist}`, `--wiedza=${szkic.zr}`, '--tylko-wiedza']);
  assert.equal(s.kod, 1, s.out);
  assert.match(s.err, /wiedza\/a\.html: strona szkicu w dist\//);
});

test('check-tresc: --tylko-podstrony i --tylko-strony nie uruchamiają kontroli bloga', () => {
  const { dist, zr } = katalogi({ zrodla: { 'a.md': '# bez metadanych' } });
  const r = uruchom([CHECK, `--dist=${dist}`, `--wiedza=${zr}`, '--tylko-podstrony', `--podstrony=${path.join(dist, 'brak.json')}`]);
  assert.equal(r.kod, 0, r.out + r.err);
  assert.doesNotMatch(r.out + r.err, /wiedza|bez metadanych/);
});

test('stronyWiedzy: listing i podkatalog wiedza/, inne pliki pominięte', () => {
  const { dist } = katalogi({ strony: { 'wiedza.html': 'x', 'wiedza/a.html': 'x', 'wiedza/a.html.md': 'x', 'inna.html': 'x' } });
  assert.deepEqual(stronyWiedzy(dist), ['wiedza.html', 'wiedza/a.html']);
});

// ---------- check-podstrony-css: wiedza.css domyślnie ----------
test('check-podstrony-css: domyślnie sprawdza podstrony.css i wiedza.css; wartość spoza styles.css w pliku bloga to błąd', () => {
  const r = uruchom([path.join(TOOLS, 'check-podstrony-css.cjs')]);
  assert.equal(r.kod, 0, r.out + r.err);
  assert.match(r.out, /OK: public\/assets\/css\/podstrony\.css/);
  assert.match(r.out, /OK: public\/assets\/css\/wiedza\.css/);
  const dir = tmp();
  const zly = zapisz(dir, 'wiedza.css', '.tresc h2 { margin-top: 33px; color: #ff0000; }\n');
  const z = uruchom([path.join(TOOLS, 'check-podstrony-css.cjs'), `--css=${zly}`, `--tokeny=${path.join(REPO, 'public/assets/css/styles.css')}`]);
  assert.equal(z.kod, 1, z.out);
  assert.match(z.err, /margin-top: 33px/);
});

// ---------- produkcyjny dist/ (#100: bez cichego pominięcia w CI) ----------
const maDist = fs.existsSync(path.join(DIST, 'index.html'));

test('produkcyjny dist/: blog przechodzi strażników, bez stron szkiców', { skip: pominBezBuildu(!maDist, 'brak builda') }, () => {
  assert.ok(maDist, 'brak dist/index.html: w CI (CI=true) albo z REVAGY_WYMAGAJ_DIST=1 testy bloga wymagają builda (#100)');
  const listaNazw = JSON.parse(fs.readFileSync(path.join(TOOLS, 'nazwy-systemow.json'), 'utf8'));
  const { wszystkieNazwy } = require('../lib/tresc.cjs');
  const { OFERTA: oferta } = require(path.join(REPO, 'src', 'data', 'oferta.mjs'));
  const w = sprawdzWiedze({
    dist: DIST,
    zrodla: path.join(REPO, 'src', 'content', 'wiedza'),
    oferta,
    nazwy: wszystkieNazwy(listaNazw),
    frazy: JSON.parse(fs.readFileSync(path.join(TOOLS, 'zakazane-frazy.json'), 'utf8')).frazy,
    rejestr: JSON.parse(fs.readFileSync(path.join(TOOLS, 'rejestr-twierdzen.json'), 'utf8')),
  });
  assert.deepEqual(w.bledy, []);
});
