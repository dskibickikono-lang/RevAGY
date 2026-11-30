'use strict';
/* Kontrola kontraktowa plików llms*.txt (tools/lib/llms-kontrola.cjs, I-02, I-06) i nagłówków MP4 dla VideoObject
   (tools/lib/mp4.cjs). Przypadki pozytywne i negatywne na małych danych, bez builda. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { sprawdzMarkdown, sprawdzPytaniaLlms, sekcjeLlmsFull } = require('../lib/llms-kontrola.cjs');
const { czytajMp4 } = require('../lib/mp4.cjs');

const istnieje = (rel) => ['index.html', 'wdrozenia.html'].includes(rel);

test('sprawdzMarkdown: poprawny dokument przechodzi', () => {
  const md = '# T\n\n## A\n\nTekst z `<form>` w kodzie i \\<div> w zdaniu. [Link](https://revagy.pl/wdrozenia.html#x)\n\n| a | b |\n| --- | --- |\n| 1 | x \\| y |\n';
  assert.deepEqual(sprawdzMarkdown(md, { istnieje }), []);
});

test('sprawdzMarkdown: pusty nagłówek, #{7,}, znak sterujący', () => {
  const b = sprawdzMarkdown('# T\n\n####\n\n####### Za głęboko\n\nx\u0000y\n', { istnieje });
  assert.ok(b.some((x) => /pusty nagłówek/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /głębszy niż 6/.test(x)), b.join('\n'));
  assert.ok(b.some((x) => /znak sterujący/.test(x)), b.join('\n'));
});

test('sprawdzMarkdown: surowy znacznik HTML poza kodem w linii to wyciek (I-06), w kodzie nie', () => {
  assert.ok(sprawdzMarkdown('Tekst <div class="x">a</div>\n', { istnieje }).some((x) => /znacznik HTML/.test(x)));
  assert.ok(sprawdzMarkdown('Tekst </p>\n', { istnieje }).some((x) => /znacznik HTML/.test(x)));
  assert.deepEqual(sprawdzMarkdown('Klucz `<form>` i \\<form> w zdaniu.\n', { istnieje }), []);
});

test('sprawdzMarkdown: zła tabela GFM (brak separatora, różna liczba kolumn)', () => {
  assert.ok(sprawdzMarkdown('| a | b |\n| 1 | 2 |\n', { istnieje }).some((x) => /tabela.*separator/.test(x)));
  assert.ok(sprawdzMarkdown('| a | b |\n| --- | --- |\n| 1 | 2 | 3 |\n', { istnieje }).some((x) => /tabela.*kolumn/.test(x)));
});

test('sprawdzMarkdown: lokalny odnośnik do nieistniejącej strony', () => {
  const b = sprawdzMarkdown('[X](https://revagy.pl/nie-ma.html)\n', { istnieje });
  assert.ok(b.some((x) => /nie-ma\.html/.test(x)), b.join('\n'));
  assert.deepEqual(sprawdzMarkdown('[Główna](https://revagy.pl/#kontakt) [Zewn](https://example.com/a)\n', { istnieje }), []);
});

const FULL = [
  '# REVAGY', '', '---', '', '## Strona', '', 'Adres: https://revagy.pl/', 'Aktualizacja: 2026-11-30', '',
  '#### Pytania', '', '##### Czy musimy zmieniać CRM?', '', 'Nie. Łączymy je przez [API](https://revagy.pl/wdrozenia.html).', '',
  '[Porównaj rozwiązania](https://revagy.pl/wdrozenia.html)', '', '##### Ile trwa?', '', '14 dni roboczych.', '', 'Drugi akapit.', '',
  '---', '', '## Inna', '', 'Adres: https://revagy.pl/wdrozenia.html', 'Aktualizacja: 2026-11-21', '', 'Treść', '',
].join('\n');

test('sekcjeLlmsFull: sekcje stron po „Adres:”', () => {
  const s = sekcjeLlmsFull(FULL);
  assert.deepEqual([...s.keys()], ['https://revagy.pl/', 'https://revagy.pl/wdrozenia.html']);
});

test('sprawdzPytaniaLlms: parytet 1:1 pytań i odpowiedzi (akapit z samym odnośnikiem pomijany)', () => {
  const pytania = [
    { pytanie: 'Czy musimy zmieniać CRM?', odpowiedz: 'Nie. Łączymy je przez API.' },
    { pytanie: 'Ile trwa?', odpowiedz: '14 dni roboczych. Drugi akapit.' },
  ];
  assert.deepEqual(sprawdzPytaniaLlms(sekcjeLlmsFull(FULL).get('https://revagy.pl/'), pytania, 'index.html'), []);
  const zle = sprawdzPytaniaLlms(sekcjeLlmsFull(FULL).get('https://revagy.pl/'), [pytania[0], { pytanie: 'Ile trwa?', odpowiedz: 'Inaczej.' }, { pytanie: 'Brak?', odpowiedz: 'x' }], 'index.html');
  assert.ok(zle.some((x) => /odpowiedź 2/.test(x)), zle.join('\n'));
  assert.ok(zle.some((x) => /Brak\?/.test(x)), zle.join('\n'));
});

// ---------- MP4 ----------
function box(typ, tresc) {
  const b = Buffer.alloc(8);
  b.writeUInt32BE(8 + tresc.length, 0);
  b.write(typ, 4, 'latin1');
  return Buffer.concat([b, tresc]);
}
function mp4({ sekundy, szer, wys }) {
  const mvhd = Buffer.alloc(100);
  mvhd.writeUInt32BE(1000, 12); // timescale (wersja 0)
  mvhd.writeUInt32BE(sekundy * 1000, 16);
  const tkhd = Buffer.alloc(84);
  tkhd.writeUInt32BE(szer * 65536, 76);
  tkhd.writeUInt32BE(wys * 65536, 80);
  return Buffer.concat([box('ftyp', Buffer.from('isom0000')), box('moov', Buffer.concat([box('mvhd', mvhd), box('trak', box('tkhd', tkhd))]))]);
}

test('czytajMp4: czas w sekundach i wymiary z mvhd i tkhd; zły plik to błąd', () => {
  assert.deepEqual(czytajMp4(mp4({ sekundy: 14, szer: 1600, wys: 900 })), { sekundy: 14, szerokosc: 1600, wysokosc: 900 });
  assert.throws(() => czytajMp4(Buffer.from('to nie jest mp4')), /MP4/);
});
