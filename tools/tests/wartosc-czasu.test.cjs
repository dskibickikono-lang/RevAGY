'use strict';
/* Oszczędność czasu w złotych przy wdrożeniach (D-107, T-20261227-010; D-108, T-20261227-030; D-111, T-20261228-030; D-112, T-20261228-060; D-113, T-20261228-110; D-115, T-20270101-700).
   1. Kwota wynika ze składników (działy, dni robocze, minuty i stawki dwóch ról albo osoby, godziny, tygodnie i stawka, albo raporty, godziny na raport i stawka) i jest zaokrąglona w dół (do 10 000 zł, przy D-111, D-112, D-113 i D-115 do 1 000 zł).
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

// Godziny i złote rocznie ze składników oraz frazy, które musi podać tekst wyliczenia.
const policz = (k) => {
  if (k.raportowRocznie) {
    const minuty = Math.round(k.godzinNaRaport * 60);
    const godziny = k.raportowRocznie * k.godzinNaRaport;
    return { godziny, rocznie: Math.round(godziny * k.stawka), frazy: [`${Math.floor(minuty / 60)} godzin i ${minuty % 60} minut mniej`, `${k.raportowRocznie} raportów w roku`, `${k.stawka} zł za godzinę`] };
  }
  if (k.osob) {
    const godziny = k.osob * k.godzinTygodniowo * k.tygodni;
    return { godziny, rocznie: godziny * k.stawka, frazy: [`ok. ${k.godzinTygodniowo} godzin tygodniowo`, `${k.tygodni} tygodni pracy`, `${k.stawka} zł za godzinę pracy handlowca`] };
  }
  const godzinyRoli = (osob, minut) => (k.dzialy * k.dniRoboczych * osob * minut) / 60;
  const menedzer = godzinyRoli(1, k.menedzer.minutDziennie);
  const zespol = godzinyRoli(k.wspolpracownicy.osob, k.wspolpracownicy.minutDziennie);
  return {
    godziny: Math.round(menedzer + zespol),
    rocznie: Math.round(menedzer * k.menedzer.stawka + zespol * k.wspolpracownicy.stawka),
    frazy: [`${k.dniRoboczych} dniach roboczych`, `${k.menedzer.stawka} zł za godzinę pracy menedżera`, `${k.wspolpracownicy.stawka} zł za godzinę pracy współpracownika`],
  };
};
// Zakres kwoty i strona działu, na której stoi ta sama korzyść.
const OCZEKIWANE = {
  'stan-zalogi': { zakres: /jednego raportu zarządu/, strona: 'finanse.html' },
  'handlowcy-oferty': { zakres: /tylko czas przygotowania ofert/, strona: 'sprzedaz.html' },
  // Brzmienie zatwierdzone przez właściciela (D-111): krótkie wyliczenie bez sumy przed zaokrągleniem i bez zdania o zakresie.
  'agencja-pracy-umowy': { strona: 'kadry-i-place.html', zaokraglenie: 1000,
    wyliczenie: 'Ok. 12 godzin tygodniowo przez 47 tygodni pracy w roku, po 65 zł za godzinę.' },
  // D-115: korzyść na liście i stronie wdrożenia.
  'alert-zezwolenia': { strona: 'wdrozenia.html', zaokraglenie: 1000,
    wyliczenie: 'Ok. 5 godzin tygodniowo przez 47 tygodni pracy w roku, po 65 zł za godzinę.' },
  // D-113: miesięczny raport kosztów obiektów.
  'koszty-nieruchomosci': { strona: 'finanse.html', zaokraglenie: 1000,
    wyliczenie: 'Ok. 15 godzin i 45 minut mniej przy każdym miesięcznym raporcie, 12 raportów w roku, po 65 zł za godzinę.' },
  // D-112: opis bez strony działu, więc korzyść stoi tylko na liście i stronie wdrożenia.
  'kandydaci-zgloszenia': { strona: 'wdrozenia.html', zaokraglenie: 1000,
    wyliczenie: 'Ok. 5 godzin tygodniowo przez 47 tygodni pracy w roku, po 65 zł za godzinę.' },
};

const zKwota = async () => {
  const { DOWODY } = await importuj('src/data/dowody.mjs');
  return Object.entries(DOWODY.wdrozenia).filter(([, w]) => w.wartoscCzasu);
};

test('wartość czasu: kwota i godziny zgadzają się ze składnikami wzoru', async () => {
  const lista = await zKwota();
  assert.ok(lista.length > 0, 'co najmniej jedno wdrożenie ma kwotę');
  for (const [id, w] of lista) {
    const k = w.wartoscCzasu;
    const { godziny, rocznie } = policz(k);
    const tresc = zwykleSpacje(k.wyliczenie);
    assert.ok(OCZEKIWANE[id], `${id}: dopisz zakres i stronę działu`);
    const krok = OCZEKIWANE[id].zaokraglenie ?? 10000;
    assert.equal(zwykleSpacje(k.kwota), `${tysiace(Math.floor(rocznie / krok) * krok)} zł`, `${id}: kwota`);
    if (OCZEKIWANE[id].wyliczenie) {
      assert.equal(tresc, OCZEKIWANE[id].wyliczenie, `${id}: zatwierdzone brzmienie`);
      const frazy = k.osob ? [`${k.osob * k.godzinTygodniowo} godzin tygodniowo`, `${k.tygodni} tygodni pracy`, `${k.stawka} zł za godzinę`] : policz(k).frazy;
      for (const f of frazy) assert.ok(tresc.includes(f), `${id}: brak „${f}”`);
      continue;
    }
    assert.ok(tresc.includes(`ok. ${tysiace(godziny)} godzin`), `${id}: godziny`);
    assert.ok(tresc.includes(`Wychodzi ok. ${tysiace(rocznie)} zł`), `${id}: kwota przed zaokrągleniem`);
  }
});

test('wartość czasu: korzyść w czasie teraźniejszym, wzór i stawki w tekście, to samo zdanie w wyniku', async () => {
  for (const [id, w] of await zKwota()) {
    const k = w.wartoscCzasu;
    const frazy = OCZEKIWANE[id]?.wyliczenie ? [] : [...policz(k).frazy, 'Przyjęliśmy', 'zaokrąglone w dół', k.kwota];
    for (const f of frazy) {
      assert.ok(zwykleSpacje(k.wyliczenie).includes(zwykleSpacje(f)), `${id}: brak „${f}”`);
    }
    assert.ok(k.korzysc.replace('oszczędza czas wart', 'oszczędza').includes(`oszczędza ${k.kwota} rocznie`), `${id}: korzyść z kwotą`);
    assert.ok(w.wynik.includes(k.korzysc), `${id}: korzyść w polu wyniku`);
    assert.doesNotMatch(`${k.korzysc} ${k.opis}`, /\b(może|mogłaby|byłby|był wart|szacunk)/, `${id}: tryb przypuszczający`);
    assert.ok(OCZEKIWANE[id], `${id}: dopisz zakres i stronę działu`);
    if (OCZEKIWANE[id].zakres) assert.match(k.zakres, OCZEKIWANE[id].zakres, `${id}: zakres pomiaru`);
  }
});

test('wartość czasu: strony i case-studies.json podają tę samą korzyść, a strona wdrożenia także wzór i kalkulator', { skip: bezBuildu }, async () => {
  const czytaj = (rel) => fs.readFileSync(path.join(DIST, rel), 'utf8');
  for (const [id, w] of await zKwota()) {
    const k = w.wartoscCzasu;
    const html = czytaj(`wdrozenia/${w.slug}.html`);
    for (const f of [k.kwota, k.opis, k.korzysc, k.wyliczenie, k.zakres].filter(Boolean)) assert.ok(tekst(html).includes(zwykleSpacje(f)), `${id}: brak „${f}”`);
    assert.ok(html.includes('href="/#kalkulator"'), `${id}: brak odnośnika do kalkulatora`);
    for (const plik of ['wdrozenia.html', OCZEKIWANE[id].strona, 'api-static/case-studies.json']) {
      assert.ok(tekst(czytaj(plik)).includes(zwykleSpacje(k.korzysc)), `${id}: brak korzyści w ${plik}`);
    }
  }
  assert.match(czytaj('index.html'), /id="kalkulator"/);
});
