'use strict';
/* Baza do porównania strony głównej: index.html z buildu gałęzi bazowej (D-068, plan T-20261205-008 krok 4).
   Nie ma już ręcznie odnawianej migawki tools/baseline/index.html. Bazę buduje tools/zbuduj-baze.cjs
   (w CI: gałąź docelowa PR albo poprzedni HEAD main), a narzędzia czytają ją ze zmiennych:
   1. REVAGY_BAZA_PLIK — plik index.html bazy,
   2. REVAGY_BAZA_DIST — katalog wynikowy bazy (czytany <katalog>/index.html).
   Brak obu: null (porównanie z bazą pominięte).
   Fail-closed (T-03): wskazane, a niedostępne źródło to błąd, bez cichego przejścia do innego źródła.
   Lokalnie: node tools/zbuduj-baze.cjs origin/main --wyjscie=/tmp/baza-dist, potem REVAGY_BAZA_DIST=/tmp/baza-dist. */

const fs = require('node:fs');
const path = require('node:path');

/**
 * @param {{ repoRoot: string, env?: NodeJS.ProcessEnv, log?: (msg: string) => void }} opts
 * @returns {{ html: string, zrodlo: string } | null}
 */
function wczytajBaze({ repoRoot, env = process.env, log = () => {} } = {}) {
  if (!repoRoot) throw new Error('wczytajBaze: brak repoRoot');
  for (const [zmienna, doPliku] of [['REVAGY_BAZA_PLIK', (p) => p], ['REVAGY_BAZA_DIST', (p) => path.join(p, 'index.html')]]) {
    if (!env[zmienna]) continue;
    const plik = doPliku(path.resolve(repoRoot, env[zmienna]));
    if (!fs.existsSync(plik)) throw new Error(`${zmienna} wskazuje nieistniejący plik: ${plik}`);
    log(`baza z ${plik} (${zmienna})`);
    return { html: fs.readFileSync(plik, 'utf8'), zrodlo: `${env[zmienna]} (${zmienna})` };
  }
  return null;
}

module.exports = { wczytajBaze };
