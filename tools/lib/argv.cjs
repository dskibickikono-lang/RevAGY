'use strict';
// Wspólny odczyt opcji wiersza poleceń narzędzi w tools/ (#119): `--nazwa=wartość`.
// opcja: tekst po znaku „=” albo null, gdy opcji nie ma. opcjaSciezki: to samo jako ścieżka bezwzględna.

const path = require('node:path');

function opcja(argv, nazwa) {
  const przedrostek = `--${nazwa}=`;
  const a = argv.find((x) => x.startsWith(przedrostek));
  return a ? a.slice(przedrostek.length) : null;
}

/** Opcja ze ścieżką: path.resolve(wartość), gdy opcja jest (także pusta: wtedy katalog bieżący), inaczej `domyslna`. */
function opcjaSciezki(argv, nazwa, domyslna = null) {
  const a = opcja(argv, nazwa);
  return a !== null ? path.resolve(a) : domyslna;
}

module.exports = { opcja, opcjaSciezki };
