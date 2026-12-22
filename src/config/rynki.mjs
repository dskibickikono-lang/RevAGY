// Wersje językowe i rynki REVAGY International (D-103, karta T-20261221-200).
// Jedno źródło dla układów (lang, og:locale, inLanguage, hreflang, robots), mapy witryny i kontroli dist/.
// Polski jest wersją źródłową pod obecnymi adresami (bez prefiksu). Obce wersje leżą w katalogach rynku na hoście
// z pola `host`; przejście na własną domenę (np. revagy.eu) to zmiana `host` i przekierowania 301, bez zmian stron.
// Strona obcojęzyczna istnieje tylko z wpisem w src/i18n/strony.mjs. Dopóki rynek ma `publiczny: false`, a wersja
// nie ma statusu „zatwierdzone”, strona dostaje noindex i nie pojawia się w hreflang ani w mapie witryny.
// Bez zatwierdzonych tłumaczeń polskie strony nie dostają żadnych nowych znaczników (dist PL bez zmian).
// Plik .mjs, żeby czytały go astro.config.mjs, integracje i narzędzia CJS (require(esm)).

import { MARKA } from './marka.mjs';
import STRONY from '../i18n/strony.mjs';

export const RYNEK_ZRODLOWY = Object.freeze({
  kod: 'pl', nazwa: 'Polski', prefiks: '', host: MARKA.url, lang: 'pl', hreflang: Object.freeze(['pl']),
  ogLocale: 'pl_PL', inLanguage: 'pl-PL', publiczny: true,
});

// Kolejność = kolejność w przełączniku i w hreflang. `bazowy`: rynek, z którego wariant dziedziczy treść
// (de-at tylko z różnicami względem de-de, bez stron identycznych).
export const RYNKI_OBCE = Object.freeze([
  { kod: 'en', nazwa: 'English', prefiks: 'en', host: MARKA.url, lang: 'en', hreflang: ['en'], ogLocale: 'en_GB', inLanguage: 'en', publiczny: false },
  { kod: 'de-de', nazwa: 'Deutsch', prefiks: 'de-de', host: MARKA.url, lang: 'de-DE', hreflang: ['de-DE', 'de'], ogLocale: 'de_DE', inLanguage: 'de-DE', publiczny: false },
  { kod: 'de-at', nazwa: 'Deutsch (Österreich)', prefiks: 'de-at', host: MARKA.url, lang: 'de-AT', hreflang: ['de-AT'], ogLocale: 'de_AT', inLanguage: 'de-AT', publiczny: false, bazowy: 'de-de' },
  { kod: 'cs-cz', nazwa: 'Čeština', prefiks: 'cs-cz', host: MARKA.url, lang: 'cs-CZ', hreflang: ['cs-CZ', 'cs'], ogLocale: 'cs_CZ', inLanguage: 'cs-CZ', publiczny: false },
  { kod: 'nl-nl', nazwa: 'Nederlands', prefiks: 'nl-nl', host: MARKA.url, lang: 'nl-NL', hreflang: ['nl-NL', 'nl'], ogLocale: 'nl_NL', inLanguage: 'nl-NL', publiczny: false },
].map((r) => Object.freeze({ ...r, hreflang: Object.freeze([...r.hreflang]) })));

// x-default: wersja dla języków spoza listy. Angielska, gdy strona ją ma i jest widoczna; inaczej polska.
export const KOD_X_DEFAULT = 'en';

export const RYNKI = Object.freeze([RYNEK_ZRODLOWY, ...RYNKI_OBCE]);
export const STATUSY = Object.freeze(['w-budowie', 'zatwierdzone']);

const poKodzie = new Map(RYNKI.map((r) => [r.kod, r]));
const poPrefiksie = new Map(RYNKI_OBCE.map((r) => [r.prefiks, r]));

export function rynek(kod) {
  const r = poKodzie.get(kod);
  if (!r) throw new Error(`Rynki: nieznany kod rynku „${kod}”. Znane: ${[...poKodzie.keys()].join(', ')}.`);
  return r;
}

/** Rynek pliku z dist/ po pierwszym katalogu ścieżki, np. 'en/kontakt.html' → en; 'kontakt.html' → polski. */
export function rynekPliku(plik = 'index.html') {
  const pierwszy = String(plik).split('/')[0];
  return poPrefiksie.get(pierwszy) || RYNEK_ZRODLOWY;
}

/** Ścieżka pliku względem katalogu rynku, np. 'en/kontakt.html' → 'kontakt.html'. */
function plikWRynku(plik) {
  const r = rynekPliku(plik);
  return r === RYNEK_ZRODLOWY ? plik : plik.slice(r.prefiks.length + 1);
}

/** Plik w dist/ dla wersji rynku: polski bez prefiksu, obce `<prefiks>/<plik>`. */
export function plikRynku(r, plik) {
  return r.prefiks ? `${r.prefiks}/${plik}` : plik;
}

/** Pełny adres pliku z dist/ według hosta jego rynku; 'index.html' to katalog (adres główny). */
export function adresPliku(plik) {
  const r = rynekPliku(plik);
  const wzgl = plikWRynku(plik);
  const sciezka = (r.prefiks ? `${r.prefiks}/` : '') + (wzgl === 'index.html' ? '' : wzgl);
  return new URL(sciezka, r.host).href;
}

/**
 * Sprawdza rejestr wersji i zwraca listę wpisów { pl, wersje: [{ rynek, plik, status, zrodla }] }.
 * Błąd przy nieznanym rynku, złym statusie, powtórzonym pliku albo pliku w katalogu innego rynku.
 */
export function wpisyRejestru(dane = STRONY) {
  if (!dane || !Array.isArray(dane.strony)) throw new Error('src/i18n/strony.mjs: brak listy „strony”.');
  const widziane = new Set();
  const dodaj = (plik, gdzie) => {
    if (widziane.has(plik)) throw new Error(`src/i18n/strony.mjs: plik ${plik} występuje dwa razy (${gdzie}).`);
    widziane.add(plik);
  };
  return dane.strony.map((s, i) => {
    const gdzie = `strony[${i}]`;
    if (typeof s.pl !== 'string' || !s.pl.endsWith('.html')) throw new Error(`src/i18n/strony.mjs: ${gdzie}.pl musi być plikiem .html z dist/.`);
    if (rynekPliku(s.pl) !== RYNEK_ZRODLOWY) throw new Error(`src/i18n/strony.mjs: ${gdzie}.pl (${s.pl}) leży w katalogu obcego rynku.`);
    dodaj(s.pl, gdzie);
    const wersje = Object.entries(s.wersje || {}).map(([kod, w]) => {
      const r = rynek(kod);
      if (r === RYNEK_ZRODLOWY) throw new Error(`src/i18n/strony.mjs: ${gdzie}: polski nie jest tłumaczeniem.`);
      if (typeof w.plik !== 'string' || !w.plik.endsWith('.html') || w.plik.includes('..')) throw new Error(`src/i18n/strony.mjs: ${gdzie}.wersje.${kod}.plik musi być plikiem .html.`);
      if (!STATUSY.includes(w.status)) throw new Error(`src/i18n/strony.mjs: ${gdzie}.wersje.${kod}.status „${w.status}”; dozwolone: ${STATUSY.join(', ')}.`);
      const plik = plikRynku(r, w.plik);
      dodaj(plik, gdzie);
      return Object.freeze({ rynek: r, plik, status: w.status, zrodla: Object.freeze({ ...(w.zrodla || {}) }) });
    });
    return Object.freeze({ pl: s.pl, wersje: Object.freeze(wersje) });
  });
}

const WPISY = wpisyRejestru();

/** Wersja jest widoczna (indeksowana, w hreflang i mapie), gdy rynek jest publiczny i tłumaczenie zatwierdzone. */
export const widoczna = (w) => w.rynek.publiczny && w.status === 'zatwierdzone';

/** Wpis rejestru, do którego należy plik (polski albo tłumaczenie), albo null. */
export function wpisPliku(plik, wpisy = WPISY) {
  return wpisy.find((s) => s.pl === plik || s.wersje.some((w) => w.plik === plik)) || null;
}

/**
 * Odnośniki hreflang strony: [{ hreflang, href }] z nią samą, wszystkimi widocznymi wersjami i x-default.
 * Pusta lista, gdy strona nie ma widocznego tłumaczenia albo sama nie jest widoczna (wersja w budowie).
 */
export function alternatywy(plik, wpisy = WPISY) {
  if (!plik) return [];
  const s = wpisPliku(plik, wpisy);
  if (!s) return [];
  const wlasna = s.wersje.find((w) => w.plik === plik);
  if (wlasna && !widoczna(wlasna)) return [];
  const widoczne = [{ rynek: RYNEK_ZRODLOWY, plik: s.pl }, ...s.wersje.filter(widoczna)];
  if (widoczne.length < 2) return [];
  const kolejnosc = (w) => RYNKI.findIndex((x) => x.kod === w.rynek.kod);
  const linki = widoczne.sort((a, b) => kolejnosc(a) - kolejnosc(b))
    .flatMap((w) => w.rynek.hreflang.map((h) => ({ hreflang: h, href: adresPliku(w.plik) })));
  const domyslna = widoczne.find((w) => w.rynek.kod === KOD_X_DEFAULT) || widoczne[0];
  linki.push({ hreflang: 'x-default', href: adresPliku(domyslna.plik) });
  return linki;
}

/**
 * Meta robots wymuszane przez rynek: 'noindex' dla strony obcojęzycznej, która nie jest widoczna; undefined dla
 * polskiej. Strona w katalogu rynku bez wpisu w rejestrze zatrzymuje build.
 */
export function robotsRynku(plik, wpisy = WPISY) {
  if (!plik || rynekPliku(plik) === RYNEK_ZRODLOWY) return undefined;
  const s = wpisPliku(plik, wpisy);
  if (!s) throw new Error(`Rynki: strona ${plik} leży w katalogu rynku, ale nie ma wpisu w src/i18n/strony.mjs.`);
  return widoczna(s.wersje.find((w) => w.plik === plik)) ? undefined : 'noindex';
}
