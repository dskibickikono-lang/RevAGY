#!/usr/bin/env node
/* Notatki wydania (#340): co wchodzi na stronę między dwoma wydaniami.
   Użycie:  node tools/notatki-wydania.cjs <poprzedni-sha> <nowy-sha> [--data=RRRR-MM-DD]
   Czyta wyłącznie lokalną historię gita (git log --first-parent), nie łączy się z siecią i niczego nie publikuje.
   Wynik (Markdown na stdout) wkleja się do karty wydania i do GitHub Release z tagiem wydanie-RRRR-MM-DD.
   Podział według zmienionych plików: „Strona” (src/, public/, integrations/), „Serwer” (deploy/), reszta to
   „Narzędzia i dokumentacja”. PR ze zmianą strony i serwera jest w obu działach: serwer wymaga osobnego kroku wydania. */
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const REPO = 'https://github.com/dskibickikono-lang/RevAGY';
const DZIALY = [
  ['strona', 'Strona'],
  ['serwer', 'Serwer (osobny krok wydania)'],
  ['narzedzia', 'Narzędzia i dokumentacja'],
];

function dzialyZmiany(pliki) {
  const strona = pliki.some((p) => /^(src|public|integrations)\//.test(p) || p === 'astro.config.mjs');
  const serwer = pliki.some((p) => p.startsWith('deploy/') && !p.startsWith('deploy/ci-runner/') && !p.endsWith('.md'));
  return [strona && 'strona', serwer && 'serwer', !strona && !serwer && 'narzedzia'].filter(Boolean);
}

/** Numer PR i tytuł z commita scalenia („Merge pull request #N” + tytuł w treści) albo ze scalenia squash („tytuł (#N)”). */
function opisCommita({ temat, tresc, tytulGalezi }) {
  const merge = /^Merge pull request #(\d+) from /.exec(temat);
  if (merge) return { pr: Number(merge[1]), tytul: tresc.split('\n').map((w) => w.trim()).find(Boolean) || tytulGalezi || temat };
  const squash = /^(.*) \(#(\d+)\)$/.exec(temat);
  return squash ? { pr: Number(squash[2]), tytul: squash[1] } : { pr: null, tytul: temat };
}

function notatki(zmiany, { poprzedni, nowy, data }) {
  const linie = [`# Wydanie ${data}`, '', `Zmiany od \`${poprzedni.slice(0, 7)}\` do \`${nowy.slice(0, 7)}\` ([porównanie](${REPO}/compare/${poprzedni}...${nowy})).`];
  for (const [klucz, nazwa] of DZIALY) {
    const w = zmiany.filter((z) => z.dzialy.includes(klucz));
    linie.push('', `## ${nazwa}`, '', ...(w.length ? w.map((z) => `- ${z.tytul} (${z.pr ? `[#${z.pr}](${REPO}/pull/${z.pr})` : `\`${z.sha.slice(0, 7)}\``})`) : ['Bez zmian.']));
  }
  return `${linie.join('\n')}\n`;
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

function pelnySha(cwd, ref) {
  // „--” i kontrola kształtu: argument użytkownika nie może stać się opcją gita.
  if (!/^[0-9A-Za-z][\w./-]*$/.test(ref)) throw new Error(`zły commit: ${ref}`);
  try { return git(cwd, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`).trim(); } catch { throw new Error(`nie ma commita „${ref}” w lokalnej historii (git fetch origin main; płytki klon: git fetch --unshallow)`); }
}

function zbierzZmiany(cwd, poprzedni, nowy) {
  try { git(cwd, 'merge-base', '--is-ancestor', poprzedni, nowy); } catch { throw new Error(`${poprzedni.slice(0, 7)} nie jest przodkiem ${nowy.slice(0, 7)}: podaj najpierw poprzednie wydanie, potem nowe`); }
  return git(cwd, 'log', '--first-parent', '--format=%H%x1f%P%x1f%s%x1f%b%x1e', `${poprzedni}..${nowy}`).split('\x1e').map((x) => x.trim()).filter(Boolean).map((wpis) => {
    const [sha, rodzice, temat, tresc = ''] = wpis.split('\x1f');
    const [pierwszy, drugi] = rodzice.split(' ');
    // Scalenie bez tytułu PR w treści: temat najstarszego commita gałęzi.
    const tytulGalezi = drugi ? git(cwd, 'log', '--no-merges', '--reverse', '--format=%s', `${pierwszy}..${drugi}`).split('\n')[0] : '';
    const pliki = git(cwd, 'diff', '--name-only', '-z', pierwszy, sha).split('\0').filter(Boolean);
    return { sha, ...opisCommita({ temat, tresc, tytulGalezi }), dzialy: dzialyZmiany(pliki) };
  });
}

function main(argv) {
  const data = (argv.find((a) => a.startsWith('--data=')) || '').slice('--data='.length) || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  const refy = argv.filter((a) => !a.startsWith('--'));
  if (refy.length !== 2 || !/^\d{4}-\d{2}-\d{2}$/.test(data)) throw new Error('użycie: node tools/notatki-wydania.cjs <poprzedni-sha> <nowy-sha> [--data=RRRR-MM-DD]');
  const [poprzedni, nowy] = refy.map((r) => pelnySha(ROOT, r));
  process.stdout.write(notatki(zbierzZmiany(ROOT, poprzedni, nowy), { poprzedni, nowy, data }));
}

if (require.main === module) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(`[notatki-wydania] ${e.message}`); process.exitCode = 1; }
}
module.exports = { dzialyZmiany, opisCommita, notatki, zbierzZmiany, pelnySha };
