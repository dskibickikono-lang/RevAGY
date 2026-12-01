// Daty w postaci RRRR-MM-DD z jednego miejsca (S-09 z audytu kodu T-028).
// Date.parse('2026-02-31') daje 3 marca zamiast błędu, więc data jest poprawna tylko wtedy,
// gdy po zamianie na datę i z powrotem na tekst wychodzi dokładnie ten sam zapis.
// Czytają ją src/config/podstrony.mjs, src/config/filmy.mjs i integrations/llms-txt.mjs.
// Ta sama reguła w CommonJS dla narzędzi kontrolnych: tools/lib/tresc.cjs (jestDataKalendarzowa).

const DATA = /^\d{4}-\d{2}-\d{2}$/;

export function jestDataKalendarzowa(data) {
  if (typeof data !== 'string' || !DATA.test(data)) return false;
  const czas = Date.parse(`${data}T00:00:00Z`);
  return !Number.isNaN(czas) && new Date(czas).toISOString().slice(0, 10) === data;
}
