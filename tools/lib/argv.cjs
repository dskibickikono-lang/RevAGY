'use strict';
// Wspólny odczyt opcji wiersza poleceń narzędzi w tools/ (#119): `--nazwa=wartość`.
// Zwraca tekst po znaku „=” albo null, gdy opcji nie ma. Narzędzie samo decyduje, czy to ścieżka (path.resolve).

function opcja(argv, nazwa) {
  const przedrostek = `--${nazwa}=`;
  const a = argv.find((x) => x.startsWith(przedrostek));
  return a ? a.slice(przedrostek.length) : null;
}

module.exports = { opcja };
