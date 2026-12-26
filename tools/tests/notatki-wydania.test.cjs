'use strict';
/* Notatki wydania (#340): tytuły PR, podział na działy i historia w tymczasowym repozytorium. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { dzialyZmiany, opisCommita, notatki, zbierzZmiany, pelnySha } = require('../notatki-wydania.cjs');

test('dział według plików: strona i serwer razem, karta i opis hosta to dokumentacja', () => {
  assert.deepEqual(dzialyZmiany(['src/pages/kontakt.astro', 'kono-state/tasks/T.md']), ['strona']);
  assert.deepEqual(dzialyZmiany(['public/a.css', 'deploy/nginx/revagy.pl.conf']), ['strona', 'serwer']);
  assert.deepEqual(dzialyZmiany(['deploy/HOST.md', 'deploy/ci-runner/Dockerfile', 'tools/x.cjs']), ['narzedzia']);
});

test('tytuł: treść scalenia, najstarszy commit gałęzi, squash, zwykły commit', () => {
  const temat = 'Merge pull request #12 from wlasciciel/galaz';
  assert.deepEqual(opisCommita({ temat, tresc: '\nNowy formularz\n\nopis' }), { pr: 12, tytul: 'Nowy formularz' });
  assert.deepEqual(opisCommita({ temat, tresc: '', tytulGalezi: 'fix: menu' }), { pr: 12, tytul: 'fix: menu' });
  assert.deepEqual(opisCommita({ temat: 'feat: x (#7)', tresc: '' }), { pr: 7, tytul: 'feat: x' });
  assert.deepEqual(opisCommita({ temat: 'poprawka', tresc: '' }), { pr: null, tytul: 'poprawka' });
});

test('historia: PR raz, bez commitów z gałęzi; zła kolejność i nieznany commit = błąd', () => {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-notatki-'));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd: kat, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const zapisz = (plik, temat) => {
    fs.mkdirSync(path.dirname(path.join(kat, plik)), { recursive: true });
    fs.writeFileSync(path.join(kat, plik), temat);
    git('add', '-A');
    git('commit', '-q', '-m', temat);
  };
  try {
    git('init', '-q', '-b', 'main');
    zapisz('README.md', 'start');
    const start = git('rev-parse', 'HEAD');
    git('checkout', '-q', '-b', 'galaz');
    zapisz('src/a.astro', 'feat: strona');
    zapisz('src/a.astro', 'poprawka po przeglądzie');
    git('checkout', '-q', 'main');
    git('merge', '-q', '--no-ff', '-m', 'Merge pull request #5 from o/galaz', 'galaz');
    const koniec = pelnySha(kat, 'HEAD');
    const zmiany = zbierzZmiany(kat, start, koniec);
    assert.deepEqual(zmiany.map(({ pr, tytul, dzialy }) => ({ pr, tytul, dzialy })), [{ pr: 5, tytul: 'feat: strona', dzialy: ['strona'] }]);
    const md = notatki(zmiany, { poprzedni: start, nowy: koniec, data: '2026-12-26' });
    assert.match(md, /^# Wydanie 2026-12-26\n/);
    assert.match(md, /## Strona\n\n- feat: strona \(\[#5\]\(https:\/\/github\.com\/[^)]+\/pull\/5\)\)\n/);
    assert.match(md, /## Serwer \(osobny krok wydania\)\n\nBez zmian\./);
    assert.throws(() => zbierzZmiany(kat, koniec, start), /nie jest przodkiem/);
    assert.throws(() => pelnySha(kat, 'abcdef1'), /nie ma commita/);
    assert.throws(() => pelnySha(kat, '--output=x'), /zły commit/);
  } finally {
    fs.rmSync(kat, { recursive: true, force: true });
  }
});
