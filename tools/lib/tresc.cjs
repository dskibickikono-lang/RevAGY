'use strict';
/* Reguły treści stron: nazwy własne systemów (D-033, z odmianami), zakazane frazy, niewypełnione {{…}},
   pokrycie liczb rejestrem twierdzeń, kolejność nagłówków w całym dokumencie oraz miejsce na film (plan 3.8, reguła filmSlots).
   Tryby (T-047, T-06, S-09):
   - 'podstrona' (domyślny): strony z tools/podstrony.json — wszystkie reguły,
   - 'glowna': index.html — tytuł, meta, JSON-LD i <main> bez <form>, <time>, [aria-hidden="true"] i [data-llms-ignore]
     (poglądowe makiety i taśma logotypów D-050); bez reguły nagłówków i miejsca na film,
   - 'kontakt': kontakt.html — jak 'glowna', bez #kontakt-form i <time>, z regułą nagłówków,
   - 'dokument-prawny': polityka-prywatnosci.html — nagłówki, zakazane frazy i {{…}}; bez D-033 (wykaz podmiotów
     przetwarzających, art. 13 RODO) i bez rejestru liczb (okresy przechowywania, podstawy prawne).
   Dane strukturalne (JSON-LD): pola tekstowe węzłów z białej listy typów przechodzą te same reguły co treść
   (D-033, zakazane frazy, liczby z rejestru), każda wartość tekstowa — kontrolę niewypełnionych miejsc
   (TODO, undefined, null, NaN, {{, ${), a pola dat — kontrolę istnienia daty w kalendarzu. */

const { parse, find, findAll, hasClass, has, textOf, collapse } = require('./html.cjs');

const RODZAJE = new Set(['warunek-oferty', 'wynik-wdrozenia', 'fakt']);
const STATUSY = new Set(['potwierdzone', 'do-potwierdzenia']);
const ATRYBUTY_TRESCI = ['alt', 'aria-label', 'title', 'placeholder'];
const BLOK = '\u2029';
const TRYBY = new Set(['podstrona', 'glowna', 'kontakt', 'dokument-prawny']);
// Węzły JSON-LD, których pola tekstowe są treścią strony (Organization i WebSite: dane rejestrowe, sprawdza walidator).
const TYPY_TRESCI = new Set(['WebPage', 'ContactPage', 'AboutPage', 'CollectionPage', 'BreadcrumbList', 'ListItem', 'Service', 'OfferCatalog', 'Offer',
  'FAQPage', 'Question', 'Answer', 'VideoObject', 'Article', 'BlogPosting', 'HowTo', 'HowToStep']);
const POLA_TRESCI = ['name', 'headline', 'alternativeHeadline', 'description', 'text', 'caption', 'abstract', 'serviceType'];
const POLA_DAT = ['dateModified', 'datePublished', 'dateCreated', 'uploadDate'];
const ZASLEPKA = /(?<![\p{L}\p{N}_])(TODO|FIXME|undefined|null|NaN)(?![\p{L}\p{N}_])|\{\{|\$\{/u;
// Domyślnie pomijane przez textOf (tools/lib/html.cjs).
const POMIJANE = ['script', 'style', 'template', 'noscript'];

/** Twarde i wąskie spacje traktujemy jak zwykłą spację przy wyszukiwaniu fraz i liczb. */
const spacje = (s) => String(s).replace(/[\u00a0\u202f\u2009\u2007\u2002\u2003]/g, ' ');
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const frazaRe = (fraza, { slowo = false } = {}) => {
  const body = collapse(spacje(fraza)).split(' ').map(escapeRe).join(' +');
  return new RegExp(slowo ? `(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])` : body, 'giu');
};

/** Data RRRR-MM-DD istniejąca w kalendarzu (ta sama reguła co src/config/daty.mjs, S-09). */
function jestDataKalendarzowa(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const czas = Date.parse(`${data}T00:00:00Z`);
  return !Number.isNaN(czas) && new Date(czas).toISOString().slice(0, 10) === data;
}

/** Wszystkie nazwy z tools/nazwy-systemow.json: "nazwy" i ich polskie odmiany z "odmiany" ({ nazwa: [forma, …] }). */
function wszystkieNazwy(lista) {
  const nazwy = Array.isArray(lista && lista.nazwy) ? lista.nazwy : [];
  const odm = (lista && lista.odmiany) || {};
  return [...nazwy, ...Object.values(odm).flat()];
}

/** Format pola "odmiany": obiekt nazwa → niepusta tablica form; nazwa musi być na liście "nazwy". */
function sprawdzOdmiany(odmiany, nazwy = []) {
  if (odmiany === undefined) return [];
  if (!odmiany || typeof odmiany !== 'object' || Array.isArray(odmiany)) return ['nazwy-systemow.json: "odmiany" musi być obiektem { "Nazwa": ["forma", …] }'];
  const bledy = [];
  for (const [n, formy] of Object.entries(odmiany)) {
    if (!nazwy.includes(n)) bledy.push(`nazwy-systemow.json: odmiany „${n}” — tej nazwy nie ma na liście "nazwy"`);
    if (!Array.isArray(formy) || !formy.length || !formy.every((x) => typeof x === 'string' && x.trim())) bledy.push(`nazwy-systemow.json: odmiany „${n}” muszą być niepustą tablicą tekstów`);
  }
  return bledy;
}

/**
 * Dane strukturalne strony: pola tekstowe węzłów z białej listy, wartości dat i błędy (zły JSON, zaślepki, daty).
 * @returns {{ teksty: [string, string][], bledy: string[] }} teksty: [gdzie, tekst]
 */
function jsonLdStrony(doc) {
  const teksty = [];
  const bledy = [];
  const bloki = findAll(doc, (e) => e.name === 'script' && (e.attrs.type || '').trim().toLowerCase() === 'application/ld+json');
  bloki.forEach((b, nr) => {
    let dane;
    try { dane = JSON.parse(b.children.map((c) => c.text || '').join('')); } catch (e) { bledy.push(`dane strukturalne (blok ${nr + 1}): niepoprawny JSON (${e.message})`); return; }
    const odwiedz = (w, sciezka, wTresci) => {
      if (Array.isArray(w)) { w.forEach((x, i) => odwiedz(x, `${sciezka}[${i}]`, wTresci)); return; }
      if (!w || typeof w !== 'object') return;
      const typy = w['@type'] === undefined ? [] : [].concat(w['@type']);
      const tresc = wTresci || typy.some((t) => TYPY_TRESCI.has(t));
      const nazwa = typy.length ? `${sciezka}<${typy.join(',')}>` : sciezka;
      for (const [k, v] of Object.entries(w)) {
        if (typeof v === 'string') {
          if (ZASLEPKA.test(v)) bledy.push(`dane strukturalne ${nazwa}.${k}: niewypełnione miejsce „${v.match(ZASLEPKA)[0]}”`);
          if (POLA_DAT.includes(k) && !jestDataKalendarzowa(v)) bledy.push(`dane strukturalne ${nazwa}.${k}: „${v}” nie jest datą RRRR-MM-DD istniejącą w kalendarzu`);
          if (tresc && POLA_TRESCI.includes(k)) teksty.push([`dane strukturalne ${nazwa}.${k}`, collapse(v)]);
        } else if (v === null && POLA_TRESCI.concat(POLA_DAT).includes(k)) {
          bledy.push(`dane strukturalne ${nazwa}.${k}: wartość null`);
        } else {
          odwiedz(v, `${nazwa}.${k}`, tresc && k !== 'provider' && k !== 'publisher');
        }
      }
    };
    odwiedz(dane, '', false);
  });
  return { teksty, bledy };
}

/** Kopia drzewa bez elementów spełniających warunek (do pominięcia formularza, makiet i <time> w kontroli treści). */
/** Atrybut listy nazw systemów dozwolonych na podstronie (D-059 Wariant 1): <ul data-nazwy-systemow>. */
const ATRYBUT_NAZW = 'data-nazwy-systemow';

/** Biała lista tools/nazwy-systemow.json ("dopuszczone"): [{ nazwa, strony: [plik.html], dowod, droga|null, decyzja }].
    Zwalnia nazwę z zakazu D-033 wyłącznie w liście <ul data-nazwy-systemow> na wskazanych stronach. */
function sprawdzDopuszczone(dopuszczone, nazwy = []) {
  if (dopuszczone === undefined) return [];
  if (!Array.isArray(dopuszczone)) return ['nazwy-systemow.json: "dopuszczone" musi być tablicą'];
  const bledy = [];
  const widziane = new Set();
  dopuszczone.forEach((d, i) => {
    const gdzie = `nazwy-systemow.json: dopuszczone [${i}]${d && d.nazwa ? ` (${d.nazwa})` : ''}`;
    if (!d || typeof d !== 'object' || Array.isArray(d)) { bledy.push(`${gdzie}: wpis musi być obiektem`); return; }
    if (typeof d.nazwa !== 'string' || !nazwy.includes(d.nazwa)) bledy.push(`${gdzie}: "nazwa" musi być pozycją listy "nazwy" (biała lista nie dodaje nowych nazw)`);
    if (!Array.isArray(d.strony) || !d.strony.length || !d.strony.every((x) => typeof x === 'string' && /^[a-z0-9][a-z0-9-]*\.html$/.test(x))) bledy.push(`${gdzie}: "strony" musi być niepustą listą plików .html (bez "*")`);
    else if (d.strony.includes('index.html')) bledy.push(`${gdzie}: strona główna ma własny wyjątek (taśma, D-050), nie białą listę`);
    if (typeof d.dowod !== 'string' || !d.dowod.trim()) bledy.push(`${gdzie}: brak pola "dowod"`);
    if (!(d.droga === null || (typeof d.droga === 'string' && d.droga.trim()))) bledy.push(`${gdzie}: "droga" musi być tekstem albo null (nieznana, do uzupełnienia)`);
    if (typeof d.decyzja !== 'string' || !/^D-\d{3}$/.test(d.decyzja)) bledy.push(`${gdzie}: "decyzja" musi mieć postać D-000`);
    if (typeof d.nazwa === 'string') { if (widziane.has(d.nazwa)) bledy.push(`${gdzie}: nazwa powtórzona`); widziane.add(d.nazwa); }
  });
  return bledy;
}

/** Nazwy dozwolone na stronie plik według białej listy. */
function dozwoloneNaStronie(dopuszczone, plik) {
  return new Set((Array.isArray(dopuszczone) ? dopuszczone : []).filter((d) => d && Array.isArray(d.strony) && d.strony.includes(plik)).map((d) => d.nazwa));
}

/** Lista <ul data-nazwy-systemow>: każda pozycja to dokładnie jedna nazwa dozwolona na tej stronie, nic więcej. */
function sprawdzListyNazw(doc, plik, dopuszczone) {
  const bledy = [];
  const wolno = dozwoloneNaStronie(dopuszczone, plik);
  for (const lista of findAll(doc, (e) => has(e, ATRYBUT_NAZW))) {
    if (lista.name !== 'ul') { bledy.push(`${ATRYBUT_NAZW} wolno postawić tylko na <ul> (jest <${lista.name}>)`); continue; }
    const pozycje = (lista.children || []).filter((c) => c.type === 'element');
    if (!pozycje.length || pozycje.some((c) => c.name !== 'li')) bledy.push(`lista ${ATRYBUT_NAZW} musi składać się z samych <li>`);
    const byly = new Set();
    for (const li of pozycje.filter((c) => c.name === 'li')) {
      const t = collapse(textOf(li));
      if (!wolno.has(t)) bledy.push(`nazwa systemu „${t}” na liście ${ATRYBUT_NAZW} nie jest dopuszczona na tej stronie (tools/nazwy-systemow.json → "dopuszczone", D-059 Wariant 1)`);
      if (byly.has(t)) bledy.push(`nazwa systemu „${t}” powtórzona na liście ${ATRYBUT_NAZW}`);
      byly.add(t);
    }
  }
  return bledy;
}

function przytnij(node, pomin) {
  return {
    ...node,
    children: (node.children || []).filter((c) => !(c.type === 'element' && pomin(c))).map((c) => (c.type === 'element' ? przytnij(c, pomin) : c)),
  };
}

function atrybutyTresci(node) {
  const out = [];
  for (const el of findAll(node, () => true)) {
    for (const a of ATRYBUTY_TRESCI) if (has(el, a) && el.attrs[a].trim()) out.push(collapse(el.attrs[a]));
  }
  return out;
}

function meta(doc, attr, value) {
  const el = find(doc, (e) => e.name === 'meta' && (e.attrs[attr] || '').toLowerCase() === value);
  return el ? el.attrs.content || '' : null;
}

function sprawdzRejestr(rejestr) {
  const bledy = [];
  const ostrzezenia = [];
  if (!rejestr || !Array.isArray(rejestr.twierdzenia)) return { bledy: ['rejestr twierdzeń: brak tablicy "twierdzenia"'], ostrzezenia };
  const ids = new Set();
  rejestr.twierdzenia.forEach((t, i) => {
    const gdzie = `rejestr twierdzeń [${i}]${t && t.id ? ` (${t.id})` : ''}`;
    if (!t || typeof t !== 'object') { bledy.push(`${gdzie}: wpis nie jest obiektem`); return; }
    if (typeof t.id !== 'string' || !t.id) bledy.push(`${gdzie}: brak "id"`);
    else if (ids.has(t.id)) bledy.push(`${gdzie}: powtórzone "id"`);
    else ids.add(t.id);
    if (typeof t.fraza !== 'string' || !t.fraza.trim()) bledy.push(`${gdzie}: brak "fraza"`);
    if (!Array.isArray(t.strony) || !t.strony.length) bledy.push(`${gdzie}: "strony" musi być niepustą tablicą (np. ["*"])`);
    if (!RODZAJE.has(t.rodzaj)) bledy.push(`${gdzie}: "rodzaj" musi być jednym z: ${[...RODZAJE].join(', ')}`);
    if (!STATUSY.has(t.status)) bledy.push(`${gdzie}: "status" musi być jednym z: ${[...STATUSY].join(', ')}`);
    if (!('zrodlo' in t)) bledy.push(`${gdzie}: brak pola "zrodlo"`);
    // #364: od 19.12.2026 błąd, nie ostrzeżenie. Opis działania bez zmierzonej liczby ma rodzaj "fakt".
    if (t.rodzaj === 'wynik-wdrozenia' && !t.jakMierzone) bledy.push(`${gdzie}: wynik wdrożenia bez opisu „jak mierzone” (jakMierzone)`);
    bledy.push(...sprawdzTlumaczeniaWpisu(t.tlumaczenia, gdzie));
  });
  return { bledy, ostrzezenia };
}

/** Udokumentowane wyjątki z tools/nazwy-systemow.json ("wyjatki", np. KSeF, T-021): format i brak kolizji z listą nazw. */
function sprawdzWyjatki(wyjatki, nazwy = []) {
  if (wyjatki === undefined) return [];
  if (!Array.isArray(wyjatki)) return ['nazwy-systemow.json: "wyjatki" musi być tablicą'];
  const bledy = [];
  const lista = new Set(nazwy.map((n) => String(n).toLowerCase()));
  wyjatki.forEach((w, i) => {
    const gdzie = `nazwy-systemow.json: wyjątek [${i}]${w && w.nazwa ? ` (${w.nazwa})` : ''}`;
    if (!w || typeof w !== 'object') { bledy.push(`${gdzie}: wpis nie jest obiektem`); return; }
    for (const pole of ['nazwa', 'uzasadnienie', 'zrodlo']) {
      if (typeof w[pole] !== 'string' || !w[pole].trim()) bledy.push(`${gdzie}: brak pola "${pole}"`);
    }
    if (typeof w.nazwa === 'string' && lista.has(w.nazwa.toLowerCase())) bledy.push(`${gdzie}: nazwa jest jednocześnie na liście "nazwy"`);
  });
  return bledy;
}

/** Nagłówki podstrony: jeden <h1>, który jest pierwszym nagłówkiem w <main>, i w całym dokumencie (w kolejności
    źródła, także stopka układu) bez przeskoku poziomu w dół o więcej niż jeden. Poziom to aria-level, gdy jest
    liczbą całkowitą ≥ 1, inaczej numer znacznika (h4 z aria-level="2" ma poziom 2). Błędne aria-level nie maskuje
    przeskoku: liczy się wtedy numer znacznika. Reguła działa tylko dla stron z tools/podstrony.json. */
function poziomNaglowka(e) {
  if (!/^h[1-6]$/.test(e.name)) return 0;
  const a = e.attrs && e.attrs['aria-level'];
  if (typeof a === 'string' && /^\s*[1-9]\d*\s*$/.test(a)) return Number(a);
  return Number(e.name[1]);
}

function sprawdzNaglowki(doc, main) {
  const bledy = [];
  const opis = (e) => (e.attrs && e.attrs['aria-level'] !== undefined ? `<${e.name} aria-level="${e.attrs['aria-level']}">` : `<${e.name}>`);
  const h1 = findAll(doc, (e) => e.name === 'h1').length;
  if (h1 !== 1) bledy.push(`nagłówki: oczekiwany dokładnie jeden <h1>, jest ${h1}`);
  const wMain = findAll(main, (e) => poziomNaglowka(e) > 0);
  if (wMain.length && wMain[0].name !== 'h1') bledy.push(`nagłówki: pierwszy nagłówek w <main> to ${opis(wMain[0])}, oczekiwano <h1>`);
  const wszystkie = findAll(doc, (e) => poziomNaglowka(e) > 0);
  for (let i = 1; i < wszystkie.length; i++) {
    const a = poziomNaglowka(wszystkie[i - 1]);
    const b = poziomNaglowka(wszystkie[i]);
    if (b > a + 1) bledy.push(`nagłówki: przeskok z poziomu ${a} do poziomu ${b} (${opis(wszystkie[i])}) przy „${collapse(textOf(wszystkie[i])).slice(0, 60)}”`);
  }
  return bledy;
}

function sprawdzFilm(doc, film) {
  const bledy = [];
  // "film": null = strona świadomie bez filmu (np. treści decyzyjne etapu 6): wtedy nie może mieć ramki ani wideo
  if (film === null) {
    const ramkiBez = findAll(doc, (e) => hasClass(e, 'film') || e.name === 'video' || has(e, 'data-video-toggle'));
    return ramkiBez.length ? [`"film": null w tools/podstrony.json, a strona ma ${ramkiBez.length} element(y) filmu (.film, <video>, data-video-toggle)`] : [];
  }
  if (!film) return ['brak pola "film" w tools/podstrony.json (każda nowa podstrona ma miejsce na film, D-022; strona bez filmu: "film": null)'];
  const ramki = findAll(doc, (e) => hasClass(e, 'film'));
  if (ramki.length !== 1) return [`miejsce na film: oczekiwana dokładnie jedna ramka .film, jest ${ramki.length}`];
  const r = ramki[0];
  if (!has(r, 'data-scale')) bledy.push('miejsce na film: ramka .film nie ma atrybutu data-scale');
  const img = findAll(r, (e) => e.name === 'img');
  const video = findAll(r, (e) => e.name === 'video');
  const przyciski = findAll(r, (e) => has(e, 'data-video-toggle'));
  const pozaRamka = findAll(doc, (e) => (e.name === 'video' || has(e, 'data-video-toggle') || has(e, 'data-main-video'))).filter((e) => !findAll(r, (x) => x === e).length);
  if (pozaRamka.length) bledy.push(`miejsce na film: ${pozaRamka.length} element(y) wideo lub przycisk filmu poza ramką .film`);

  if (video.length === 0) {
    // stan „kadr”
    if (img.length !== 1) bledy.push(`stan „kadr”: w ramce oczekiwany dokładnie jeden <img>, jest ${img.length}`);
    if (przyciski.length) bledy.push('stan „kadr”: przycisk data-video-toggle bez filmu');
    const i = img[0];
    if (i) {
      if (i.attrs.width !== '1600' || i.attrs.height !== '900') bledy.push(`stan „kadr”: <img> musi mieć width="1600" height="900" (jest ${i.attrs.width}×${i.attrs.height})`);
      if (!(i.attrs.alt || '').trim()) bledy.push('stan „kadr”: <img> bez niepustego alt');
      const src = (i.attrs.src || '').split('?')[0];
      if (src !== `/assets/video/${film}-kadr.jpg`) bledy.push(`stan „kadr”: src="${i.attrs.src}", oczekiwano /assets/video/${film}-kadr.jpg`);
    }
    return bledy;
  }
  // stan „film”
  if (video.length !== 1) bledy.push(`stan „film”: oczekiwany dokładnie jeden <video>, jest ${video.length}`);
  if (img.length) bledy.push(`stan „film”: w ramce jest ${img.length} <img> obok filmu`);
  if (przyciski.length !== 1) bledy.push(`stan „film”: oczekiwany dokładnie jeden przycisk data-video-toggle, jest ${przyciski.length}`);
  const v = video[0];
  if (!has(v, 'data-main-video')) bledy.push('stan „film”: <video> bez data-main-video');
  if (!has(v, 'data-autoplay')) bledy.push('stan „film”: <video> bez data-autoplay');
  if (has(v, 'autoplay')) bledy.push('stan „film”: <video> nie może mieć atrybutu autoplay (odtwarzanie włącza app.js)');
  if ((v.attrs.poster || '').split('?')[0] !== `/assets/video/${film}.jpg`) bledy.push(`stan „film”: poster="${v.attrs.poster || ''}", oczekiwano /assets/video/${film}.jpg`);
  const zrodla = findAll(v, (e) => e.name === 'source').map((s) => `${(s.attrs.src || '').split('?')[0]}|${s.attrs.type || ''}`);
  // Podstrony: adresy od / (#110).
  const oczek = [`/assets/video/${film}.webm|video/webm`, `/assets/video/${film}.mp4|video/mp4`];
  if (zrodla.join(',') !== oczek.join(',')) bledy.push(`stan „film”: źródła ${JSON.stringify(zrodla)}, oczekiwano ${JSON.stringify(oczek)} (najpierw webm)`);
  return bledy;
}

// Wersje językowe (D-103, T-20261221-200): wiersz rejestru może mieć pole "tlumaczenia": { "<kod rynku>": { "fraza",
// "strony" } }. Fraza tłumaczenia obowiązuje tylko na wymienionych stronach z katalogu tego rynku; status, źródło
// i metoda są wspólne z wierszem polskim (to samo twierdzenie, ta sama zgoda). Strona rynku nie korzysta z fraz PL.
const rynki = () => require('../../src/config/rynki.mjs');
function sprawdzTlumaczeniaWpisu(tlumaczenia, gdzie) {
  if (tlumaczenia === undefined) return [];
  if (!tlumaczenia || typeof tlumaczenia !== 'object' || Array.isArray(tlumaczenia)) return [`${gdzie}: "tlumaczenia" musi być obiektem { "<kod rynku>": { fraza, strony } }`];
  const r = rynki();
  const bledy = [];
  for (const [kod, w] of Object.entries(tlumaczenia)) {
    const ryn = r.RYNKI_OBCE.find((x) => x.kod === kod);
    if (!ryn) { bledy.push(`${gdzie}: "tlumaczenia.${kod}": nieznany rynek obcy (src/config/rynki.mjs)`); continue; }
    if (!w || typeof w.fraza !== 'string' || !w.fraza.trim()) bledy.push(`${gdzie}: "tlumaczenia.${kod}.fraza" musi być niepustym tekstem`);
    if (!Array.isArray(w && w.strony) || !w.strony.length) bledy.push(`${gdzie}: "tlumaczenia.${kod}.strony" musi być niepustą listą plików`);
    else for (const st of w.strony) {
      if (typeof st !== 'string' || !st.startsWith(`${ryn.prefiks}/`) || !st.endsWith('.html')) bledy.push(`${gdzie}: "tlumaczenia.${kod}.strony": „${st}” nie jest stroną z katalogu ${ryn.prefiks}/`);
    }
  }
  return bledy;
}
/** Wpisy rejestru dla strony: polskie frazy dla stron PL, frazy tłumaczeń dla strony z katalogu rynku. */
function wpisyStrony(wpisy, plik) {
  const r = rynki().rynekPliku(plik);
  if (!r.prefiks) {
    return wpisy.filter((t) => t && typeof t.fraza === 'string' && t.fraza.trim()
      && Array.isArray(t.strony) && (t.strony.includes('*') || t.strony.includes(plik)));
  }
  return wpisy.flatMap((t) => {
    const w = t && t.tlumaczenia && t.tlumaczenia[r.kod];
    if (!w || typeof w.fraza !== 'string' || !w.fraza.trim() || !Array.isArray(w.strony) || !w.strony.includes(plik)) return [];
    return [{ ...t, fraza: w.fraza, strony: w.strony }];
  });
}

/** Pokrycie liczb frazami z rejestru. Zwraca błędy dla liczb bez potwierdzonego wpisu. */
function sprawdzLiczby(segmenty, wpisy, plik) {
  const bledy = [];
  const dotyczy = wpisyStrony(wpisy, plik);
  for (const seg of segmenty) {
    const tekst = spacje(seg);
    const zakresy = [];
    for (const t of dotyczy) {
      for (const m of tekst.matchAll(frazaRe(t.fraza))) zakresy.push({ od: m.index, do: m.index + m[0].length, t });
    }
    for (const m of tekst.matchAll(/(?<![\p{L}\p{N}])\d+(?: \d{3}(?!\d))*(?:[.,]\d+)?/gu)) {
      const od = m.index;
      const doo = od + m[0].length;
      const pokr = zakresy.filter((z) => z.od <= od && z.do >= doo);
      const kontekst = tekst.slice(Math.max(0, od - 30), Math.min(tekst.length, doo + 30)).trim().split(BLOK).join(' ¶ ');
      if (!pokr.length) bledy.push(`liczba „${m[0]}” bez wpisu w rejestrze twierdzeń: „…${kontekst}…”`);
      else if (!pokr.some((z) => z.t.status === 'potwierdzone')) {
        bledy.push(`liczba „${m[0]}” pokryta tylko wpisem do potwierdzenia (${[...new Set(pokr.map((z) => z.t.id))].join(', ')}): „…${kontekst}…”`);
      }
    }
  }
  return bledy;
}

/**
 * @param {{ plik: string, html: string, strona: object, nazwy: string[], frazy: string[], rejestr: object, tryb?: string }} a
 *   strona.tryb (albo a.tryb): 'podstrona' (domyślnie), 'glowna', 'kontakt', 'dokument-prawny' — patrz opis pliku
 * @returns {string[]} błędy
 */
function sprawdzStrone({ plik, html, strona = {}, nazwy = [], frazy = [], rejestr = { twierdzenia: [] }, tryb, dopuszczone = [] }) {
  const bledy = [];
  const t = tryb || strona.tryb || 'podstrona';
  if (!TRYBY.has(t)) return [`nieznany tryb kontroli „${t}” (dozwolone: ${[...TRYBY].join(', ')})`];
  const doc = parse(html);
  const mainy = findAll(doc, (e) => e.name === 'main');
  if (mainy.length !== 1) bledy.push(`oczekiwany dokładnie jeden <main>, jest ${mainy.length}`);
  // Elementy pomijane w kontroli treści <main> zależnie od trybu (formularz, poglądowe makiety, daty w <time>).
  const pomin = {
    podstrona: () => false,
    glowna: (e) => e.name === 'form' || e.name === 'time' || e.attrs['aria-hidden'] === 'true' || has(e, 'data-llms-ignore') || hasClass(e, 'marquee'),
    kontakt: (e) => e.attrs.id === 'kontakt-form' || e.attrs.id === 'checklista-form' || e.name === 'time',
    'dokument-prawny': () => false,
  }[t];
  // Lista nazw systemów (D-059 Wariant 1) ma własną, ścisłą kontrolę; reszta strony podlega D-033 bez zmian.
  const main = mainy.length ? przytnij(mainy[0], (e) => pomin(e) || has(e, ATRYBUT_NAZW)) : null;
  if (t !== 'dokument-prawny') bledy.push(...sprawdzListyNazw(doc, plik, dopuszczone));
  const ld = jsonLdStrony(doc);
  bledy.push(...ld.bledy);
  const sprawdzajNazwy = t !== 'dokument-prawny';
  const sprawdzajLiczby = t !== 'dokument-prawny';

  // 1. nazwy własne systemów: tytuł, opis, dane do udostępnień, treść i atrybuty <main>, teksty JSON-LD
  if (sprawdzajNazwy) {
    const titleEl = find(doc, (e) => e.name === 'title');
    const naglowkowe = [
      ['tytuł', titleEl ? textOf(titleEl, { skip: [] }) : ''],
      ['opis', meta(doc, 'name', 'description')],
      ['og:title', meta(doc, 'property', 'og:title')],
      ['og:description', meta(doc, 'property', 'og:description')],
      ['twitter:title', meta(doc, 'name', 'twitter:title')],
      ['twitter:description', meta(doc, 'name', 'twitter:description')],
    ].filter(([, x]) => x).map(([g, x]) => [g, collapse(x)]);
    // Granice bloków jako U+2029, żeby frazy i liczby nie łączyły się ponad akapitami i pozycjami list.
    const tresciMain = main ? [textOf(main, { blok: BLOK }), ...atrybutyTresci(main)] : [];
    const miejscaNazw = [...naglowkowe, ...tresciMain.map((x) => ['treść <main>', x]), ...ld.teksty];
    for (const nazwa of nazwy) {
      const re = frazaRe(nazwa, { slowo: true });
      for (const [gdzie, x] of miejscaNazw) {
        const m = spacje(x).match(re);
        if (m) bledy.push(`nazwa własna systemu „${m[0]}” w: ${gdzie} (D-033: tylko kategorie, np. „system ERP”)`);
      }
    }
  }

  // 2. zakazane frazy w całym dokumencie (teksty, atrybuty treści, meta, adresy mailto, JSON-LD) i niewypełnione {{…}}
  const calosc = textOf(doc, { skip: ['style'], blok: BLOK }).split(BLOK);
  for (const el of findAll(doc, () => true)) {
    for (const a of [...ATRYBUTY_TRESCI, 'content', 'value', 'href']) {
      if (!has(el, a)) continue;
      let v = el.attrs[a];
      if (a === 'href') { try { v = decodeURIComponent(v); } catch { /* zostaje surowy */ } }
      calosc.push(v);
    }
  }
  for (const fraza of frazy) {
    const re = frazaRe(fraza);
    const traf = calosc.map((x) => spacje(x).match(re)).find(Boolean);
    if (traf) bledy.push(`zakazana fraza „${traf[0]}”`);
  }
  for (const m of html.matchAll(/\{\{[\s\S]*?\}\}/g)) bledy.push(`niewypełnione miejsce ${m[0].slice(0, 60)}`);

  // 3. liczby w <main> i w tekstach JSON-LD; zawartość <time> (np. data aktualizacji w linii autora) nie jest twierdzeniem
  if (main && sprawdzajLiczby) {
    const bezCzasu = przytnij(main, (e) => e.name === 'time');
    const tresciLiczb = [textOf(bezCzasu, { blok: BLOK, skip: POMIJANE }), ...atrybutyTresci(bezCzasu)];
    bledy.push(...sprawdzLiczby(tresciLiczb, (rejestr && rejestr.twierdzenia) || [], plik));
    bledy.push(...sprawdzLiczby(ld.teksty.map(([, x]) => x), (rejestr && rejestr.twierdzenia) || [], plik).map((b) => `dane strukturalne: ${b}`));
  }

  // 4. kolejność nagłówków w całym dokumencie, pierwszy i jedyny h1 w <main>
  if (mainy.length === 1 && t !== 'glowna') bledy.push(...sprawdzNaglowki(doc, mainy[0]));

  // 5. miejsce na film (tylko podstrony z tools/podstrony.json)
  if (t === 'podstrona') bledy.push(...sprawdzFilm(doc, strona.film));
  return bledy;
}

module.exports = { sprawdzDopuszczone, dozwoloneNaStronie, ATRYBUT_NAZW, sprawdzStrone, sprawdzRejestr, sprawdzFilm, sprawdzLiczby, sprawdzNaglowki, poziomNaglowka, sprawdzWyjatki, sprawdzOdmiany, wszystkieNazwy, jsonLdStrony, jestDataKalendarzowa, frazaRe, spacje, TRYBY };
