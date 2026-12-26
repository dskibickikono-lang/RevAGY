// Karta „Podobne wdrożenie” pod treścią wpisu (#473): slug z pola `wdrozenie` → dane ze src/data/dowody.mjs.
// Nieistniejący slug i strona wdrożenia z noindex (brak kompletu opisu, D-099) zatrzymują build.
// Karta podaje tylko dział i tytuł: bez liczb, nazw spółek i etykiet (D-034, D-055), te są na stronie wdrożenia.
import { DZIALY_WDROZEN, adresWdrozenia, kompletnyOpis, listaWdrozen, maWartosc } from '../../data/dowody.mjs';

/** Tytuł bez dopisku z liczbą po dwukropku („Jeden wlot leadów z reklam: 227 z 227…” → „Jeden wlot leadów z reklam”). */
export const tytulBezLiczb = (tytul) => tytul.replace(/:\s*\d.*$/u, '');

export function wdrozenieWpisu(slug, lista = listaWdrozen()) {
  if (!slug) return null;
  const w = lista.find((x) => x.slug === slug);
  if (!w) throw new Error(`Wpis bloga: pole „wdrozenie” wskazuje nieistniejące wdrożenie „${slug}” (slugi: src/data/dowody.mjs).`);
  if (!kompletnyOpis(w)) throw new Error(`Wpis bloga: wdrożenie „${slug}” ma stronę z noindex (niekompletny opis), więc wpis nie może do niej odsyłać.`);
  const tytul = tytulBezLiczb(maWartosc(w.naglowek) ? w.naglowek : w.tytul);
  if (/\d/.test(tytul)) throw new Error(`Wpis bloga: tytuł wdrożenia „${slug}” ma liczbę („${tytul}”), a karta we wpisie jest bez liczb.`);
  return { tytul, dzial: DZIALY_WDROZEN.find((d) => d.klucz === w.dzial).nazwa, href: adresWdrozenia(w) };
}
