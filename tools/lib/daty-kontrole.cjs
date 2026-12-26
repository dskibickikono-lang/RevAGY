#!/usr/bin/env node
/* Kontrole dat w łańcuchu check:dist (plan SEO W1, 20.12.2026). Krok „daty” w tools/check-all.cjs.
   node tools/lib/daty-kontrole.cjs --dist=<katalog> [--root=<repo>] [--wiedza=<katalog Markdown>] [--dzis=RRRR-MM-DD]

   1. Daty zmian stron (#324, wariant minimalny B): dla każdej strony src/pages/*.astro z datą `aktualizacja`
      (stała `const aktualizacja = '…'`, strona główna `sprawdzDate('…', 'aktualizacja')`, atrybut
      `aktualizacja="…"`) porównuje ją z datą ostatniego commita git tego pliku. Commit nowszy niż `aktualizacja`
      = OSTRZEŻENIE (nie błąd): data w mapie strony i w plikach dla agentów jest prawdopodobnie nieaktualna.
      Bez gita albo przy płytkiej historii (shallow clone w CI) kontrola jest pomijana z jedną linią informacji.
      Wpisy bloga (kolekcja, [wiedza].astro i src/pages/wiedza/) nie są tu sprawdzane. Strony niczego nie zmieniamy.
   2. security.txt (#341): pole Expires w <dist>/.well-known/security.txt. Mniej niż 60 dni do daty = OSTRZEŻENIE,
      data minęła = BŁĄD. Brak pliku albo pola Expires = BŁĄD (RFC 9116 wymaga pola).
   3. Wiek stanu prawnego (#327): wpisy src/content/wiedza/*.md z `temaPrawny: true` (bez szkiców, które nie trafiają
      do dist/). Najnowsza data `zrodla[].stan` starsza niż 180 dni = OSTRZEŻENIE z listą, starsza niż 365 dni = BŁĄD.
      Wpis prawny bez żadnej daty stanu = BŁĄD. Źródła są tylko czytane.
   4. Termin przeglądu (#469): wpis z polem `przegladDo` (dzień, po którym treść z terminem się starzeje), bez szkiców.
      Od 14 dni przed tą datą i po niej = OSTRZEŻENIE; zły format = BŁĄD.
   Kod 0: brak błędów (ostrzeżenia nie zatrzymują). Kod 1: błąd. Kod 2: zły sposób wywołania. */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { opcja, opcjaSciezki } = require('./argv.cjs');

const DZIEN_MS = 24 * 60 * 60 * 1000;
const SECURITY_OSTRZEZENIE_DNI = 60;
const PRAWO_OSTRZEZENIE_DNI = 180;
const PRAWO_BLAD_DNI = 365;
const PRZEGLAD_OSTRZEZENIE_DNI = 14;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

/** 'RRRR-MM-DD' → znacznik czasu północy UTC; zła data → NaN. */
function dzienUtc(data) {
  if (!DATA_RE.test(String(data))) return Number.NaN;
  const t = Date.parse(`${data}T00:00:00Z`);
  if (Number.isNaN(t)) return Number.NaN;
  return new Date(t).toISOString().slice(0, 10) === data ? t : Number.NaN;
}

/** Pełne dni między dwiema datami 'RRRR-MM-DD' (b − a). */
function dniMiedzy(a, b) {
  return Math.round((dzienUtc(b) - dzienUtc(a)) / DZIEN_MS);
}

function dzisiaj() {
  return new Date().toISOString().slice(0, 10);
}

// ---------- 1. Daty zmian stron (#324) ----------

/** Data `aktualizacja` z pliku strony .astro albo null, gdy strona jej nie deklaruje stałą datą. */
function dataAktualizacji(tekst) {
  const wzorce = [
    /\bconst\s+aktualizacja\s*=\s*sprawdzDate\(\s*['"](\d{4}-\d{2}-\d{2})['"]/,
    /\bconst\s+aktualizacja\s*=\s*['"](\d{4}-\d{2}-\d{2})['"]/,
    /\saktualizacja\s*=\s*['"](\d{4}-\d{2}-\d{2})['"]/,
  ];
  for (const re of wzorce) {
    const m = re.exec(tekst);
    if (m) return m[1];
  }
  return null;
}

/** Domyślne wywołanie gita: { kod, out } albo { blad } (brak programu git). */
function gitDomyslny(root, args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (r.error) return { blad: r.error.message };
  return { kod: r.status, out: String(r.stdout || '').trim() };
}

/** Czy historia git nadaje się do porównania: { ok: true } albo { ok: false, powod }. */
function stanHistorii(root, git = gitDomyslny) {
  const repo = git(root, ['rev-parse', '--is-inside-work-tree']);
  if (repo.blad) return { ok: false, powod: `git niedostępny (${repo.blad})` };
  if (repo.kod !== 0 || repo.out !== 'true') return { ok: false, powod: 'katalog nie jest repozytorium git' };
  const plytka = git(root, ['rev-parse', '--is-shallow-repository']);
  if (plytka.blad || plytka.kod !== 0) return { ok: false, powod: 'nie da się ustalić głębokości historii git' };
  if (plytka.out === 'true') return { ok: false, powod: 'płytka historia git (shallow clone); w CI potrzebne fetch-depth: 0' };
  return { ok: true };
}

/** Strony z src/pages/*.astro (bez podkatalogów, bez stron dynamicznych [..].astro). */
function stronyAstro(root) {
  const katalog = path.join(root, 'src', 'pages');
  if (!fs.existsSync(katalog)) return [];
  return fs.readdirSync(katalog, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.astro') && !d.name.startsWith('['))
    .map((d) => d.name)
    .sort();
}

/** Porównanie dat `aktualizacja` z ostatnim commitem pliku. Zwraca { pominiete, ostrzezenia, sprawdzone }. */
function sprawdzDatyStron({ root, git = gitDomyslny }) {
  const stan = stanHistorii(root, git);
  if (!stan.ok) return { pominiete: stan.powod, ostrzezenia: [], sprawdzone: 0 };
  const ostrzezenia = [];
  let sprawdzone = 0;
  for (const nazwa of stronyAstro(root)) {
    const rel = `src/pages/${nazwa}`;
    const data = dataAktualizacji(fs.readFileSync(path.join(root, rel), 'utf8'));
    if (!data) continue;
    const log = git(root, ['log', '-1', '--format=%cs', '--', rel]);
    if (log.blad || log.kod !== 0 || !DATA_RE.test(log.out)) continue; // plik jeszcze bez commita
    sprawdzone += 1;
    if (log.out > data) {
      ostrzezenia.push(`${rel}: aktualizacja ${data}, ale ostatni commit pliku ${log.out} (${dniMiedzy(data, log.out)} dni później); sprawdź, czy zmiana wymaga nowej daty (mapa strony, pliki dla agentów)`);
    }
  }
  return { pominiete: null, ostrzezenia, sprawdzone };
}

// ---------- 2. security.txt (#341) ----------

function sprawdzSecurityTxt({ dist, teraz = Date.now() }) {
  const p = path.join(dist, '.well-known', 'security.txt');
  if (!fs.existsSync(p)) return { bledy: [`brak pliku .well-known/security.txt w ${dist}`], ostrzezenia: [] };
  const m = /^Expires:\s*(\S+)\s*$/im.exec(fs.readFileSync(p, 'utf8'));
  if (!m) return { bledy: ['security.txt: brak pola Expires (RFC 9116)'], ostrzezenia: [] };
  const wygasa = Date.parse(m[1]);
  if (Number.isNaN(wygasa)) return { bledy: [`security.txt: niepoprawna data Expires „${m[1]}”`], ostrzezenia: [] };
  const dni = Math.floor((wygasa - teraz) / DZIEN_MS);
  if (wygasa <= teraz) return { bledy: [`security.txt: Expires ${m[1]} minęło; plik jest nieważny (RFC 9116), odnów datę w public/.well-known/security.txt`], ostrzezenia: [] };
  if (dni < SECURITY_OSTRZEZENIE_DNI) {
    return { bledy: [], ostrzezenia: [`security.txt: do Expires ${m[1]} zostało ${dni} dni (< ${SECURITY_OSTRZEZENIE_DNI}); odnów datę w public/.well-known/security.txt`] };
  }
  return { bledy: [], ostrzezenia: [], info: `security.txt: Expires ${m[1]} (za ${dni} dni)` };
}

// ---------- 3. Wiek stanu prawnego (#327) ----------

/** Frontmatter wpisu → { temaPrawny, szkic, stany[], przegladDo }. Czyta tylko pola potrzebne do kontroli. */
function poleWpisu(tekst) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(tekst);
  if (!m) return null;
  const fm = m[1];
  const linie = fm.split(/\r?\n/);
  const start = linie.findIndex((l) => /^zrodla:\s*$/.test(l));
  const stany = [];
  if (start >= 0) {
    for (let i = start + 1; i < linie.length && !/^[A-Za-z]/.test(linie[i]); i += 1) {
      const s = /^\s+(?:-\s+)?stan:\s*["']?(\d{4}-\d{2}-\d{2})["']?\s*$/.exec(linie[i]);
      if (s) stany.push(s[1]);
    }
  }
  return {
    temaPrawny: /^temaPrawny:\s*true\s*$/m.test(fm),
    szkic: /^szkic:\s*true\s*$/m.test(fm),
    stany,
    przegladDo: /^przegladDo:\s*["']?([^"'\s]+)["']?\s*$/m.exec(fm)?.[1] ?? null,
  };
}

function sprawdzWpisyPrawne({ wiedza, dzis = dzisiaj() }) {
  const bledy = [];
  const ostrzezenia = [];
  const sprawdzone = [];
  if (!fs.existsSync(wiedza)) return { bledy: [`brak katalogu wpisów ${wiedza}`], ostrzezenia, sprawdzone };
  for (const plik of fs.readdirSync(wiedza).filter((f) => f.endsWith('.md')).sort()) {
    const wpis = poleWpisu(fs.readFileSync(path.join(wiedza, plik), 'utf8'));
    if (!wpis || !wpis.temaPrawny || wpis.szkic) continue;
    const slug = plik.replace(/\.md$/, '');
    if (!wpis.stany.length) {
      bledy.push(`wiedza/${slug}: temat prawny bez daty stanu prawnego (zrodla[].stan)`);
      continue;
    }
    const najnowszy = wpis.stany.sort().at(-1);
    const wiek = dniMiedzy(najnowszy, dzis);
    sprawdzone.push(`${slug} (${najnowszy}, ${wiek} dni)`);
    if (wiek > PRAWO_BLAD_DNI) bledy.push(`wiedza/${slug}: stan prawny ${najnowszy} ma ${wiek} dni (> ${PRAWO_BLAD_DNI}); wpis wymaga przeglądu merytorycznego i nowej daty stanu`);
    else if (wiek > PRAWO_OSTRZEZENIE_DNI) ostrzezenia.push(`wiedza/${slug}: stan prawny ${najnowszy} ma ${wiek} dni (> ${PRAWO_OSTRZEZENIE_DNI}); zaplanuj przegląd wpisu`);
  }
  return { bledy, ostrzezenia, sprawdzone };
}

// ---------- 4. Termin przeglądu wpisu (#469) ----------

function sprawdzTerminyPrzegladu({ wiedza, dzis = dzisiaj() }) {
  const bledy = [];
  const ostrzezenia = [];
  if (!fs.existsSync(wiedza)) return { bledy, ostrzezenia }; // brak katalogu zgłasza sprawdzWpisyPrawne
  for (const plik of fs.readdirSync(wiedza).filter((f) => f.endsWith('.md')).sort()) {
    const wpis = poleWpisu(fs.readFileSync(path.join(wiedza, plik), 'utf8'));
    if (!wpis || !wpis.przegladDo || wpis.szkic) continue;
    const slug = plik.replace(/\.md$/, '');
    if (Number.isNaN(dzienUtc(wpis.przegladDo))) {
      bledy.push(`wiedza/${slug}: zła data przegladDo „${wpis.przegladDo}” (oczekiwano RRRR-MM-DD)`);
      continue;
    }
    const dni = dniMiedzy(dzis, wpis.przegladDo);
    const co = 'sprawdź terminy w treści i źródłach, potem ustaw nową datę przegladDo albo usuń pole';
    if (dni < 0) ostrzezenia.push(`wiedza/${slug}: termin przeglądu ${wpis.przegladDo} minął ${-dni} dni temu; ${co}`);
    else if (dni <= PRZEGLAD_OSTRZEZENIE_DNI) ostrzezenia.push(`wiedza/${slug}: do terminu przeglądu ${wpis.przegladDo} zostało ${dni} dni; ${co}`);
  }
  return { bledy, ostrzezenia };
}

// ---------- CLI ----------

function main(argv = process.argv.slice(2), { git = gitDomyslny } = {}) {
  const dist = opcjaSciezki(argv, 'dist', null);
  if (!dist) {
    console.error('Użycie: node tools/lib/daty-kontrole.cjs --dist=<katalog> [--root=<repo>] [--wiedza=<katalog>] [--dzis=RRRR-MM-DD]');
    return 2;
  }
  const root = opcjaSciezki(argv, 'root', path.join(__dirname, '..', '..'));
  const wiedza = opcjaSciezki(argv, 'wiedza', path.join(root, 'src', 'content', 'wiedza'));
  const dzisArg = opcja(argv, 'dzis') || '';
  if (dzisArg && Number.isNaN(dzienUtc(dzisArg))) {
    console.error(`[daty] zła wartość --dzis=${dzisArg} (oczekiwano RRRR-MM-DD)`);
    return 2;
  }
  const dzis = dzisArg || dzisiaj();
  const teraz = dzisArg ? dzienUtc(dzisArg) : Date.now();

  const bledy = [];
  const ostrzezenia = [];

  const strony = sprawdzDatyStron({ root, git });
  if (strony.pominiete) console.log(`[daty] daty zmian stron: pominięte (${strony.pominiete})`);
  else console.log(`[daty] daty zmian stron: sprawdzono ${strony.sprawdzone} stron, ostrzeżeń ${strony.ostrzezenia.length}`);
  ostrzezenia.push(...strony.ostrzezenia);

  const sec = sprawdzSecurityTxt({ dist, teraz });
  if (sec.info) console.log(`[daty] ${sec.info}`);
  bledy.push(...sec.bledy);
  ostrzezenia.push(...sec.ostrzezenia);

  const prawo = sprawdzWpisyPrawne({ wiedza, dzis });
  console.log(`[daty] wpisy prawne: ${prawo.sprawdzone.length ? prawo.sprawdzone.join(', ') : 'brak'}`);
  bledy.push(...prawo.bledy);
  ostrzezenia.push(...prawo.ostrzezenia);

  const przeglad = sprawdzTerminyPrzegladu({ wiedza, dzis });
  bledy.push(...przeglad.bledy);
  ostrzezenia.push(...przeglad.ostrzezenia);

  for (const o of ostrzezenia) console.log(`[daty] OSTRZEŻENIE: ${o}`);
  for (const b of bledy) console.error(`[daty] BŁĄD: ${b}`);
  if (bledy.length) return 1;
  console.log(`[daty] OK (ostrzeżeń: ${ostrzezenia.length})`);
  return 0;
}

if (require.main === module) process.exit(main());

module.exports = {
  dataAktualizacji, stanHistorii, sprawdzDatyStron, sprawdzSecurityTxt, poleWpisu, sprawdzWpisyPrawne, sprawdzTerminyPrzegladu, dniMiedzy, main,
  SECURITY_OSTRZEZENIE_DNI, PRAWO_OSTRZEZENIE_DNI, PRAWO_BLAD_DNI,
};
