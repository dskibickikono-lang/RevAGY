'use strict';
/* Oszczędność czasu w złotych przy wdrożeniach (D-107, T-20261227-010).
   1. Kwota wynika ze składników (działy, dni robocze, minuty i stawki dwóch ról) i jest zaokrąglona w dół do 10 000 zł.
   2. Tekst opisuje osiągniętą korzyść bez trybu przypuszczającego i podaje wzór oraz stawki.
   3. Strony i case-studies.json podają tę samą korzyść; strona wdrożenia ma odnośnik do kalkulatora. */
const { pominBezBuildu, importuj } = require('./pomoc.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const bezBuildu = pominBezBuildu(!fs.existsSync(path.join(DIST, 'index.html')), 'brak dist/');
const zwykleSpacje = (t) => t.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
const tekst = (html) => zwykleSpacje(html.replace(/<[^>]*>/g, ' ')).replace(/ ([.,)])/g, '$1');
const tysiace = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const zKwota = async () => {
  const { DOWODY } = await importuj('src/data/dowody.mjs');
  return Object.entries(DOWODY.wdrozenia).filter(([, w]) => w.wartoscCzasu);
};

test('wartość czasu: kwota i godziny zgadzają się ze składnikami wzoru', async () => {
  const lista = await zKwota();
  assert.ok(lista.length > 0, 'co najmniej jedno wdrożenie ma kwotę');
  for (const [id, w] of lista) {
    const k = w.wartoscCzasu;
    const godzinyRoli = (osob, minut) => (k.dzialy * k.dniRoboczych * osob * minut) / 60;
    const menedzer = godzinyRoli(1, k.menedzer.minutDziennie);
    const zespol = godzinyRoli(k.wspolpracownicy.osob, k.wspolpracownicy.minutDziennie);
    const rocznie = Math.round(menedzer * k.menedzer.stawka + zespol * k.wspolpracownicy.stawka);
    const tresc = zwykleSpacje(k.wyliczenie);
    assert.equal(zwykleSpacje(k.kwota), `${tysiace(Math.floor(rocznie / 10000) * 10000)} zł`, `${id}: kwota`);
    assert.ok(tresc.includes(`ok. ${tysiace(Math.round(menedzer + zespol))} godzin rocznie`), `${id}: godziny`);
    assert.ok(tresc.includes(`Wychodzi ok. ${tysiace(rocznie)} zł`), `${id}: kwota przed zaokrągleniem`);
  }
});

test('wartość czasu: korzyść w czasie teraźniejszym, wzór i stawki w tekście, to samo zdanie w wyniku', async () => {
  for (const [id, w] of await zKwota()) {
    const k = w.wartoscCzasu;
    for (const f of [`${k.dniRoboczych} dniach roboczych`, `${k.menedzer.stawka} zł za godzinę pracy menedżera`,
      `${k.wspolpracownicy.stawka} zł za godzinę pracy współpracownika`, 'Przyjęliśmy', 'zaokrąglone w dół', k.kwota]) {
      assert.ok(zwykleSpacje(k.wyliczenie).includes(zwykleSpacje(f)), `${id}: brak „${f}”`);
    }
    assert.ok(k.korzysc.includes(`oszczędza czas wart ${k.kwota} rocznie`), `${id}: korzyść z kwotą`);
    assert.ok(w.wynik.includes(k.korzysc), `${id}: korzyść w polu wyniku`);
    assert.doesNotMatch(`${k.korzysc} ${k.opis}`, /\b(może|mogłaby|byłby|był wart|szacunk)/, `${id}: tryb przypuszczający`);
    assert.match(k.zakres, /jednego raportu zarządu/, `${id}: zakres pomiaru`);
  }
});

test('wartość czasu: strony i case-studies.json podają tę samą korzyść, a strona wdrożenia także wzór i kalkulator', { skip: bezBuildu }, async () => {
  const czytaj = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
  for (const [id, w] of await zKwota()) {
    const k = w.wartoscCzasu;
    const html = czytaj(`wdrozenia/${w.slug}.html`);
    for (const f of [k.kwota, k.opis, k.korzysc, k.wyliczenie, k.zakres]) assert.ok(tekst(html).includes(zwykleSpacje(f)), `${id}: brak „${f}”`);
    assert.ok(html.includes('href="/#kalkulator"'), `${id}: brak odnośnika do kalkulatora`);
    for (const plik of ['wdrozenia.html', 'finanse.html', 'api-static/case-studies.json']) {
      assert.ok(tekst(czytaj(plik)).includes(zwykleSpacje(k.korzysc)), `${id}: brak korzyści w ${plik}`);
    }
  }
  assert.match(czytaj('index.html'), /id="kalkulator"/);
});
