'use strict';
/* tools/lib/daty-kontrole.cjs: daty zmian stron vs git (#324), Expires w security.txt (#341),
   wiek stanu prawnego wpisów (#327). Git zastąpiony atrapą (bez zależności od historii repozytorium). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmp, zapisz, uruchom, TOOLS, REPO } = require('./pomoc.cjs');
const d = require('../lib/daty-kontrole.cjs');

const SKRYPT = path.join(TOOLS, 'lib', 'daty-kontrole.cjs');

/** Atrapa gita: commity plików z mapy, opcjonalnie płytka historia albo brak programu. */
function atrapaGita({ commity = {}, plytka = false, brak = false } = {}) {
  return (_root, args) => {
    if (brak) return { blad: 'spawn git ENOENT' };
    if (args[0] === 'rev-parse' && args[1] === '--is-inside-work-tree') return { kod: 0, out: 'true' };
    if (args[0] === 'rev-parse' && args[1] === '--is-shallow-repository') return { kod: 0, out: plytka ? 'true' : 'false' };
    if (args[0] === 'log') return { kod: 0, out: commity[args.at(-1)] || '' };
    return { kod: 1, out: '' };
  };
}

function repoStron() {
  const dir = tmp('revagy-daty-');
  zapisz(dir, 'src/pages/index.astro', "const aktualizacja = sprawdzDate('2026-12-01', 'aktualizacja');\n");
  zapisz(dir, 'src/pages/kontakt.astro', '<BaseLayout\n  aktualizacja="2026-11-21"\n/>\n');
  zapisz(dir, 'src/pages/finanse.astro', "const aktualizacja = '2026-12-01';\n");
  zapisz(dir, 'src/pages/404.astro', '<p>Brak strony</p>\n');
  zapisz(dir, 'src/pages/[wiedza].astro', 'aktualizacja={blog.aktualizacja}\n');
  return dir;
}

test('daty: odczyt `aktualizacja` — stała, sprawdzDate (strona główna) i atrybut (kontakt)', () => {
  assert.equal(d.dataAktualizacji("const aktualizacja = '2026-12-19';"), '2026-12-19');
  assert.equal(d.dataAktualizacji("const aktualizacja = sprawdzDate('2026-12-01', 'aktualizacja');"), '2026-12-01');
  assert.equal(d.dataAktualizacji('<BaseLayout\n  aktualizacja="2026-11-21"\n>'), '2026-11-21');
  assert.equal(d.dataAktualizacji('aktualizacja={blog.aktualizacja}'), null);
});

test('daty stron: commit nowszy niż `aktualizacja` → ostrzeżenie; równy albo starszy → nic; wpisy bloga pominięte (#324)', () => {
  const root = repoStron();
  const git = atrapaGita({ commity: {
    'src/pages/index.astro': '2026-12-01',
    'src/pages/kontakt.astro': '2026-12-13',
    'src/pages/finanse.astro': '2026-11-30',
  } });
  const r = d.sprawdzDatyStron({ root, git });
  assert.equal(r.pominiete, null);
  assert.equal(r.sprawdzone, 3);
  assert.equal(r.ostrzezenia.length, 1, r.ostrzezenia.join('\n'));
  assert.match(r.ostrzezenia[0], /src\/pages\/kontakt\.astro: aktualizacja 2026-11-21, ale ostatni commit pliku 2026-12-13 \(22 dni później\)/);
});

test('daty stron: plik bez commita nie jest sprawdzany', () => {
  const r = d.sprawdzDatyStron({ root: repoStron(), git: atrapaGita({ commity: { 'src/pages/finanse.astro': '2026-12-02' } }) });
  assert.equal(r.sprawdzone, 1);
  assert.equal(r.ostrzezenia.length, 1);
});

test('daty stron: płytka historia albo brak gita → pominięcie z powodem, bez ostrzeżeń', () => {
  const plytka = d.sprawdzDatyStron({ root: repoStron(), git: atrapaGita({ plytka: true }) });
  assert.match(plytka.pominiete, /płytka historia git/);
  assert.deepEqual(plytka.ostrzezenia, []);
  const brak = d.sprawdzDatyStron({ root: repoStron(), git: atrapaGita({ brak: true }) });
  assert.match(brak.pominiete, /git niedostępny/);
  // Katalog poza repozytorium z prawdziwym gitem: także pominięcie (nie błąd).
  const poza = d.sprawdzDatyStron({ root: repoStron() });
  assert.ok(poza.pominiete, 'katalog tymczasowy poza repozytorium powinien być pominięty');
});

test('daty stron: repozytorium — kontrola działa na prawdziwych stronach bez wyjątku', () => {
  const r = d.sprawdzDatyStron({ root: REPO });
  if (r.pominiete) return; // płytki klon w CI
  assert.ok(r.sprawdzone >= 10, `sprawdzono tylko ${r.sprawdzone} stron`);
});

function distZSecurity(expires) {
  const dist = tmp('revagy-daty-dist-');
  if (expires !== undefined) {
    zapisz(dist, '.well-known/security.txt', `Contact: mailto:kontakt@revagy.pl\n${expires === null ? '' : `Expires: ${expires}\n`}`);
  }
  return dist;
}

test('security.txt: > 60 dni OK, < 60 dni ostrzeżenie, po dacie błąd, brak pliku lub pola błąd (#341)', () => {
  const teraz = Date.parse('2027-01-01T00:00:00Z');
  const ok = d.sprawdzSecurityTxt({ dist: distZSecurity('2027-11-30T23:00:00.000Z'), teraz });
  assert.deepEqual([ok.bledy, ok.ostrzezenia], [[], []]);
  const blisko = d.sprawdzSecurityTxt({ dist: distZSecurity('2027-02-15T00:00:00.000Z'), teraz });
  assert.deepEqual(blisko.bledy, []);
  assert.match(blisko.ostrzezenia[0], /zostało 45 dni \(< 60\)/);
  const po = d.sprawdzSecurityTxt({ dist: distZSecurity('2026-12-31T23:00:00.000Z'), teraz });
  assert.match(po.bledy[0], /minęło/);
  assert.match(d.sprawdzSecurityTxt({ dist: distZSecurity(undefined), teraz }).bledy[0], /brak pliku/);
  assert.match(d.sprawdzSecurityTxt({ dist: distZSecurity(null), teraz }).bledy[0], /brak pola Expires/);
  assert.match(d.sprawdzSecurityTxt({ dist: distZSecurity('jutro'), teraz }).bledy[0], /niepoprawna data/);
});

test('security.txt: plik z public/ jest dziś ważny dłużej niż 60 dni', () => {
  const r = d.sprawdzSecurityTxt({ dist: path.join(REPO, 'public') });
  assert.deepEqual(r.bledy, []);
});

function wpis(stany, { prawny = true, szkic = false } = {}) {
  const zrodla = stany.length
    ? `zrodla:\n${stany.map((s, i) => `  - nazwa: "Źródło ${i}"\n    adres: "https://example.gov.pl/${i}"\n    stan: "${s}"`).join('\n')}\n`
    : '';
  return `---\ntytul: "Wpis"\ntemaPrawny: ${prawny}\n${zrodla}${szkic ? 'szkic: true\n' : ''}powiazane: [a]\n---\n\nTreść.\n`;
}

test('wpisy prawne: najnowszy stan > 180 dni ostrzeżenie, > 365 dni błąd; szkice i wpisy nieprawne pominięte (#327)', () => {
  const wiedza = tmp('revagy-daty-wiedza-');
  zapisz(wiedza, 'swiezy.md', wpis(['2026-01-01', '2026-12-05']));
  zapisz(wiedza, 'starszy.md', wpis(['2026-05-01']));
  zapisz(wiedza, 'stary.md', wpis(['2025-11-01', '2025-12-01']));
  zapisz(wiedza, 'szkic.md', wpis(['2020-01-01'], { szkic: true }));
  zapisz(wiedza, 'zwykly.md', wpis(['2020-01-01'], { prawny: false }));
  const r = d.sprawdzWpisyPrawne({ wiedza, dzis: '2026-12-20' });
  assert.equal(r.sprawdzone.length, 3);
  assert.deepEqual(r.ostrzezenia.length, 1);
  assert.match(r.ostrzezenia[0], /wiedza\/starszy: stan prawny 2026-05-01 ma 233 dni \(> 180\)/);
  assert.equal(r.bledy.length, 1);
  assert.match(r.bledy[0], /wiedza\/stary: stan prawny 2025-12-01 ma 384 dni \(> 365\)/);
});

test('wpisy prawne: temat prawny bez daty stanu → błąd', () => {
  const wiedza = tmp('revagy-daty-wiedza-');
  zapisz(wiedza, 'bez-stanu.md', wpis([]));
  assert.match(d.sprawdzWpisyPrawne({ wiedza, dzis: '2026-12-20' }).bledy[0], /bez daty stanu prawnego/);
});

test('wpisy prawne: źródła repozytorium są czytane (co najmniej 3 wpisy prawne)', () => {
  const r = d.sprawdzWpisyPrawne({ wiedza: path.join(REPO, 'src', 'content', 'wiedza'), dzis: '2026-12-20' });
  assert.ok(r.sprawdzone.length >= 3, r.sprawdzone.join(', '));
  assert.deepEqual(r.bledy, []);
});

test('termin przeglądu: po terminie i 14 dni przed ostrzeżenie, za 15 i 30 dni nic; szkic pominięty, zła data to błąd (#469)', () => {
  const wiedza = tmp('revagy-daty-przeglad-');
  const zTerminem = (data, szkic = false) => `---\ntytul: "Wpis"\nprzegladDo: "${data}"\n${szkic ? 'szkic: true\n' : ''}---\n\nTreść.\n`;
  zapisz(wiedza, 'miniony.md', zTerminem('2026-12-19'));
  zapisz(wiedza, 'dzis-14.md', zTerminem('2027-01-03'));
  zapisz(wiedza, 'dzis-15.md', zTerminem('2027-01-04'));
  zapisz(wiedza, 'za-30-dni.md', zTerminem('2027-01-19'));
  zapisz(wiedza, 'szkic.md', zTerminem('2026-01-01', true));
  zapisz(wiedza, 'bez-pola.md', '---\ntytul: "Wpis"\n---\n\nTreść.\n');
  zapisz(wiedza, 'zla-data.md', zTerminem('2026-13-40'));
  const r = d.sprawdzTerminyPrzegladu({ wiedza, dzis: '2026-12-20' });
  assert.equal(r.ostrzezenia.length, 2, r.ostrzezenia.join('\n'));
  assert.match(r.ostrzezenia[0], /wiedza\/dzis-14: do terminu przeglądu 2027-01-03 zostało 14 dni/);
  assert.match(r.ostrzezenia[1], /wiedza\/miniony: termin przeglądu 2026-12-19 minął 1 dni temu/);
  assert.equal(r.bledy.length, 1);
  assert.match(r.bledy[0], /wiedza\/zla-data: zła data przegladDo/);
});

test('daty CLI: ostrzeżenia dają kod 0, błąd kod 1, bez --dist kod 2', () => {
  const root = repoStron();
  const wiedza = tmp('revagy-daty-wiedza-');
  zapisz(wiedza, 'starszy.md', wpis(['2026-05-01']));
  const dist = distZSecurity('2027-01-10T00:00:00.000Z');
  const ok = uruchom([SKRYPT, `--dist=${dist}`, `--root=${root}`, `--wiedza=${wiedza}`, '--dzis=2026-12-20']);
  assert.equal(ok.kod, 0, ok.out + ok.err);
  assert.match(ok.out, /daty zmian stron: pominięte/);
  assert.match(ok.out, /OSTRZEŻENIE: security\.txt: do Expires/);
  assert.match(ok.out, /OSTRZEŻENIE: wiedza\/starszy/);
  assert.match(ok.out, /OK \(ostrzeżeń: 2\)/);
  const zle = uruchom([SKRYPT, `--dist=${dist}`, `--root=${root}`, `--wiedza=${wiedza}`, '--dzis=2027-02-01']);
  assert.equal(zle.kod, 1, zle.out + zle.err);
  assert.match(zle.err, /BŁĄD: security\.txt: Expires .* minęło/);
  assert.equal(uruchom([SKRYPT]).kod, 2);
  assert.equal(uruchom([SKRYPT, `--dist=${dist}`, '--dzis=2027-13-01']).kod, 2);
});

test('check-all: krok „daty” jest w łańcuchu check:dist', () => {
  const src = fs.readFileSync(path.join(TOOLS, 'check-all.cjs'), 'utf8');
  assert.match(src, /name: 'daty', file: 'tools\/lib\/daty-kontrole\.cjs'/);
});
