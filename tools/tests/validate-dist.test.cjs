'use strict';
/* Testy negatywne walidatora wydania (T-02 z audytu T-028): walidator musi odrzucić zepsuty katalog.
   Każdy przypadek kopiuje dist/ do katalogu tymczasowego, psuje jedną rzecz i oczekuje kodu 1 z właściwym komunikatem.
   Testy wymagają dist/ zgodnego z kontraktem (build z kluczem Turnstile, jak w CI). Gdy dist/ nie ma albo sam
   nie przechodzi walidacji, przypadki są pomijane z podaniem powodu, a nie zaliczane. */
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

const ROOT = path.join(__dirname, '../..');
const DIST = path.join(ROOT, 'dist');
const WALIDATOR = path.join(ROOT, 'tools/validate-dist.cjs');

function waliduj(dir) {
  const r = spawnSync(process.execPath, [WALIDATOR, dir], { cwd: ROOT, encoding: 'utf8' });
  return { kod: r.status, tekst: `${r.stdout}\n${r.stderr}` };
}

let powodPominiecia = null;
if (!fs.existsSync(path.join(DIST, 'index.html'))) powodPominiecia = 'brak dist/ (uruchom build)';
else if (waliduj(DIST).kod !== 0) powodPominiecia = 'dist/ sam nie przechodzi walidacji (build bez klucza Turnstile albo nieaktualny)';

function kopia() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-walidator-'));
  fs.cpSync(DIST, dir, { recursive: true });
  return dir;
}

function przypadek(nazwa, zepsuj, wzorzec) {
  test(`walidator odrzuca: ${nazwa}`, { skip: powodPominiecia || false }, () => {
    const dir = kopia();
    try {
      zepsuj(dir);
      const { kod, tekst } = waliduj(dir);
      assert.equal(kod, 1, tekst.slice(0, 600));
      assert.match(tekst, wzorzec);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
}

const zamien = (dir, rel, f) => {
  const p = path.join(dir, rel);
  fs.writeFileSync(p, f(fs.readFileSync(p, 'utf8')));
};

test('walidator przyjmuje niezmieniony dist/', { skip: powodPominiecia || false }, () => {
  const dir = kopia();
  try {
    const { kod, tekst } = waliduj(dir);
    assert.equal(kod, 0, tekst.slice(0, 600));
    assert.match(tekst, /WALIDACJA OK/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

przypadek('brak wymaganego pliku', (d) => fs.unlinkSync(path.join(d, 'robots.txt')), /Brak wymaganego pliku: robots\.txt/);
przypadek('nadmiarowy plik', (d) => fs.writeFileSync(path.join(d, 'kopia.bak'), 'x'), /Nadmiarowy plik w katalogu: kopia\.bak/);
przypadek('dowiązanie symboliczne', (d) => fs.symlinkSync('index.html', path.join(d, 'skrot.html')), /Symlink zabroniony/);
przypadek('plik wykonywalny', (d) => fs.chmodSync(path.join(d, 'robots.txt'), 0o755), /Plik wykonywalny zabroniony: robots\.txt/);
przypadek('zmieniony plik zasobu', (d) => fs.appendFileSync(path.join(d, 'assets/js/app.js'), '\n// zmiana'), /Rozbieżność pliku publicznego assets\/js\/app\.js/);
przypadek('skrypt wpisany w stronę', (d) => zamien(d, 'kontakt.html', (s) => s.replace('</body>', '<script>alert(1)</script></body>')), /kontakt\.html: wykryto inline <script> bez src/);
przypadek('zmieniona treść strony głównej', (d) => zamien(d, 'index.html', (s) => s.replace('Procesy, które robią się same', 'Procesy, które robią się same!')), /index\.html różni się od migawki/);
przypadek('podstrona z dwoma H1', (d) => zamien(d, 'finanse.html', (s) => s.replace('</h1>', '</h1><h1>Drugi</h1>')), /finanse\.html: oczekiwano jednego <h1>, jest 2/);
przypadek('podstrona bez meta description', (d) => zamien(d, 'finanse.html', (s) => s.replace(/<meta name="description"[^>]*>/, '')), /finanse\.html: brak meta description/);
przypadek('podstrona z pustym <title>', (d) => zamien(d, 'finanse.html', (s) => s.replace(/<title>[^<]*<\/title>/, '<title></title>')), /finanse\.html: pusty albo brak <title>/);
przypadek('brak strony ze źródeł', (d) => fs.unlinkSync(path.join(d, 'wdrozenia.html')), /Brak wymaganego pliku: wdrozenia\.html/);
przypadek('wersja zasobu niezgodna z plikiem', (d) => zamien(d, 'finanse.html', (s) => s.replace(/assets\/js\/app\.js\?v=[0-9a-f]{8}/, 'assets/js/app.js?v=00000000')), /finanse\.html: .*app\.js\?v=00000000.*oczekiwano \?v=/);
przypadek('odnośnik do nieistniejącego pliku', (d) => zamien(d, 'finanse.html', (s) => s.replace('href="/kontakt.html"', 'href="/nie-ma.html"')), /finanse\.html: <a href="\/nie-ma\.html"> wskazuje na nieistniejący plik/);
// #110: adresy względne na stronach poza główną (działałyby tylko w katalogu głównym).
przypadek('podstrona z odnośnikiem względnym (#110)', (d) => zamien(d, 'finanse.html', (s) => s.replace('href="/kontakt.html"', 'href="kontakt.html"')), /finanse\.html: href="kontakt\.html" jest adresem względnym/);
przypadek('podstrona ze skryptem względnym (#110)', (d) => zamien(d, 'kontakt.html', (s) => s.replace('src="/assets/js/nav.js', 'src="assets/js/nav.js')), /kontakt\.html: src="assets\/js\/nav\.js\?v=[0-9a-f]{8}" jest adresem względnym/);
przypadek('podstrona z odnośnikiem ./#kotwica (#110)', (d) => zamien(d, 'finanse.html', (s) => s.replace('href="/kontakt.html"', 'href="./#kalkulator"')), /finanse\.html: href="\.\/#kalkulator" jest adresem względnym/);
przypadek('strona usunięta z mapy witryny', (d) => zamien(d, 'sitemap.xml', (s) => s.replace(/\s*<url><loc>https:\/\/revagy\.pl\/finanse\.html<\/loc>.*<\/url>/, '')), /sitemap\.xml: brak adresu kanonicznego strony finanse\.html/);
przypadek('zdublowany adres kanoniczny', (d) => zamien(d, 'finanse.html', (s) => s.replace('<link rel="canonical" href="https://revagy.pl/finanse.html">', '<link rel="canonical" href="https://revagy.pl/wdrozenia.html">')), /ten sam adres kanoniczny/);
przypadek('katalog _astro w artefakcie', (d) => { fs.mkdirSync(path.join(d, '_astro')); fs.writeFileSync(path.join(d, '_astro/x.js'), '1'); }, /Zabroniony katalog w artefakcie: _astro/);

// ---------- T-047: llms-full.txt, graf strony głównej, VideoObject, daty ----------
przypadek('llms-full.txt: pusty nagłówek', (d) => zamien(d, 'llms-full.txt', (s) => s.replace('##### Ile trwa wdrożenie?', '#####')), /llms-full\.txt: wiersz \d+: pusty nagłówek/);
przypadek('llms-full.txt: brak pytania FAQ strony głównej (parytet 1:1)', (d) => zamien(d, 'llms-full.txt', (s) => s.replace('##### Ile trwa wdrożenie?', '##### Jak długo trwa wdrożenie?')), /llms-full\.txt: index\.html: pytanie 3 „Ile trwa wdrożenie\?” nie ma nagłówka/);
przypadek('llms-full.txt: zmieniona odpowiedź FAQ podstrony', (d) => zamien(d, 'llms-full.txt', (s) => s.replace('Nie. Łączymy te, na których pracujecie.', 'Tak, wymieniamy.')), /llms-full\.txt: integracja-systemow\.html: odpowiedź 1/);
przypadek('llms-full.txt: tabela bez wiersza separatora', (d) => zamien(d, 'llms-full.txt', (s) => s.replace(/\n\| --- \|[^\n]*/, '')), /llms-full\.txt: tabela w wierszu \d+: brak wiersza separatora/);
przypadek('llms-full.txt: surowy znacznik HTML', (d) => zamien(d, 'llms-full.txt', (s) => s.replace('Nie. Łączymy te, na których pracujecie.', 'Nie. <span class="x">Łączymy</span> te, na których pracujecie.')), /llms-full\.txt: wiersz \d+: znacznik HTML poza kodem w linii/);
przypadek('llms-full.txt: odnośnik do nieistniejącej strony', (d) => zamien(d, 'llms-full.txt', (s) => s.replace('(https://revagy.pl/wdrozenia.html)', '(https://revagy.pl/nie-ma.html)')), /llms-full\.txt: wiersz \d+: odnośnik https:\/\/revagy\.pl\/nie-ma\.html/);
przypadek('index.html: FAQPage różny od widocznych pytań', (d) => zamien(d, 'index.html', (s) => s.replace('"text":"Umowę powierzenia przygotowujemy', '"text":"Dane przetwarzamy w chmurze. Umowę powierzenia przygotowujemy')), /index\.html: FAQPage odpowiedź 5/);
przypadek('index.html: VideoObject.duration niezgodny z plikiem MP4', (d) => zamien(d, 'index.html', (s) => s.replace('"duration":"PT14S"', '"duration":"PT20S"')), /index\.html: VideoObject\.duration "PT20S", a plik \/assets\/video\/agent-demo\.mp4 trwa 14 s/);
przypadek('index.html: og:title różny od <title>', (d) => zamien(d, 'index.html', (s) => s.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Inny tytuł">')), /index\.html: og:title różni się od <title>/);
przypadek('index.html: OfferCatalog różny od Service podstrony', (d) => zamien(d, 'index.html', (s) => s.replace('"name":"Automatyzacja procesów w dziale finansów"', '"name":"Finanse"')), /index\.html: OfferCatalog finanse\.html: Service\.name różni się/);
// Data strony głównej: 2026-12-01 od T-052 (odnośnik do /agenci-ai.html i katalog ofert).
przypadek('sitemap.xml: <lastmod> różny od WebPage.dateModified', (d) => zamien(d, 'sitemap.xml', (s) => s.replace('<loc>https://revagy.pl/</loc><lastmod>2026-12-01</lastmod>', '<loc>https://revagy.pl/</loc><lastmod>2026-11-30</lastmod>')), /index\.html: WebPage\.dateModified 2026-12-01, a <lastmod> w sitemap\.xml 2026-11-30/);

// ---------- T-048: lustra Markdown, pliki JSON dla agentów ----------
przypadek('lustro Markdown: adres różny od kanonicznego', (d) => zamien(d, 'finanse.html.md', (s) => s.replace('- Adres: https://revagy.pl/finanse.html', '- Adres: https://revagy.pl/inna.html')), /finanse\.html\.md: „- Adres:” https:\/\/revagy\.pl\/inna\.html różni się/);
przypadek('lustro Markdown: data różna od <lastmod>', (d) => zamien(d, 'kontakt.html.md', (s) => s.replace('- Aktualizacja: 2026-11-21', '- Aktualizacja: 2026-12-01')), /kontakt\.html\.md: „- Aktualizacja:” 2026-12-01, a <lastmod>/);
przypadek('lustro Markdown: brak pytania FAQ', (d) => zamien(d, 'index.html.md', (s) => s.replace('#### Ile trwa wdrożenie?', '#### Jak długo?')), /index\.html\.md: pytanie 3/);
przypadek('strona bez <link rel="alternate"> do lustra', (d) => zamien(d, 'finanse.html', (s) => s.replace(/<link rel="alternate" type="text\/markdown"[^>]*>/, '')), /finanse\.html: brak <link rel="alternate" type="text\/markdown" href="\/finanse\.html\.md">/);
przypadek('llms.txt bez lustra jednej strony', (d) => zamien(d, 'llms.txt', (s) => s.replace(/^- \[[^\]]*\]\(https:\/\/revagy\.pl\/sprzedaz\.html\.md\)\n/m, '')), /llms\.txt: brak luster Markdown: https:\/\/revagy\.pl\/sprzedaz\.html\.md/);
przypadek('plik JSON dla agentów nie jest poprawnym JSON', (d) => zamien(d, 'api-static/facts.json', (s) => s.replace('{', '{,')), /api-static\/facts\.json: niepoprawny JSON/);
przypadek('brak pliku generowanego (lustro)', (d) => fs.unlinkSync(path.join(d, 'kontakt.html.md')), /Brak wymaganego pliku: kontakt\.html\.md/);
