// Wspólna kontrola plików danych wpisywanych przez właściciela (#116): każde pole to null albo niepusty tekst
// bez miejsca {{…}}. Wywoływana przy imporcie pliku danych, więc błąd zatrzymuje build.

/**
 * @param {string} plik ścieżka pliku danych do komunikatu, np. 'src/data/oferta.mjs'
 * @param {Record<string, unknown>} dane obiekt z polami właściciela
 */
export function sprawdzPolaWlasciciela(plik, dane) {
  for (const [pole, wartosc] of Object.entries(dane)) {
    if (wartosc === null) continue;
    if (typeof wartosc !== 'string' || !wartosc.trim()) {
      throw new Error(`${plik}: pole „${pole}” musi być null albo niepustym tekstem.`);
    }
    if (/\{\{|\}\}/.test(wartosc)) {
      throw new Error(`${plik}: pole „${pole}” zawiera miejsce {{…}}. Wpisz wartość albo zostaw null.`);
    }
  }
}
