'use strict';
/* Wartość odzyskanego czasu w złotych przy wdrożeniach (D-107, T-20261227-010).
   1. Kwota wynika ze składników (działy, dni robocze, minuty i stawki dwóch ról) i jest zaokrąglona w dół do 10 000 zł.
   2. Tekst podaje wzór, stawkę, słowo „wyliczenie” i zastrzeżenie, że to nie jest zmierzona oszczędność.
   3. Kwota nie trafia do pól zmierzonych wyników ani do case-studies.json.
   4. Zbudowane strony pokazują kwotę razem z zastrzeżeniem i odnośnikiem do kalkulatora. */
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

test('wartość czasu: wzór, stawka i zastrzeżenie w tekście, kwota poza polami wyników', async () => {
  const { zdanieWartosciCzasu } = await importuj('src/data/dowody.mjs');
  for (const [id, w] of await zKwota()) {
    const k = w.wartoscCzasu;
    for (const f of [`${k.dniRoboczych} dniach roboczych`, `${k.menedzer.stawka} zł za godzinę pracy menedżera`,
      `${k.wspolpracownicy.stawka} zł za godzinę pracy współpracownika`, 'Przyjęliśmy', 'zaokrąglone w dół', k.kwota]) {
      assert.ok(zwykleSpacje(k.wyliczenie).includes(zwykleSpacje(f)), `${id}: brak „${f}”`);
    }
    assert.match(k.opis, /wyliczenie/, `${id}: opis`);
    assert.match(zdanieWartosciCzasu(k), /wyliczenie/, `${id}: zdanie`);
    assert.match(k.zastrzezenie, /nie zmierzona oszczędność/, `${id}: zastrzeżenie`);
    assert.match(k.zastrzezenie, /dotyczy jednego raportu/, `${id}: zakres pomiaru`);
    assert.ok(!JSON.stringify([w.wynik, w.liczby, w.jakMierzone]).includes(k.kwota), `${id}: kwota udaje zmierzony wynik`);
  }
});

test('wartość czasu: strony pokazują kwotę, zastrzeżenie i kalkulator, a case-studies.json jej nie ma', { skip: bezBuildu }, async () => {
  const { zdanieWartosciCzasu } = await importuj('src/data/dowody.mjs');
  const czytaj = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
  for (const [id, w] of await zKwota()) {
    const k = w.wartoscCzasu;
    const html = czytaj(`wdrozenia/${w.slug}.html`);
    for (const f of [k.kwota, k.opis, k.wyliczenie, k.zastrzezenie]) assert.ok(tekst(html).includes(zwykleSpacje(f)), `${id}: brak „${f}”`);
    assert.ok(html.includes('href="/#kalkulator"'), `${id}: brak odnośnika do kalkulatora`);
    assert.ok(tekst(czytaj('wdrozenia.html')).includes(zwykleSpacje(zdanieWartosciCzasu(k))), `${id}: brak zdania na liście`);
    assert.ok(!zwykleSpacje(czytaj('api-static/case-studies.json')).includes(zwykleSpacje(k.kwota)), `${id}: kwota w case-studies.json`);
  }
  assert.match(czytaj('index.html'), /id="kalkulator"/);
});
