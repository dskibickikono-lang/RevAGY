// Reguły kolekcji „wiedza” (plan 002, sekcje 3–5), których nie da się zapisać w samym schemacie pola po polu:
// powiązania między wpisami, unikalność adresów, daty, filar klastra, szkice. Funkcje bez zależności Astro, więc
// sprawdza je zwykły `node --test` (tools/tests/szkielet-bloga.test.cjs). Błąd = przerwany build.
//
// Szkic (`szkic: true`) nie trafia do produkcyjnego dist/. Szkice pokazuje `astro dev` albo build z REVAGY_SZKICE=1
// (podgląd szablonów, P-8). Strony bloga powstają tylko wtedy, gdy jest co najmniej jeden widoczny wpis: dopóki wszystkie
// wpisy są szkicami, produkcyjny build nie ma ani jednej strony /wiedza* (pierwsze wydanie bloga dopiero z menu,
// migracją i ≥ 3 wpisami, P-9).

import { jestDataKalendarzowa } from '../../config/daty.mjs';
import { MARKA } from '../../config/marka.mjs';
import { KLASTRY, SLUGI_KLASTROW, klasterPoSlugu } from './klastry.mjs';
import { SLOWNIK } from './slownik.mjs';

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Adresy w /wiedza/ zajęte przez inne strony bloga (huby, strona o redakcji, słownik pojęć #330, RSS z karty 007, paginacja).
export const REDAKCJA = 'jak-powstaja-materialy';
export const ZAREZERWOWANE = Object.freeze([...SLUGI_KLASTROW, REDAKCJA, SLOWNIK, 'rss', 'index']);
// Hub indeksowany od 3 opublikowanych wpisów klastra (E0-4); wcześniej noindex i poza mapą witryny.
export const PROG_HUBA = 3;
// Spis treści we wpisie od 5 nagłówków H2 (#369; wcześniej próg 1 200 słów z planu 003, 3.3, którego nie spełniał żaden wpis).
export const PROG_SPISU_H2 = 5;
export const spisTresci = (naglowki = []) => {
  const h2 = naglowki.filter((h) => h.depth === 2);
  return h2.length >= PROG_SPISU_H2 ? h2 : [];
};
export const DOPISEK_TYTULU = ' | REVAGY';
export const MAKS_TYTUL_STRONY = 60;

export function trybSzkicow(env = process.env, dev = false) {
  return Boolean(dev) || env.REVAGY_SZKICE === '1';
}

export const liczbaSlow = (tekst) => (String(tekst || '').replace(/```[\s\S]*?```/g, ' ').match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) || []).length;
// Czas czytania: słowa / 200, w górę, co najmniej 1 minuta (plan 002, sekcja 5).
export const czasCzytania = (tekst) => Math.max(1, Math.ceil(liczbaSlow(tekst) / 200));

export const tytulStrony = (dane) => `${dane.tytulSeo || dane.tytul}${DOPISEK_TYTULU}`;
export const adresWpisu = (slug) => `/wiedza/${slug}.html`;
export const adresHuba = (slug) => `/wiedza/${slug}.html`;
export const plikWpisu = (slug) => `wiedza/${slug}.html`;
export const ADRES_LISTINGU = '/wiedza.html';
export const ADRES_REDAKCJI = `/wiedza/${REDAKCJA}.html`;
export const pelnyAdres = (sciezka) => new URL(sciezka, MARKA.url).href;

// Najnowsze na górze: data publikacji, potem data zmiany, potem tytuł (stała kolejność między buildami).
export function posortuj(wpisy) {
  return [...wpisy].sort((a, b) => (b.data.datePublished.localeCompare(a.data.datePublished)
    || b.data.dateModified.localeCompare(a.data.dateModified)
    || a.data.tytul.localeCompare(b.data.tytul, 'pl')));
}

export function widoczne(wpisy, szkice) {
  return posortuj(wpisy.filter((w) => szkice || !w.data.szkic));
}

// Blok „Poradniki do tego tematu” na stronie usługi (T-20261204-011, plan 002 sekcja 9): do `ile` opublikowanych wpisów
// z klastrów, do których należy usługa. Najpierw wpisy z tą usługą w polu `usluga`, potem tekst filarowy, potem najnowsze.
// Szkice nigdy (strona usługi trafia do produkcji także w podglądzie szkiców). Brak wpisów: pusta lista (bloku nie ma).
export function poradnikiUslugi(wpisy, usluga, ile = 3) {
  const klastry = new Set(KLASTRY.filter((k) => k.uslugi.includes(usluga)).map((k) => k.slug));
  const ranga = (w) => (w.data.usluga === usluga ? 0 : 1) * 2 + (w.data.filar ? 0 : 1);
  const kolejnosc = new Map(posortuj(wpisy).map((w, i) => [w.id, i]));
  return wpisy
    .filter((w) => !w.data.szkic && klastry.has(w.data.klaster))
    .sort((a, b) => ranga(a) - ranga(b) || kolejnosc.get(a.id) - kolejnosc.get(b.id))
    .slice(0, ile);
}

// Najpóźniejsza data zmiany w liście wpisów (dateModified listingu i huba). Pusta lista: null.
export function ostatniaZmiana(wpisy) {
  return wpisy.reduce((m, w) => (m === null || w.data.dateModified > m ? w.data.dateModified : m), null);
}

/**
 * Błędy kolekcji. `wszystkie`: [{ id, data, body }] po walidacji schematu; `szkice`: czy szkice są widoczne.
 * Wpis opublikowany może wskazywać w `powiazane` tylko wpisy opublikowane; szkic także inne szkice (podgląd).
 */
export function sprawdzWpisy(wszystkie, { szkice = false } = {}) {
  const bledy = [];
  const wpisy = widoczne(wszystkie, szkice);
  const poSlugu = new Map(wszystkie.map((w) => [w.id, w]));
  const filary = new Map();
  for (const w of wszystkie) {
    const d = w.data;
    const gdzie = `wiedza/${w.id}`;
    if (!SLUG.test(w.id)) bledy.push(`${gdzie}: slug musi mieć małe litery a–z, cyfry i łączniki (bez polskich znaków)`);
    if (ZAREZERWOWANE.includes(w.id)) bledy.push(`${gdzie}: slug „${w.id}” jest zajęty przez inną stronę bloga`);
    for (const pole of ['datePublished', 'dateModified']) {
      if (!jestDataKalendarzowa(d[pole])) bledy.push(`${gdzie}: „${pole}” musi być datą RRRR-MM-DD istniejącą w kalendarzu`);
    }
    if (d.dateModified < d.datePublished) bledy.push(`${gdzie}: dateModified (${d.dateModified}) wcześniejsza niż datePublished (${d.datePublished})`);
    const tytul = tytulStrony(d);
    if (tytul.length > MAKS_TYTUL_STRONY) bledy.push(`${gdzie}: <title> „${tytul}” ma ${tytul.length} znaków (limit ${MAKS_TYTUL_STRONY} z dopiskiem; skróć albo dodaj tytulSeo)`);
    let k = null;
    try { k = klasterPoSlugu(d.klaster); } catch (e) { bledy.push(`${gdzie}: ${e.message}`); }
    if (k && !k.uslugi.includes(d.usluga)) bledy.push(`${gdzie}: usługa ${d.usluga} nie należy do klastra „${k.nazwa}” (dozwolone: ${k.uslugi.join(', ')})`);
    if (d.temaPrawny && !(d.zrodla && d.zrodla.length)) bledy.push(`${gdzie}: temat prawny wymaga pola „zrodla” (źródło urzędowe i data stanu)`);
    const pow = d.powiazane || [];
    if (new Set(pow).size !== pow.length) bledy.push(`${gdzie}: powtórzony wpis w „powiazane”`);
    for (const p of pow) {
      const cel = poSlugu.get(p);
      if (p === w.id) bledy.push(`${gdzie}: „powiazane” wskazuje sam wpis`);
      else if (!cel) bledy.push(`${gdzie}: „powiazane” wskazuje nieistniejący wpis „${p}”`);
      else if (!d.szkic && cel.data.szkic) bledy.push(`${gdzie}: opublikowany wpis wskazuje w „powiazane” szkic „${p}”`);
    }
    if (d.filar && (szkice || !d.szkic)) {
      if (filary.has(d.klaster)) bledy.push(`${gdzie}: drugi tekst filarowy klastra „${d.klaster}” (pierwszy: ${filary.get(d.klaster)})`);
      else filary.set(d.klaster, w.id);
    }
  }
  if (wpisy.length && !wpisy.every((w) => SLUGI_KLASTROW.includes(w.data.klaster))) bledy.push('wiedza: wpis spoza listy klastrów');
  return bledy;
}

// Stan bloga dla stron: widoczne wpisy, czy blog w ogóle powstaje, liczniki klastrów i indeksowanie.
export function stanBloga(wszystkie, { szkice = false } = {}) {
  const bledy = sprawdzWpisy(wszystkie, { szkice });
  if (bledy.length) throw new Error(`Kolekcja „wiedza”: ${bledy.length} błąd(ów):\n- ${bledy.join('\n- ')}`);
  const wpisy = widoczne(wszystkie, szkice);
  const opublikowane = wpisy.filter((w) => !w.data.szkic);
  const klastry = KLASTRY.map((k) => {
    const wKlastrze = wpisy.filter((w) => w.data.klaster === k.slug);
    const opublikowaneKlastra = wKlastrze.filter((w) => !w.data.szkic).length;
    return {
      ...k,
      wpisy: wKlastrze,
      filar: wKlastrze.find((w) => w.data.filar) || null,
      indeksowany: opublikowaneKlastra >= PROG_HUBA,
      aktualizacja: ostatniaZmiana(wKlastrze),
    };
  });
  return {
    wpisy,
    wlaczony: wpisy.length > 0,
    // Listing i strona o redakcji są indeksowane od pierwszego opublikowanego wpisu; sam podgląd szkiców = noindex.
    indeksowany: opublikowane.length > 0,
    klastry,
    aktualizacja: ostatniaZmiana(wpisy),
  };
}

// Odmiana „artykuł” po polsku: 1 artykuł, 2–4 artykuły, 5+ artykułów (12–14 artykułów).
export function artykuly(n) {
  const j = n % 10;
  const d = n % 100;
  if (n === 1) return '1 artykuł';
  if (j >= 2 && j <= 4 && !(d >= 12 && d <= 14)) return `${n} artykuły`;
  return `${n} artykułów`;
}
