'use strict';
/* Baza do porównania strony głównej: migawka index.html z gałęzi bazowej.
   Kolejność źródeł:
   1. plik ze zmiennej REVAGY_BAZA_PLIK,
   2. `git show <ref>:tools/baseline/index.html`, gdzie ref to REVAGY_BAZA_REF albo origin/$GITHUB_BASE_REF
      (w CI z GITHUB_BASE_REF najpierw `git fetch --no-tags --depth=1 origin $GITHUB_BASE_REF`),
   Brak obu: null (porównanie z bazą pominięte, sprawdzana tylko migawka).
   #98: nie ma już ręcznie utrzymywanego pliku tools/baseline/index.baza.html. W PR bazą jest migawka z gałęzi
   docelowej (GITHUB_BASE_REF), a na push do main poprzedni HEAD main: .github/workflows/ci.yml ustawia
   REVAGY_BAZA_REF=${{ github.event.before }}. Lokalnie: REVAGY_BAZA_REF=origin/main npm run check:dist.
   Fail-closed (T-03): gdy wskazano źródło 1 albo 2 (niepusta zmienna), a nie da się go wczytać (brak pliku,
   błąd git fetch, brak migawki w refie), funkcja rzuca błąd. Nie ma cichego przejścia do pliku lokalnego,
   bo wtedy PR mógłby przejść porównanie ze starą bazą. */

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const MIGAWKA = 'tools/baseline/index.html';

function git(repoRoot, args) {
  return execFileSync('git', ['-C', repoRoot, ...args], { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

const opisBledu = (e) => String((e && (e.stderr && e.stderr.length ? e.stderr : e.message)) || e).trim().split('\n')[0];

/** Ref gałęzi bazowej z REVAGY_BAZA_REF albo origin/$GITHUB_BASE_REF (z pobraniem). Pusty tekst: brak wskazania.
    Błąd pobrania rzuca wyjątek (T-03). Wspólne dla tools/compare-home.cjs, tools/smoke-test.cjs i tools/compare-film.cjs. */
function refBazy(repoRoot, env) {
  if (env.REVAGY_BAZA_REF) return { ref: env.REVAGY_BAZA_REF, zmienna: 'REVAGY_BAZA_REF' };
  if (!env.GITHUB_BASE_REF) return { ref: '', zmienna: '' };
  const galaz = env.GITHUB_BASE_REF;
  try {
    git(repoRoot, ['fetch', '--no-tags', '--depth=1', 'origin', `${galaz}:refs/remotes/origin/${galaz}`]);
  } catch (e) {
    throw new Error(`git fetch --no-tags --depth=1 origin ${galaz} (GITHUB_BASE_REF) nie powiódł się: ${opisBledu(e)}`);
  }
  return { ref: `origin/${galaz}`, zmienna: 'GITHUB_BASE_REF' };
}

/** Treść pliku z refa; błąd rzuca wyjątek z nazwą zmiennej, która wskazała ref. */
function plikZRefa(repoRoot, { ref, zmienna }, sciezka) {
  try {
    return git(repoRoot, ['show', `${ref}:${sciezka}`]).toString('utf8');
  } catch (e) {
    throw new Error(`brak ${sciezka} w ${ref} (${zmienna}): ${opisBledu(e)}`);
  }
}

/**
 * @param {{ repoRoot: string, env?: NodeJS.ProcessEnv, log?: (msg: string) => void }} opts
 * @returns {{ html: string, zrodlo: string } | null}
 */
function wczytajBaze({ repoRoot, env = process.env, log = () => {} } = {}) {
  if (!repoRoot) throw new Error('wczytajBaze: brak repoRoot');

  if (env.REVAGY_BAZA_PLIK) {
    const plik = path.resolve(repoRoot, env.REVAGY_BAZA_PLIK);
    if (!fs.existsSync(plik)) throw new Error(`REVAGY_BAZA_PLIK wskazuje nieistniejący plik: ${plik}`);
    return { html: fs.readFileSync(plik, 'utf8'), zrodlo: `plik ${env.REVAGY_BAZA_PLIK} (REVAGY_BAZA_PLIK)` };
  }

  const wskazanie = refBazy(repoRoot, env);
  if (wskazanie.ref) {
    const html = plikZRefa(repoRoot, wskazanie, MIGAWKA);
    log(`baza z ${wskazanie.ref} (${wskazanie.zmienna})`);
    return { html, zrodlo: `git ${wskazanie.ref}:${MIGAWKA}` };
  }

  return null;
}

module.exports = { wczytajBaze, refBazy, plikZRefa, MIGAWKA };
