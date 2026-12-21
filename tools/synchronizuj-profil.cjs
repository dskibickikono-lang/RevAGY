'use strict';
// node tools/synchronizuj-profil.cjs <prywatny-rejestr.md> [--zapisz]
// Bez flagi tylko kontrola zgodności. Nigdy nie wypisuj treści źródła w logu.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { sprawdzJsonTresc } = require('./lib/tresc-maszynowe.cjs');
const { wszystkieNazwy } = require('./lib/tresc.cjs');

const cel = path.join(__dirname, '../src/data/profil.json');

function sprawdzKsztalt(wartosc, wzor) {
  if (Array.isArray(wzor)) {
    if (!Array.isArray(wartosc) || !wartosc.length) throw Error('Oczekiwano listy wpisów.');
    return wartosc.map(element => sprawdzKsztalt(element, wzor[0]));
  }
  if (typeof wzor === 'string') {
    if (typeof wartosc !== 'string' || !wartosc.trim() || /[@<>\\]|https?:|[A-Za-z]:\/|[\r\n]/i.test(wartosc)) {
      throw Error('Niedozwolony tekst w profilu publicznym.');
    }
    return wartosc;
  }
  const klucze = Object.keys(wzor);
  if (!wartosc || typeof wartosc !== 'object' || Array.isArray(wartosc)
      || Object.keys(wartosc).length !== klucze.length || !klucze.every(k => Object.hasOwn(wartosc, k))) {
    throw Error('Niezgodne pola profilu publicznego.');
  }
  return Object.fromEntries(klucze.map(k => [k, sprawdzKsztalt(wartosc[k], wzor[k])]));
}

function wyodrebnij(tekst) {
  const marker = String.fromCharCode(96).repeat(3);
  const fragmenty = tekst.replaceAll('\r\n', '\n').split(marker + 'revagy-public-v1\n');
  if (fragmenty.length !== 2) throw Error('Wymagany jeden blok revagy-public-v1.');
  const koniec = fragmenty[1].indexOf('\n' + marker);
  if (koniec < 0) throw Error('Brak końca bloku.');
  let dane;
  try {
    dane = JSON.parse(fragmenty[1].slice(0, koniec));
  } catch (blad) {
    if (!(blad instanceof SyntaxError)) throw blad;
    // Komunikat parsera może zawierać treść prywatnego źródła.
  }
  if (dane === undefined) throw Error('Błędny JSON w wydzielonym bloku.');
  const profil = sprawdzKsztalt(dane, JSON.parse(fs.readFileSync(cel, 'utf8')));
  const bledy = sprawdzJsonTresc({
    dane: profil,
    rejestr: require('./rejestr-twierdzen.json'),
    nazwy: wszystkieNazwy(require('./nazwy-systemow.json')),
    frazy: require('./zakazane-frazy.json').frazy,
  });
  if (bledy.length) throw Error('Profil nie przeszedł kontroli treści. Sprawdź frazy i rejestr liczb.');
  return JSON.stringify(profil, null, 2) + '\n';
}

if (require.main === module) {
  const [plik, tryb, ...reszta] = process.argv.slice(2);
  if (!plik || (tryb && tryb !== '--zapisz') || reszta.length) throw Error('Podaj ścieżkę do rejestru i opcjonalnie --zapisz.');
  const wynik = wyodrebnij(fs.readFileSync(plik, 'utf8'));
  if (wynik === fs.readFileSync(cel, 'utf8').replaceAll('\r\n', '\n')) {
    console.log('Profil zgodny.');
  } else if (tryb === '--zapisz') {
    const tmp = cel + '.' + randomUUID();
    try {
      fs.writeFileSync(tmp, wynik, { flag: 'wx' });
      fs.renameSync(tmp, cel);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
    console.log('Profil zaktualizowany. Sprawdź git diff przed publikacją.');
  } else {
    console.error('Profil wymaga synchronizacji.');
    process.exitCode = 1;
  }
}
module.exports = { wyodrebnij };
