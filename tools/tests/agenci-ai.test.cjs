'use strict';
/* Podstrona /agenci-ai.html (T-052, D-060, D-063).
   1. Usługa REVAGY Agent AI w src/data/uslugi.mjs i w katalogu ofert strony głównej (KATALOG_OFERT).
   2. Miejsce na film F9 w stanie „kadr” (D-022): wpis w src/config/filmy.mjs bez czasu i daty, scena i kadr 1600×900.
   3. Zbudowana strona (dist): oświadczenie o modelach AI identyczne z src/data/bezpieczenstwo.mjs (D-063), zdanie
      ujawnienia (D-055), brak wyników integracji kadr przypisanych agentowi oraz anonimowe wyniki agenta zakupowego.
   4. Strona główna ma w <main> dokładnie jeden odnośnik do agenci-ai.html (D-060, wyjątek od D-015). Wspólny nagłówek
      i stopka mają po jednym odnośniku do /agenci-ai.html na każdej stronie, także na głównej (D-064, rozszerzenie D-060).
   Testy na dist są pomijane bez builda. */
const { pominBezBuildu, importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const imp = importuj;
const encje = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

test('agenci-ai: usługa w USLUGI i w katalogu ofert strony głównej', async () => {
  const { USLUGI, KATALOG_OFERT } = await imp('src/data/uslugi.mjs');
  const u = USLUGI['agenci-ai.html'];
  assert.ok(u, 'brak usługi agenci-ai.html');
  assert.equal(u.nazwa, 'REVAGY Agent AI: wdrożenie agentów AI dla firm');
  assert.equal(u.rodzaj, 'Agenci AI');
  assert.ok(KATALOG_OFERT.includes('agenci-ai.html'), 'agenci-ai.html poza KATALOG_OFERT');
  assert.doesNotMatch(u.opis, /\d/, 'opis usługi bez liczb (rejestr twierdzeń strony głównej)');
});

test('agenci-ai: film F9 w stanie „kadr”, scena i kadr 1600×900', async () => {
  const { FILMY } = await imp('src/config/filmy.mjs');
  const f = FILMY['agenci-ai'];
  assert.ok(f, 'brak wpisu agenci-ai w FILMY');
  for (const pole of ['alt', 'etykieta', 'tytul', 'opis']) assert.ok(typeof f[pole] === 'string' && f[pole].trim(), pole);
  assert.equal(f.czasSekundy, undefined, 'stan „kadr”: bez czasu filmu');
  assert.equal(f.dataPublikacji, undefined, 'stan „kadr”: bez daty publikacji');
  assert.ok(fs.existsSync(path.join(ROOT, 'tools/scenes/agenci-ai.html')), 'brak sceny');
  const jpg = fs.readFileSync(path.join(ROOT, 'public/assets/video/agenci-ai-kadr.jpg'));
  // Wymiary z nagłówka SOF0/SOF2 pliku JPEG.
  let i = 2; let wymiary = null;
  while (i < jpg.length) {
    const znacznik = jpg[i + 1];
    const dl = jpg.readUInt16BE(i + 2);
    if (znacznik === 0xc0 || znacznik === 0xc2) { wymiary = [jpg.readUInt16BE(i + 7), jpg.readUInt16BE(i + 5)]; break; }
    i += 2 + dl;
  }
  assert.deepEqual(wymiary, [1600, 900]);
  const podstrony = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/podstrony.json'), 'utf8')).strony;
  assert.equal(podstrony.find((s) => s.plik === 'agenci-ai.html').film, 'agenci-ai');
});

const STRONA = path.join(DIST, 'agenci-ai.html');
test('agenci-ai: oświadczenie D-063, ujawnienie, wyniki zakupów bez przypisywania wyników kadr', { skip: pominBezBuildu(!fs.existsSync(STRONA), 'brak builda') }, async () => {
  const { BEZPIECZENSTWO } = await imp('src/data/bezpieczenstwo.mjs');
  const html = encje(fs.readFileSync(STRONA, 'utf8'));
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.ok(main.includes(BEZPIECZENSTWO.aiNaDanychKlienta), 'brak oświadczenia z bezpieczenstwo.mjs w #dane');
  assert.equal((main.match(/class="autor dowod-ujawnienie"/g) || []).length, 1, 'jedno zdanie ujawnienia');
  for (const n of ['KONO Sp. z o.o.', 'HR KONO', 'Grupa KONO']) assert.ok(main.includes(n), n);
  for (const z of ['ok. 12 h', 'ok. 90%', 'ok. 12 godzin']) assert.ok(!main.includes(z), `wynik integracji kadr na stronie agentów: ${z}`);
  assert.match(main, /to czasy techniczne wykonania z logów/);
  assert.ok(main.includes('href="/wdrozenia/oferta-w-kwadrans.html"'), 'brak odnośnika do wdrożenia handlowców (D-108)');
  const profil = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/profil.json'), 'utf8'));
  for (const wynik of [profil.wyniki.zakupy, profil.wyniki.crm]) assert.ok(main.includes(wynik));
  assert.doesNotMatch(main, /region(?:ie)? UE|Unii Europejskiej|zerow\w* retencj/i, 'niepotwierdzone gwarancje (D-063)');
  for (const id of ['moduly', 'systemy', 'film', 'granice', 'dane', 'wdrozenie', 'kroki', 'pytania', 'wezwanie']) assert.match(main, new RegExp(`id="${id}"`), `sekcja #${id}`);
  for (const href of ['sprzedaz.html#wdrozenie', 'sprzedaz.html#wdrozenie-lead-engine', 'wiedza/porownanie-rozwiazan.html', 'integracja-systemow.html', 'dane-i-bezpieczenstwo.html', 'wiedza/jak-wybrac-pierwszy-proces.html', 'dla-firm.html', 'wiedza/ile-kosztuje-audyt-automatyzacji.html', 'kontakt.html']) {
    assert.ok(main.includes(`href="/${href}"`), `brak odnośnika do /${href}`);
  }
});

const GLOWNA = path.join(DIST, 'index.html');
test('strona główna: w <main> dokładnie jeden odnośnik do agenci-ai.html (D-060), w nagłówku i stopce po jednym (D-064)', { skip: pominBezBuildu(!fs.existsSync(GLOWNA), 'brak builda') }, () => {
  const html = fs.readFileSync(GLOWNA, 'utf8');
  const wycinek = (od, doo) => { const i = html.indexOf(od); assert.ok(i >= 0, `brak ${od}`); return html.slice(i, html.indexOf(doo, i)); };
  // Obie postaci adresu (względna i od katalogu głównego): treść <main> nie może obejść D-060 inną pisownią.
  const odnosniki = (s) => (s.match(/href="(?:\/|\.\/)?agenci-ai\.html(?:[?#][^"]*)?"/g) || []).length;
  assert.equal(odnosniki(wycinek('<main', '</main>')), 1, '<main>: D-060 — dokładnie jeden odnośnik');
  const naglowek = wycinek('<header', '</header>');
  assert.equal(odnosniki(wycinek('<nav class="main-nav"', '</nav>')), 1, '<nav> nagłówka: D-064 — jeden odnośnik');
  assert.equal(odnosniki(naglowek), 1, '<header>: D-064 — jeden odnośnik (w <nav>)');
  assert.equal(odnosniki(wycinek('<footer', '</footer>')), 1, '<footer>: D-064 — jeden odnośnik');
  assert.equal(odnosniki(html), 3, 'cała strona: <main> + <nav> + <footer>');
});
