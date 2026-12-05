#!/usr/bin/env node
/* Build gałęzi bazowej do porównań strony głównej (D-068, plan T-20261205-008 krok 4).
   Zastępuje ręcznie odnawianą migawkę tools/baseline/index.html: bazą jest zwykły build wskazanego commita.

   node tools/zbuduj-baze.cjs <ref> --wyjscie=<katalog>

   Tworzy tymczasowe drzewo robocze (git worktree) dla <ref>, podpina node_modules bieżącego repozytorium,
   buduje stronę (te same zmienne środowiska, w tym PUBLIC_TURNSTILE_SITEKEY) i kopiuje dist/ do <katalog>.
   Potem usuwa drzewo robocze. Pamięć podręczna kolekcji Astro (node_modules/.astro) jest czyszczona przed
   i po buildzie, bo dzielą ją oba drzewa.
   Użycie bazy: REVAGY_BAZA_DIST=<katalog> (tools/lib/baza.cjs) dla compare-home i testu dymnego,
   --baza=<katalog> dla tools/zrzuty-glownej.cjs.
   Lokalnie: node tools/zbuduj-baze.cjs origin/main --wyjscie=/tmp/baza-dist
   Kody: 0 gotowe, 1 błąd git albo buildu, 2 zły sposób wywołania. */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function main(argv = process.argv.slice(2), repoRoot = path.join(__dirname, '..')) {
  const ref = argv.find((a) => !a.startsWith('--'));
  const wy = (argv.find((a) => a.startsWith('--wyjscie=')) || '').slice('--wyjscie='.length);
  if (!ref || !wy) { console.error('Użycie: node tools/zbuduj-baze.cjs <ref> --wyjscie=<katalog>'); return 2; }
  const cel = path.resolve(wy);
  const drzewo = fs.mkdtempSync(path.join(os.tmpdir(), 'revagy-baza-'));
  const git = (...a) => execFileSync('git', ['-C', repoRoot, ...a], { stdio: ['ignore', 'pipe', 'inherit'] });
  const cache = path.join(repoRoot, 'node_modules', '.astro');
  try {
    git('worktree', 'add', '--detach', drzewo, ref);
    fs.symlinkSync(path.join(repoRoot, 'node_modules'), path.join(drzewo, 'node_modules'), 'dir');
    fs.rmSync(cache, { recursive: true, force: true });
    execFileSync(process.execPath, [path.join(repoRoot, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build'], { cwd: drzewo, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' } });
    fs.rmSync(cel, { recursive: true, force: true });
    fs.cpSync(path.join(drzewo, 'dist'), cel, { recursive: true });
    console.log(`Baza ${ref} (${git('rev-parse', '--short', ref).toString().trim()}) zbudowana: ${cel}`);
    return 0;
  } catch (e) {
    console.error(`BŁĄD: zbuduj-baze: ${e.message}`);
    return 1;
  } finally {
    fs.rmSync(cache, { recursive: true, force: true });
    try { git('worktree', 'remove', '--force', drzewo); } catch { fs.rmSync(drzewo, { recursive: true, force: true }); }
  }
}

if (require.main === module) process.exitCode = main();

module.exports = { main };
