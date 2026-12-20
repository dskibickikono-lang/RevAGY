'use strict';
/* Generator llms.txt / llms-full.txt (integrations/llms-txt.mjs, D-013): jednostkowe testy tekstZHtml,
   zbudujLlmsTxt, zbudujLlmsFull i zbierzStrony (I-01..I-09 z audytu kodu T-028) oraz test kontraktowy
   na zbudowanym dist/ (jeśli istnieje). Moduł jest ESM, więc ładujemy go dynamicznym import(). */
const { pominBezBuildu } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { tmp, zapisz, REPO } = require('./pomoc.cjs');

const MODUL = pathToFileURL(path.join(REPO, 'integrations/llms-txt.mjs')).href;
const llms = () => import(MODUL);
const strona = (tresc) => `<!doctype html><html lang="pl"><head><title>T</title></head><body><main id="start">${tresc}</main></body></html>`;

// ---------- I-01: pytania FAQ w nagłówkach z przyciskiem ----------

test('tekstZHtml: pytanie FAQ w <h3><button> wraca jako niepusty nagłówek (I-01)', async () => {
  const { tekstZHtml } = await llms();
  const html = strona('<div class="faq" data-faq><div class="qa is-open"><h3><button type="button" aria-expanded="true" id="qb-1">Ile trwa wdrożenie?<span class="plus" aria-hidden="true"></span></button></h3>'
    + '<div class="qa-body" id="qa-1" role="region"><div><p>Pierwsza automatyzacja działa po 14 dniach roboczych.</p></div></div></div></div>');
  const t = tekstZHtml(html);
  assert.match(t, /^#### Ile trwa wdrożenie\?$/m);
  assert.match(t, /^Pierwsza automatyzacja działa po 14 dniach roboczych\.$/m);
  assert.doesNotMatch(t, /^#+\s*$/m);
});

test('tekstZHtml: pusty nagłówek po ekstrakcji to błąd builda, a nie cicho usunięty wiersz', async () => {
  const { tekstZHtml } = await llms();
  assert.throws(() => tekstZHtml(strona('<h2><span aria-hidden="true">x</span></h2><p>Tekst</p>')), /pusty nagłówek/);
});

test('tekstZHtml: śródtekstowy przycisk data-consent-open zostaje w zdaniu, inne przyciski są pomijane', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<p>Zgodę możesz cofnąć: <button type="button" class="link-btn" data-consent-open>otwórz ustawienia prywatności</button> i wybierz „Odrzucam”.</p>'
    + '<button class="round-btn" type="button">Następne karty</button><p>Dalej</p>'));
  assert.match(t, /^Zgodę możesz cofnąć: otwórz ustawienia prywatności i wybierz „Odrzucam”\.$/m);
  assert.doesNotMatch(t, /Następne karty/);
});

// ---------- I-03, I-04, I-05: atrybuty, makiety, cudzysłowy ----------

test('tekstZHtml: aria-label z wyrazem „hidden” nie ukrywa elementu (I-03)', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<section aria-label="treść hidden obok"><p>Widoczny akapit</p></section>'));
  assert.match(t, /Widoczny akapit/);
});

test('tekstZHtml: <aside>, data-llms-ignore, aria-hidden="true" i hidden są pomijane (I-04)', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<p>Prawda</p><aside class="hero-feed"><p>Faktura FV/11/0412 odczytana</p></aside>'
    + '<div class="story-stage" data-llms-ignore="true"><p>4 812 zadań</p></div><div aria-hidden="true"><p>Ukryte A</p></div>'
    + '<div hidden><p>Ukryte B</p></div><div aria-hidden="false"><p>Jawne</p></div>'));
  assert.match(t, /Prawda/);
  assert.match(t, /Jawne/);
  for (const nie of ['FV/11/0412', '4 812', 'Ukryte A', 'Ukryte B']) assert.ok(!t.includes(nie), `w wyniku nie może być „${nie}”`);
});

test('tekstZHtml: znak > w cudzysłowie atrybutu nie kończy znacznika (I-05)', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<p>Przed <img alt="Krok 1 > Krok 2" src="a.png"> po</p>'));
  assert.equal(t, 'Przed po');
});

// ---------- listy, zakładki pakietów ----------

test('tekstZHtml: zakładki role="tablist" znikają, a listy m-<tryb> dostają etykiety trybów', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<div class="seg" role="tablist" aria-label="Model"><button type="button" role="tab" data-mode="projekt">Wdrożenie</button>'
    + '<button type="button" role="tab" data-mode="opieka">Stała opieka</button></div>'
    + '<article><h3>Start</h3><ul class="ticks m-projekt"><li>Audyt</li><li>Szkolenie</li></ul><ul class="ticks m-opieka"><li>Monitoring</li></ul></article>'));
  assert.equal(t, '#### Start\n\n**Wdrożenie:**\n\n- Audyt\n- Szkolenie\n\n**Stała opieka:**\n\n- Monitoring');
});

test('tekstZHtml: sąsiednie listy są rozdzielone pustym wierszem, a lista numerowana ma numery', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<ul><li>A</li><li>B</li></ul><ul><li>C</li></ul><ol class="ticks"><li><strong>Krok</strong> pierwszy</li><li><p>Krok drugi</p></li></ol>'));
  assert.equal(t, '- A\n- B\n\n- C\n\n1. Krok pierwszy\n2. Krok drugi');
});

test('tekstZHtml: pozycja listy z nagłówkiem (krok procesu) jest wypisywana blokami, nie sklejana w jeden wiersz', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<ol class="story-steps"><li><span class="step-no">Krok 1</span><h3 class="h3">Audyt procesów</h3><p>Mierzymy czas.</p><p class="step-meta">Czas: 3–5 dni roboczych</p></li>'
    + '<li><span>Krok 2</span><h3>Projekt</h3><p>Liczymy zwrot.</p></li></ol>'));
  assert.equal(t, 'Krok 1\n\n#### Audyt procesów\n\nMierzymy czas.\n\nCzas: 3–5 dni roboczych\n\nKrok 2\n\n#### Projekt\n\nLiczymy zwrot.');
});

// ---------- tabele GFM, summary, kalkulator ----------

test('tekstZHtml: tabela jako GFM z wierszem nagłówka, th scope=row, pustą komórką i ucieczką „|”', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<p>Przed</p><div class="doc-table"><table><thead><tr><td></td><th scope="col">Integracja</th><th scope="col">Automat</th></tr></thead>'
    + '<tbody><tr><th scope="row">Koszt</th><td>Niski | średni</td><td><strong>Wysoki</strong></td></tr>\n<tr><th scope="row">Czas</th><td>14 dni</td><td></td></tr></tbody></table></div><p>Po</p>'));
  assert.equal(t, 'Przed\n\n| | Integracja | Automat |\n| --- | --- | --- |\n| Koszt | Niski \\| średni | Wysoki |\n| Czas | 14 dni | |\n\nPo');
});

test('tekstZHtml: tabela bez <thead> bierze pierwszy wiersz jako nagłówek i wyrównuje liczbę kolumn', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<table><tr><th>A</th><th>B</th></tr><tr><td>1</td></tr></table>'));
  assert.equal(t, '| A | B |\n| --- | --- |\n| 1 | |');
});

test('tekstZHtml: <summary> jako pogrubiony wiersz, <details> rozwinięte', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<details><summary>Szczegóły techniczne</summary><p>Treść</p></details>'));
  assert.equal(t, '**Szczegóły techniczne**\n\nTreść');
});

test('tekstZHtml: kalkulator — fieldset i legend jako bloki, dwukropek przed <output>, aktywny próg pogrubiony', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<div class="field"><label for="calc-people">Osoby wykonujące powtarzalne zadania <output id="out-people" for="calc-people">8</output></label><input type="range" id="calc-people" value="8"></div>'
    + '<fieldset class="seg" aria-label="Zakres"><legend>Jaką część pracy automatyzujemy</legend>'
    + '<input type="radio" name="share" id="share-40" value="0.4"><label for="share-40">40%</label>\n'
    + '<input type="radio" name="share" id="share-60" value="0.6" checked><label for="share-60">60%</label>\n'
    + '<input type="radio" name="share" id="share-80" value="0.8"><label for="share-80">80%</label></fieldset>'));
  assert.equal(t, 'Osoby wykonujące powtarzalne zadania: 8\n\nJaką część pracy automatyzujemy\n\n40% **60%** 80%');
});

// ---------- I-07: granice elementów liniowych, odnośniki ----------

test('tekstZHtml: miękka granica elementów liniowych (24/7, sąsiednie elementy, interpunkcja)', async () => {
  const { tekstZHtml } = await llms();
  assert.equal(tekstZHtml(strona('<p><span data-count="24">24</span>/7</p>')), '24/7');
  assert.equal(tekstZHtml(strona('<p><span>DOC</span><span>APT</span></p>')), 'DOC APT');
  assert.equal(tekstZHtml(strona('<p><b>Faktura</b> odczytana, <em>sprawdzona</em>.</p>')), 'Faktura odczytana, sprawdzona.');
  assert.equal(tekstZHtml(strona('<p>(<span>uwaga</span>) „<span>cytat</span>”</p>')), '(uwaga) „cytat”');
});

test('tekstZHtml: przyciski <a class="btn"> pominięte, odnośniki śródtekstowe jako [tekst](adres) (I-07)', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<div class="hero-cta"><a class="btn btn-light btn-lg" href="#kontakt">Umów konsultację</a><a class="btn btn-glass" href="#film">Zobacz agenta</a></div>'
    + '<p>Przykłady wdrożeń. <a class="link-btn" href="wdrozenia.html">Zobacz cztery wdrożenia</a></p>'
    + '<p>Napisz: <a href="mailto:kontakt@revagy.pl">kontakt@revagy.pl</a>, tel. <a href="tel:+48504037538">+48 504 037 538</a>, <a href="#faq">pytania</a>, <a href="./#kontakt">konsultacja</a>, <a href="/polityka-prywatnosci.html">polityka</a>.</p>'),
  'https://revagy.pl/kadry-i-place.html');
  assert.equal(t, 'Przykłady wdrożeń. [Zobacz cztery wdrożenia](https://revagy.pl/wdrozenia.html)\n\n'
    + 'Napisz: kontakt@revagy.pl, tel. +48 504 037 538, pytania, [konsultacja](https://revagy.pl/#kontakt), [polityka](https://revagy.pl/polityka-prywatnosci.html).');
});

test('tekstZHtml: <code> jako kod w linii, <blockquote> z prefiksem „> ”', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<p>Klucz <code>fg_first_touch</code> w pamięci.</p><blockquote><p>„Cytat”</p><p class="autor">Osoba</p></blockquote>'));
  assert.equal(t, 'Klucz `fg_first_touch` w pamięci.\n\n> „Cytat”\n>\n> Osoba');
});

test('tekstZHtml: wynik bez znaków sterujących i bez znaczników HTML', async () => {
  const { tekstZHtml } = await llms();
  const t = tekstZHtml(strona('<h2>A&nbsp;B</h2><p>x<span>\u0001</span>y</p><p>Zdanie o znaczniku &lt;form&gt; w tekście.</p>'));
  // eslint-disable-next-line no-control-regex -- celowo: znaki sterujące
  assert.doesNotMatch(t, /[\u0000-\u0008\u000b-\u001f\u007f]/);
  assert.match(t, /^### A B$/m);
  // Tekst o znaczniku nie może wyglądać jak surowy HTML w Markdownie (I-06): „<” przed literą jest poprzedzone „\”.
  assert.match(t, /^Zdanie o znaczniku \\<form> w tekście\.$/m);
});

// ---------- zbudujLlmsTxt / zbudujLlmsFull ----------

const STRONY = [
  { adres: 'https://revagy.pl/', plik: 'index.html', tytul: 'Główna', opis: 'Opis główny', tekst: '## H1\n\n###### Głęboki', aktualizacja: '2026-11-30', opcjonalna: false },
  { adres: 'https://revagy.pl/polityka-prywatnosci.html', plik: 'polityka-prywatnosci.html', tytul: 'Polityka', opis: '', tekst: 'Treść', aktualizacja: '2026-11-22', opcjonalna: true },
];

test('zbudujLlmsFull: nagłówki z treści po przesunięciu nie przekraczają 6 znaków # (I-08)', async () => {
  const { zbudujLlmsFull } = await llms();
  const t = zbudujLlmsFull(STRONY);
  assert.doesNotMatch(t, /^#{7,}/m);
  assert.match(t, /^###### Głęboki$/m);
  assert.match(t, /^### H1$/m);
});

test('zbudujLlmsTxt i zbudujLlmsFull: identyfikator encji w nagłówku, „Aktualizacja:” pod „Adres:”', async () => {
  const { zbudujLlmsTxt, zbudujLlmsFull } = await llms();
  for (const t of [zbudujLlmsTxt(STRONY), zbudujLlmsFull(STRONY)]) assert.match(t, /^- Identyfikator encji: https:\/\/revagy\.pl\/#organizacja$/m);
  const full = zbudujLlmsFull(STRONY);
  assert.match(full, /^Adres: https:\/\/revagy\.pl\/\nAktualizacja: 2026-11-30$/m);
  assert.match(full, /^Adres: https:\/\/revagy\.pl\/polityka-prywatnosci\.html\nAktualizacja: 2026-11-22$/m);
});

// ---------- zbierzStrony: sitemap ----------

function distZeStronami(sitemap) {
  const dir = tmp('revagy-llms-');
  zapisz(dir, 'sitemap.xml', sitemap);
  zapisz(dir, 'index.html', '<!doctype html><html><head><title>Główna</title><meta name="description" content="Opis"></head><body><main><h1>Tytuł</h1><p>Tekst</p></main></body></html>');
  return dir;
}

test('zbierzStrony: adres z sitemapy spoza MARKA.url to błąd (I-09)', async () => {
  const { zbierzStrony } = await llms();
  const dir = distZeStronami('<urlset><url><loc>https://revagy.example/</loc><lastmod>2026-11-30</lastmod></url></urlset>');
  assert.throws(() => zbierzStrony(dir), /spoza https:\/\/revagy\.pl/);
});

test('zbierzStrony: brak albo zła data <lastmod> to błąd; poprawna trafia do pola aktualizacja', async () => {
  const { zbierzStrony } = await llms();
  assert.throws(() => zbierzStrony(distZeStronami('<urlset><url><loc>https://revagy.pl/</loc></url></urlset>')), /lastmod/);
  assert.throws(() => zbierzStrony(distZeStronami('<urlset><url><loc>https://revagy.pl/</loc><lastmod>2026-02-31</lastmod></url></urlset>')), /lastmod/);
  const s = zbierzStrony(distZeStronami('<urlset><url><loc>https://revagy.pl/</loc><lastmod>2026-11-30</lastmod></url></urlset>'));
  assert.equal(s[0].aktualizacja, '2026-11-30');
  assert.equal(s[0].tekst, '## Tytuł\n\nTekst');
});

// ---------- kontrakt na zbudowanym dist/ ----------

const DIST = path.join(REPO, 'dist');
const jestDist = fs.existsSync(path.join(DIST, 'llms-full.txt'));

test('dist/llms-full.txt: 0 pustych nagłówków, 0 nagłówków #{7,}, bez znaków sterujących i makiet', { skip: pominBezBuildu(!jestDist, 'brak dist/ (uruchom build)') }, () => {
  const t = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
  assert.equal((t.match(/^#+\s*$/gm) || []).length, 0, 'puste nagłówki');
  assert.equal((t.match(/^#{7,}/gm) || []).length, 0, 'nagłówki głębsze niż 6');
  // eslint-disable-next-line no-control-regex -- celowo: znaki sterujące
  assert.doesNotMatch(t, /[\u0000-\u0008\u000b-\u001f\u007f]/);
  for (const nie of ['FV/11/0412', 'Zamówienie 58 213', '4 812', '99,9%', 'zwrot po 4 mies.']) assert.ok(!t.includes(nie), `makieta w llms-full.txt: „${nie}”`);
});

test('dist/llms-full.txt: pakiety rozdzielone na „Wdrożenie” i „Stała opieka”, tabele w formacie GFM', { skip: pominBezBuildu(!jestDist, 'brak dist/ (uruchom build)') }, () => {
  const t = fs.readFileSync(path.join(DIST, 'llms-full.txt'), 'utf8');
  assert.ok((t.match(/^\*\*Wdrożenie:\*\*$/gm) || []).length >= 3);
  assert.ok((t.match(/^\*\*Stała opieka:\*\*$/gm) || []).length >= 3);
  assert.ok((t.match(/^\| --- \|/gm) || []).length >= 13, 'co najmniej 13 tabel GFM');
});

test('zbudujLlmsOferta: tylko strony oferty (bez bloga i stron opcjonalnych), odnośnik w llms.txt', async () => {
  const { zbudujLlmsOferta, zbudujLlmsTxt, PLIK_OFERTY } = await llms();
  const wpis = { adres: 'https://revagy.pl/wiedza/x.html', plik: 'wiedza/x.html', tytul: 'Wpis', opis: '', tekst: 'Treść wpisu', aktualizacja: '2026-12-01', opcjonalna: false, wiedza: true };
  const t = zbudujLlmsOferta([...STRONY, wpis]);
  assert.equal(PLIK_OFERTY, 'llms-oferta.txt');
  assert.match(t, /^Adres: https:\/\/revagy\.pl\/$/m);
  assert.doesNotMatch(t, /^Adres: https:\/\/revagy\.pl\/wiedza\/x\.html$/m);
  assert.doesNotMatch(t, /^Adres: https:\/\/revagy\.pl\/polityka-prywatnosci\.html$/m);
  assert.match(t, /^- Identyfikator encji: https:\/\/revagy\.pl\/#organizacja$/m);
  assert.match(zbudujLlmsTxt(STRONY), /\(https:\/\/revagy\.pl\/llms-oferta\.txt\)/);
});
