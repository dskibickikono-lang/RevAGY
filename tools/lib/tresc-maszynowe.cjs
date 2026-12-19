'use strict';
/* Kontrola treści plików maszynowych (T-048): lustra Markdown stron (dist/*.html.md), sekcje llms-full.txt
   i pliki JSON dla agentów (dist/api-static/*.json, dist/.well-known/*.json, dist/openapi.json).
   Te same reguły co dla stron (tools/lib/tresc.cjs): nazwy własne systemów z odmianami (D-033), zakazane frazy,
   niewypełnione miejsca i pokrycie liczb potwierdzonymi wpisami rejestru twierdzeń.
   - Markdown: tryb strony, z której pochodzi treść („dokument-prawny” dla polityki prywatności: bez D-033 i rejestru).
     Pomijane są: wiersze nagłówka lustra (adres, data, identyfikator encji) i adresy odnośników; daty w treści
     (także z <time>) wymagają wpisu w rejestrze jak każda liczba. Dwukropek przed liczbą („zadania: 8”, kalkulator) jest normalizowany w tekście
     i we frazach rejestru, bo generator wstawia go przed <output>.
   - JSON: wszystkie wartości tekstowe przez D-033, frazy i zaślepki; liczby w tekstach z wyjątkiem pól danych
     rejestrowych, adresów, dat, wersji i identyfikatorów (rejestr, decyzje; lista POLA_BEZ_LICZB), pokryte wpisem
     rejestru dowolnej strony. */

const { frazaRe, spacje, sprawdzLiczby, dozwoloneNaStronie } = require('./tresc.cjs');

const ZASLEPKA = /(?<![\p{L}\p{N}_])(TODO|FIXME|undefined|null|NaN)(?![\p{L}\p{N}_])|\{\{|\$\{/u;
const NAGLOWEK_LUSTRA = /^(?:- (?:Adres|Lustro Markdown|Identyfikator encji|Aktualizacja|Pełna treść witryny)|Adres|Aktualizacja): .*$/gm;
// Pola JSON bez twierdzeń liczbowych: dane rejestrowe i kontaktowe, adresy, daty, wersje, identyfikatory.
const POLA_BEZ_LICZB = /^(x-zmodyfikowano|rejestr|decyzje|nip|regon|telefon|telefonCzytelny|telephone|email|kod|ulica|rokZalozenia|zmodyfikowano|aktualizacja|dataPublikacji|version|wersja|openapi|protocolVersion|supportedProtocolVersions|id|@id|\$ref|mimeType|type|format|pattern|command|args)$|url|adres|zrodlo|href|uri|lustro|sciezka|repo/i;

/** Dwukropek przed liczbą → spacja (w tekście i we frazach rejestru). */
const bezDwukropka = (s) => String(s).replace(/:\s+(?=\d)/g, ' ');

function rejestrZnormalizowany(rejestr, wszystkieStrony = false) {
  return ((rejestr && rejestr.twierdzenia) || []).map((t) => ({ ...t, fraza: bezDwukropka(t.fraza), ...(wszystkieStrony ? { strony: ['*'] } : {}) }));
}

/** Markdown → segmenty zwykłego tekstu (akapity, komórki tabel, pozycje list) do kontroli liczb i fraz. */
function segmentyMarkdown(md) {
  const tekst = String(md)
    .replace(NAGLOWEK_LUSTRA, '')
    .replace(/\[((?:\\.|[^\]\\])*)\]\([^)\s]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\\([<|[\]\\])/g, '$1');
  const segmenty = [];
  for (const akapit of tekst.split(/\n\s*\n/)) {
    for (const wiersz of akapit.split('\n')) {
      const w = wiersz.replace(/^(#{1,6}|>|-|\d+\.)\s+/, '').trim();
      if (!w || /^\|?\s*-{3}/.test(w)) continue;
      if (w.startsWith('|')) segmenty.push(...w.split(/(?<!\\)\|/).map((x) => x.trim()).filter(Boolean));
      else segmenty.push(w);
    }
  }
  return segmenty.map(bezDwukropka);
}

/* Nazwa z białej listy strony (D-070, D-079) jest dozwolona tylko jako cały segment, czyli pozycja listy
   „Przykładowe systemy, z którymi integrujemy” w lustrze tej strony. W zdaniu nadal jest błędem (D-033). */
function nazwyWTekstach(teksty, nazwy, gdzie, wolne = new Set()) {
  const bledy = [];
  for (const nazwa of nazwy) {
    const re = frazaRe(nazwa, { slowo: true });
    for (const t of teksty) {
      if (wolne.has(spacje(t).trim())) continue;
      const m = spacje(t).match(re);
      if (m) { bledy.push(`nazwa własna systemu „${m[0]}” w: ${gdzie} (D-033: tylko kategorie)`); break; }
    }
  }
  return bledy;
}

function frazyWTekstach(teksty, frazy) {
  const bledy = [];
  for (const fraza of frazy) {
    const re = frazaRe(fraza);
    const traf = teksty.map((t) => spacje(t).match(re)).find(Boolean);
    if (traf) bledy.push(`zakazana fraza „${traf[0]}”`);
  }
  return bledy;
}

/**
 * @param {{ tekst: string, tryb?: string, plikStrony: string, nazwy: string[], frazy: string[], rejestr: object }} a
 *   plikStrony: strona, z której pochodzi treść (zakres wpisów rejestru)
 */
function sprawdzMarkdownTresc({ tekst, tryb = 'podstrona', plikStrony, nazwy = [], frazy = [], rejestr = { twierdzenia: [] }, dopuszczone = [] }) {
  const bledy = [];
  const segmenty = segmentyMarkdown(tekst);
  const wolne = dozwoloneNaStronie(dopuszczone, plikStrony);
  if (tryb !== 'dokument-prawny') bledy.push(...nazwyWTekstach(segmenty, nazwy, 'treść', wolne));
  bledy.push(...frazyWTekstach(segmenty, frazy));
  for (const m of String(tekst).matchAll(/\{\{[\s\S]*?\}\}/g)) bledy.push(`niewypełnione miejsce ${m[0].slice(0, 60)}`);
  // Pozycja listy nazw (np. „Microsoft 365”) to nazwa produktu, nie twierdzenie liczbowe (D-079).
  if (tryb !== 'dokument-prawny') bledy.push(...sprawdzLiczby(segmenty.filter((t) => !wolne.has(spacje(t).trim())), rejestrZnormalizowany(rejestr), plikStrony));
  return bledy;
}

/** Wartości tekstowe JSON z ścieżkami: [[ścieżka, klucz, wartość]]. */
function tekstyJson(w, sciezka = '', klucz = '') {
  if (typeof w === 'string') return [[sciezka, klucz, w]];
  if (Array.isArray(w)) return w.flatMap((x, i) => tekstyJson(x, `${sciezka}[${i}]`, klucz));
  if (w && typeof w === 'object') return Object.entries(w).flatMap(([k, v]) => tekstyJson(v, sciezka ? `${sciezka}.${k}` : k, k));
  return [];
}

/** @param {{ dane: unknown, nazwy: string[], frazy: string[], rejestr: object }} a */
function sprawdzJsonTresc({ dane, nazwy = [], frazy = [], rejestr = { twierdzenia: [] }, dopuszczone = [] }) {
  const bledy = [];
  const wartosci = tekstyJson(dane);
  // Pole „systemy” usługi (offerings.json, D-079): każda pozycja to dokładnie jedna nazwa z białej listy.
  const zBialejListy = new Set((Array.isArray(dopuszczone) ? dopuszczone : []).map((d) => d && d.nazwa).filter(Boolean));
  for (const [sciezka, k, v] of wartosci) {
    // „type”: nazwy typów JSON Schema (np. ["string", "null"] w openapi.json), nie treść
    if (k !== 'type' && ZASLEPKA.test(v)) bledy.push(`${sciezka}: niewypełnione miejsce „${v.match(ZASLEPKA)[0]}”`);
    if (k === 'systemy') {
      if (!zBialejListy.has(v.trim())) bledy.push(`${sciezka}: „${v}” nie jest nazwą z białej listy tools/nazwy-systemow.json (D-070, D-079)`);
      continue;
    }
    for (const nazwa of nazwy) {
      const m = spacje(v).match(frazaRe(nazwa, { slowo: true }));
      if (m) bledy.push(`${sciezka}: nazwa własna systemu „${m[0]}” (D-033: tylko kategorie)`);
    }
  }
  bledy.push(...frazyWTekstach(wartosci.map(([, , v]) => v), frazy));
  // Wzór kalkulatora zapisany symbolami (kalkulatorRoi.wzor.*) ma stałe z app.js, sprawdzane testem tools/tests/agentic-web.test.cjs.
  const doLiczb = wartosci.filter(([sciezka, k, v]) => k !== 'systemy' && !POLA_BEZ_LICZB.test(k) && !/(^|\.)wzor\./.test(sciezka) && !/^(https?:|mailto:|tel:|\/)/.test(v) && !/^[\w.+-]+@[\w.-]+$/.test(v));
  const segmenty = doLiczb.map(([, , v]) => bezDwukropka(v.replace(/https?:\/\/\S+/g, '')));
  const bledyLiczb = sprawdzLiczby(segmenty, rejestrZnormalizowany(rejestr, true), '*');
  bledy.push(...bledyLiczb);
  return bledy;
}

module.exports = { sprawdzMarkdownTresc, sprawdzJsonTresc, segmentyMarkdown, tekstyJson, bezDwukropka };
