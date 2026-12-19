// Przetwarzanie treści wpisu bloga (karta T-20261204-010). Czysty moduł bez zależności spoza repo, sprawdzalny zwykłym `node`.
// - przetworzTresc(html): HTML z Markdown (kolekcja „wiedza”, bez MDX) → tabele w przewijanym regionie dostępnym z klawiatury
//   (#123: tabindex="0", role="region", nazwa z podpisu), nagłówki kolumn ze scope="col", listy punktowane w wyglądzie .ticks.
// - rozwinOferte(tekst): miejsca {{oferta.<pole>}} w ramce „W skrócie” → wartość z src/data/oferta.mjs (#107), żeby wpisy
//   nie powtarzały liczb oferty. Brak pola albo null zatrzymuje build.

import { OFERTA } from '../../data/oferta.mjs';

// Znaczniki usuwane do stabilnego wyniku: jedno przejście zostawiłoby znacznik z zagnieżdżenia „<scr<x>ipt>” (CodeQL nr 16).
const bezZnacznikow = (s) => {
  let poprzedni;
  do { poprzedni = s; s = s.replace(/<[^>]*>/g, ''); } while (s !== poprzedni);
  return s.replace(/\s+/g, ' ').trim();
};

export function przetworzTresc(html) {
  if (typeof html !== 'string') throw new Error('przetworzTresc: oczekiwano tekstu HTML.');
  let nr = 0;
  let ostatniNaglowek = '';
  // Jedno przejście po nagłówkach i tabelach w kolejności dokumentu: nazwa tabeli = jej podpis albo ostatni nagłówek h2/h3.
  const wynik = html.replace(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>|<table\b([^>]*)>([\s\S]*?)<\/table>/g, (cale, _poziom, naglowek, atrybuty, wnetrze) => {
    if (naglowek !== undefined) {
      ostatniNaglowek = bezZnacznikow(naglowek);
      return cale;
    }
    nr += 1;
    const id = `tabela-${nr}`;
    let srodek = wnetrze.replace(/<thead>([\s\S]*?)<\/thead>/, (t, w) => `<thead>${w.replace(/<th(?![^>]*\bscope=)(\s[^>]*)?>/g, (_, a = '') => `<th scope="col"${a}>`)}</thead>`);
    const podpis = /<caption\b[^>]*>([\s\S]*?)<\/caption>/.exec(srodek);
    if (podpis) {
      srodek = srodek.replace(/<caption\b[^>]*>/, `<caption id="${id}">`);
    } else {
      const nazwa = ostatniNaglowek ? `Tabela: ${ostatniNaglowek}` : `Tabela ${nr}`;
      srodek = `<caption class="sr" id="${id}">${nazwa}</caption>${srodek}`;
    }
    return `<div class="doc-table" tabindex="0" role="region" aria-labelledby="${id}"><table${atrybuty}>${srodek}</table></div>`;
  });
  // Listy punktowane z Markdown (bez klasy) dostają wygląd listy kontrolnej ze styles.css.
  return wynik.replace(/<ul>/g, '<ul class="ticks">');
}

const MIEJSCE = /\{\{\s*oferta\.([A-Za-z0-9]+)\s*\}\}/g;

export function rozwinOferte(tekst, oferta = OFERTA) {
  if (typeof tekst !== 'string') throw new Error('rozwinOferte: oczekiwano tekstu.');
  const wynik = tekst.replace(MIEJSCE, (_, pole) => {
    if (!Object.hasOwn(oferta, pole)) {
      throw new Error(`Ramka „W skrócie”: pola „${pole}” nie ma w src/data/oferta.mjs (miejsce {{oferta.${pole}}}).`);
    }
    const wartosc = oferta[pole];
    if (typeof wartosc !== 'string' || !wartosc.trim()) {
      throw new Error(`Ramka „W skrócie”: pole „${pole}” w src/data/oferta.mjs nie ma wartości (null), a wpis go używa.`);
    }
    return wartosc.trim();
  });
  if (/\{\{|\}\}/.test(wynik)) throw new Error(`Ramka „W skrócie”: nierozpoznane miejsce {{…}} w „${tekst}”. Dozwolone: {{oferta.<pole>}}.`);
  return wynik;
}
