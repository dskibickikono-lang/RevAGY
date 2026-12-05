// Wspólne ustawienia podstron (D-031). Czyta je src/layouts/PodstronaLayout.astro
// i komponenty z src/components/. Plik .mjs, żeby dało się go sprawdzić zwykłym `node`.

import { MARKA } from './marka.mjs';
import { jestDataKalendarzowa } from './daty.mjs';

// Nazwa pliku w katalogu głównym albo w podkatalogu (#110), np. 'finanse.html', 'wiedza/ksef-faktury-kosztowe.html'.
const SEGMENT = '[a-z0-9]+(?:-[a-z0-9]+)*';
export const PLIK = new RegExp(`^(?:${SEGMENT}/)*${SEGMENT}\\.html$`);

// Pełny adres podstrony z nazwy pliku, np. 'integracja-systemow.html'
// → 'https://revagy.pl/integracja-systemow.html', 'wiedza/finanse.html' → 'https://revagy.pl/wiedza/finanse.html'.
// Z niego powstają adres kanoniczny i og:url.
export function adresStrony(plik) {
  if (typeof plik !== 'string' || !PLIK.test(plik)) {
    throw new Error(`Podstrona: nieprawidłowa nazwa pliku „${plik}”. Oczekiwano np. „integracja-systemow.html” albo „wiedza/finanse.html”.`);
  }
  return new URL(plik, MARKA.url).href;
}

// Data w formacie RRRR-MM-DD, istniejąca w kalendarzu; błąd builda przy złym zapisie
// (także '2026-02-31', które Date.parse zamienia po cichu na 3 marca — S-09).
export function sprawdzDate(data, pole) {
  if (!jestDataKalendarzowa(data)) {
    throw new Error(`Podstrona: pole „${pole}” musi mieć postać RRRR-MM-DD (jest: ${JSON.stringify(data)}).`);
  }
  return data;
}

const MIESIACE = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

// '2026-11-21' → '21 listopada 2026'
export function dataSlownie(data) {
  const [r, m, d] = sprawdzDate(data, 'data').split('-').map(Number);
  return `${d} ${MIESIACE[m - 1]} ${r}`;
}
