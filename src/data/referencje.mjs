// Listy referencyjne klientów (karta T-20261224-020): sekcja #referencje na stronie głównej i na /wdrozenia.html.
// Repozytorium jest publiczne. Treść cytatu, nazwę spółki i dane osoby wpisujemy dopiero po porównaniu z podpisanym
// listem i po pisemnej zgodzie spółki oraz osoby (D-034). Do tego czasu pola zostają puste (null, false),
// a strona nie pokazuje sekcji. Kontrole: tools/tests/referencje.test.cjs.
//
// Pola listu:
//   nazwaSpolki      pełna nazwa z listu
//   powiazanie       'Grupa KONO' albo 'brak'; null = niesprawdzone, więc listu nie pokazujemy (D-020, D-055)
//   cytat            dosłowny fragment podpisanego listu, bez cudzysłowu
//   osoba, rola      osoba podpisana pod listem i jej stanowisko
//   zgodaSpolki      pisemna zgoda spółki na publikację nazwy i cytatu
//   zgodaOsoby       pisemna zgoda osoby na podanie imienia, nazwiska i stanowiska
//   zgodnyZeSkanem   cytat porównany słowo po słowie z podpisanym listem
//   naGlownej        list trafia na stronę główną (dokładnie trzy; pierwszy jest wyróżniony)
//   wdrozenie        identyfikator opisu z src/data/dowody.mjs albo null

const PUSTY = {
  nazwaSpolki: null, powiazanie: null, cytat: null, osoba: null, rola: null,
  zgodaSpolki: false, zgodaOsoby: false, zgodnyZeSkanem: false, naGlownej: false, wdrozenie: null,
};

export const REFERENCJE = {
  // Zdanie pod cytatami, gdy któryś list ma powiązanie 'Grupa KONO'. Tekst zatwierdza właściciel (D-055).
  zdanieUjawnienia: null,
  listy: [
    { ...PUSTY, id: 'list-1', naGlownej: true },
    { ...PUSTY, id: 'list-2', naGlownej: true },
    { ...PUSTY, id: 'list-3', naGlownej: true },
    { ...PUSTY, id: 'list-4' },
    { ...PUSTY, id: 'list-5' },
    { ...PUSTY, id: 'list-6' },
  ],
};

export const NA_GLOWNEJ = 3;
const GRUPA = 'Grupa KONO';
const POWIAZANIA = [GRUPA, 'brak'];
const tekst = (v) => typeof v === 'string' && v.trim() !== '';

/** Czy list ma komplet treści, zgody i porównanie ze skanem. Tylko taki list wolno pokazać. */
export function gotowyDoPublikacji(l) {
  return [l.nazwaSpolki, l.cytat, l.osoba, l.rola].every(tekst)
    && POWIAZANIA.includes(l.powiazanie)
    && l.zgodaSpolki === true && l.zgodaOsoby === true && l.zgodnyZeSkanem === true;
}

/**
 * Listy do pokazania. Strona główna: wszystkie trzy wskazane albo nic, żeby układ nie miał dziury.
 * Wdrożenia: każdy gotowy list.
 * @param {'glowna' | 'wdrozenia'} miejsce
 */
export function listyDoPokazania(miejsce, dane = REFERENCJE) {
  const gotowe = dane.listy.filter(gotowyDoPublikacji);
  if (miejsce === 'wdrozenia') return gotowe;
  if (miejsce !== 'glowna') throw new Error(`Referencje: nieznane miejsce „${miejsce}”.`);
  const wybrane = gotowe.filter((l) => l.naGlownej === true);
  return wybrane.length === NA_GLOWNEJ ? wybrane : [];
}

/** Etykieta powiązania przy podpisie albo null. */
export const etykietaListu = (l) => (l.powiazanie === GRUPA ? GRUPA : null);

/** Zdanie ujawnienia dla pokazywanych listów. Brak zdania przy liście z Grupy KONO zatrzymuje build. */
export function ujawnienieListow(listy, dane = REFERENCJE) {
  if (!listy.some((l) => etykietaListu(l))) return null;
  if (!tekst(dane.zdanieUjawnienia)) throw new Error('Referencje: list z Grupy KONO wymaga zdania ujawnienia (zdanieUjawnienia w src/data/referencje.mjs, D-055).');
  return dane.zdanieUjawnienia;
}
