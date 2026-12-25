'use strict';
/* Workflowy gotowe na prywatne repozytorium i własny runner (karta T-20261225-030): wybór maszyny jedną zmienną repo,
   pobieranie commitów z logowaniem, krótkie przechowywanie artefaktów i brak sudo na własnym runnerze. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { REPO } = require('./pomoc.cjs');

const KATALOG = path.join(REPO, '.github', 'workflows');
const SKRYPT = path.join(REPO, 'tools', 'ci', 'pobierz-commit.sh');
const MASZYNA = `\${{ vars.REVAGY_CI_RUNNER == 'self' && fromJSON('["self-hosted","linux","x64","revagy-ci"]') || 'ubuntu-latest' }}`;
// Kontrola produkcji zostaje na maszynie GitHuba: runner obok strony nie ma dostępu do własnego serwera.
const TYLKO_GITHUB = ['kontrola-produkcji.yml'];

const workflowy = fs.readdirSync(KATALOG).filter((f) => f.endsWith('.yml')).sort()
  .map((plik) => ({ plik, tekst: fs.readFileSync(path.join(KATALOG, plik), 'utf8') }));
const bezKomentarzy = (tekst) => tekst.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
/** Kroki jobów: od „- ” na poziomie listy steps do następnego takiego wiersza. */
const kroki = (tekst) => bezKomentarzy(tekst).split(/\n(?= {6}- )/).slice(1);

test('CI: każdy job wybiera maszynę zmienną REVAGY_CI_RUNNER, kontrola produkcji zostaje na GitHubie', () => {
  for (const { plik, tekst } of workflowy) {
    const maszyny = [...bezKomentarzy(tekst).matchAll(/^ {4}runs-on: (.+)$/gm)].map((m) => m[1]);
    assert.ok(maszyny.length > 0, `${plik}: brak runs-on`);
    const oczekiwana = TYLKO_GITHUB.includes(plik) ? 'ubuntu-latest' : MASZYNA;
    for (const m of maszyny) assert.equal(m, oczekiwana, plik);
  }
});

test('CI: commity pobiera tylko tools/ci/pobierz-commit.sh, z tokenem w tym samym kroku', () => {
  let uzycia = 0;
  for (const { plik, tekst } of workflowy) {
    assert.doesNotMatch(bezKomentarzy(tekst), /git fetch/, `${plik}: git fetch bez logowania nie działa w prywatnym repo`);
    for (const krok of kroki(tekst)) {
      if (!krok.includes('pobierz-commit.sh')) continue;
      uzycia += 1;
      assert.match(krok, /GH_TOKEN: \$\{\{ github\.token \}\}/, `${plik}: brak GH_TOKEN w kroku`);
    }
  }
  assert.ok(uzycia >= 5, `za mało użyć skryptu: ${uzycia}`);
});

test('CI: sudo i --with-deps tylko w krokach dla maszyny GitHuba', () => {
  for (const { plik, tekst } of workflowy) {
    if (TYLKO_GITHUB.includes(plik)) continue;
    for (const krok of kroki(tekst)) {
      if (!/\bsudo\b|--with-deps/.test(krok)) continue;
      assert.match(krok, /^ +if: .*runner\.environment == 'github-hosted'/m, `${plik}: ${krok.split('\n')[0]}`);
    }
  }
});

test('CI: na własnym runnerze artefakty żyją najwyżej 5 dni', () => {
  for (const { plik, tekst } of workflowy) {
    for (const [, wartosc] of bezKomentarzy(tekst).matchAll(/retention-days: (.+)/g)) {
      const m = /^\$\{\{ vars\.REVAGY_CI_RUNNER == 'self' && (?:\(github\.event_name == 'pull_request' && (\d+) \|\| (\d+)\)|(\d+)) \|\| \d+ \}\}$/.exec(wartosc);
      assert.ok(m, `${plik}: retention-days ${wartosc}`);
      for (const dni of m.slice(1).filter(Boolean)) assert.ok(Number(dni) >= 1 && Number(dni) <= 5, `${plik}: ${dni} dni`);
    }
  }
});

test('CI: atestacja tylko w publicznym repo (GitHub Pro nie obejmuje prywatnych)', () => {
  const ci = workflowy.find((w) => w.plik === 'ci.yml').tekst;
  const job = /\n {2}atestacja:\n([\s\S]*?)\n {4}steps:/.exec(ci);
  assert.ok(job, 'brak joba atestacja');
  assert.match(job[1], /^ {4}if: .*!github\.event\.repository\.private/m);
});

test('pobierz-commit.sh: bez tokenu albo bez argumentów kończy się kodem 2', () => {
  const env = { ...process.env };
  delete env.GH_TOKEN;
  assert.equal(spawnSync('sh', [SKRYPT, 'main'], { env }).status, 2);
  assert.equal(spawnSync('sh', [SKRYPT], { env: { ...env, GH_TOKEN: 'x' } }).status, 2);
});

test('pobierz-commit.sh: token idzie w środowisku, nie w argumentach gita ani w wyjściu', () => {
  const kat = fs.mkdtempSync(path.join(os.tmpdir(), 'pobierz-commit-'));
  try {
    const zapis = path.join(kat, 'zapis.txt');
    fs.writeFileSync(path.join(kat, 'git'),
      '#!/bin/sh\nprintf "%s\\n" "$*" "$GIT_CONFIG_COUNT" "$GIT_CONFIG_KEY_0" "$GIT_CONFIG_VALUE_0" > "$ZAPIS"\n', { mode: 0o755 });
    const r = spawnSync('sh', [SKRYPT, 'abc', 'def'], {
      env: { ...process.env, PATH: `${kat}:${process.env.PATH}`, ZAPIS: zapis, GH_TOKEN: 'token-testowy', GITHUB_SERVER_URL: 'https://github.com' },
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
    const [argumenty, liczba, klucz, naglowek] = fs.readFileSync(zapis, 'utf8').split('\n');
    assert.equal(argumenty, 'fetch --no-tags --depth=1 origin abc def');
    assert.equal(liczba, '1');
    assert.equal(klucz, 'http.https://github.com/.extraheader');
    assert.equal(naglowek, `AUTHORIZATION: basic ${Buffer.from('x-access-token:token-testowy').toString('base64')}`);
    assert.doesNotMatch(r.stdout + r.stderr, /token-testowy|basic /);
  } finally {
    fs.rmSync(kat, { recursive: true, force: true });
  }
});
