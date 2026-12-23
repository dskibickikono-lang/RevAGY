'use strict';
/* Kontrola wersji językowych w dist/ (REVAGY International, D-103, karta T-20261221-200).
   Reguły rynków są w src/config/rynki.mjs. Sprawdza każdą stronę HTML:
   - <html lang> i adres kanoniczny zgodne z rynkiem katalogu (robi to sprawdzSeoStrony w validate-dist.cjs),
   - odnośniki hreflang: strona wskazuje samą siebie, kody znane z rynków, x-default dokładnie raz, cel istnieje,
     nie ma noindex i ma ten sam zestaw odnośników (wzajemność),
   - strona z noindex nie ma hreflang (wersja w budowie nie wchodzi do klastra),
   - wariant Austrii (de-at) nie jest kopią strony niemieckiej (de-de): ten sam tekst <main> = błąd.
   Bez tłumaczeń polskie strony nie mają hreflang i kontrola nic nie zgłasza. */

const htmlLib = require('./html.cjs');

const rynki = () => require('../../src/config/rynki.mjs');

function opisStrony(html) {
  const drzewo = htmlLib.parse(html);
  const htmlEl = htmlLib.find(drzewo, (n) => n.name === 'html');
  const linki = htmlLib.findAll(drzewo, (n) => n.name === 'link');
  const meta = htmlLib.findAll(drzewo, (n) => n.name === 'meta');
  const canonical = linki.find((l) => (l.attrs.rel || '').toLowerCase() === 'canonical');
  const robots = meta.find((m) => (m.attrs.name || '').toLowerCase() === 'robots');
  const main = htmlLib.find(drzewo, (n) => n.name === 'main');
  return {
    lang: htmlEl ? htmlEl.attrs.lang ?? null : null,
    canonical: canonical ? canonical.attrs.href ?? null : null,
    noindex: Boolean(robots && /noindex/i.test(robots.attrs.content || '')),
    alternatywy: linki
      .filter((l) => (l.attrs.rel || '').toLowerCase() === 'alternate' && l.attrs.hreflang !== undefined)
      .map((l) => ({ hreflang: l.attrs.hreflang, href: l.attrs.href ?? '' })),
    tekstMain: main ? htmlLib.collapse(htmlLib.textOf(main)) : '',
  };
}

const zestaw = (alt) => alt.map((a) => `${a.hreflang} ${a.href}`).sort().join('\n');

/**
 * @param {Map<string, ReturnType<typeof opisStrony>>} strony rel → opis strony
 * @returns {string[]} błędy
 */
function sprawdzWersjeJezykowe(strony, r = rynki()) {
  const errs = [];
  const znaneKody = new Set(['x-default', ...r.RYNKI.flatMap((x) => x.hreflang)]);
  const poAdresie = new Map();
  for (const [rel, s] of strony) if (s.canonical) poAdresie.set(s.canonical, rel);

  for (const [rel, s] of strony) {
    const alt = s.alternatywy;
    if (!alt.length) continue;
    if (s.noindex) { errs.push(`${rel}: strona z noindex nie może mieć odnośników hreflang`); continue; }
    const kody = alt.map((a) => a.hreflang);
    for (const k of kody) if (!znaneKody.has(k)) errs.push(`${rel}: nieznany kod hreflang „${k}” (src/config/rynki.mjs)`);
    const powtorzone = kody.filter((k, i) => kody.indexOf(k) !== i);
    if (powtorzone.length) errs.push(`${rel}: powtórzony hreflang ${[...new Set(powtorzone)].join(', ')}`);
    if (kody.filter((k) => k === 'x-default').length !== 1) errs.push(`${rel}: oczekiwano dokładnie jednego hreflang="x-default"`);
    if (!alt.some((a) => a.href === s.canonical && a.hreflang !== 'x-default')) errs.push(`${rel}: hreflang nie wskazuje samej strony (${s.canonical})`);
    for (const a of alt) {
      const cel = poAdresie.get(a.href);
      if (!cel) { errs.push(`${rel}: hreflang="${a.hreflang}" wskazuje adres spoza dist/ (${a.href})`); continue; }
      const sc = strony.get(cel);
      if (sc.noindex) errs.push(`${rel}: hreflang="${a.hreflang}" wskazuje stronę z noindex (${cel})`);
      else if (zestaw(sc.alternatywy) !== zestaw(alt)) errs.push(`${rel}: zestaw hreflang różni się od zestawu na ${cel} (brak wzajemności)`);
      if (a.hreflang !== 'x-default' && sc.lang && r.rynekPliku(cel).hreflang.indexOf(a.hreflang) === -1) {
        errs.push(`${rel}: hreflang="${a.hreflang}" wskazuje stronę rynku ${r.rynekPliku(cel).kod} (${cel})`);
      }
    }
  }

  // Wariant Austrii tylko z realną różnicą (bez stron identycznych z wersją niemiecką).
  for (const [rel, s] of strony) {
    const ry = r.rynekPliku(rel);
    if (!ry.bazowy) continue;
    const baza = r.plikRynku(r.rynek(ry.bazowy), rel.slice(ry.prefiks.length + 1));
    const sb = strony.get(baza);
    if (sb && s.tekstMain && s.tekstMain === sb.tekstMain) errs.push(`${rel}: treść <main> identyczna z ${baza}; wariant ${ry.kod} publikujemy tylko z różnicami`);
  }
  return errs;
}

// Profil kontroli strony rynku według jej polskiego odpowiednika (D-103, etap 2): ta sama rola strony co w PL.
// Strona startowa rynku (np. en/index.html) to krótka podstrona (PodstronaLayout), nie kopia polskiej głównej.
const PROFILE_OBCE = { '404.html': '404', 'kontakt.html': 'kontakt', 'polityka-prywatnosci.html': 'dokument-prawny' };
const profilObcej = (pl) => PROFILE_OBCE[pl] || 'podstrona';

/** Wersje stron rynków z src/i18n/strony.mjs: [{ plik, pl, rynek, status, widoczna, profil }]. */
function stronyRynkow(r = rynki()) {
  return r.wpisyRejestru().flatMap((s) => s.wersje.map((w) => ({
    plik: w.plik, pl: s.pl, rynek: w.rynek.kod, status: w.status, widoczna: r.widoczna(w), profil: profilObcej(s.pl),
  })));
}

// Pliki maszynowe, w których nie może być strony w budowie (mapa, llms, dane dla agentów).
const PLIKI_MASZYNOWE = ['sitemap.xml', 'llms.txt', 'llms-full.txt', 'llms-oferta.txt', 'api-static/facts.json', 'api-static/offerings.json',
  'api-static/case-studies.json', '.well-known/agent.json', '.well-known/mcp.json', 'openapi.json'];

/**
 * Strony w katalogach rynków (D-103): każda ma wpis w rejestrze, wersja w budowie ma noindex i nie występuje w mapie
 * witryny, llms ani danych dla agentów i nie ma lustra Markdown; wersja widoczna ma lustro Markdown.
 * @param {Set<string>|string[]} plikiDist ścieżki plików w dist/
 * @param {Map<string, ReturnType<typeof opisStrony>>} opisy opisy stron HTML
 * @param {(rel: string) => string|null} czytaj treść pliku z dist/ albo null
 */
function sprawdzStronyRynkow(plikiDist, opisy, czytaj, r = rynki(), wersje = stronyRynkow(r)) {
  const errs = [];
  const pliki = new Set(plikiDist);
  const znane = new Map(wersje.map((w) => [w.plik, w]));
  for (const rel of pliki) {
    if (!rel.endsWith('.html') || r.rynekPliku(rel) === r.RYNEK_ZRODLOWY) continue;
    if (!znane.has(rel)) errs.push(`${rel}: strona w katalogu rynku ${r.rynekPliku(rel).kod} bez wpisu w src/i18n/strony.mjs`);
  }
  const maszynowe = PLIKI_MASZYNOWE.map((f) => [f, czytaj(f)]).filter(([, t]) => t !== null);
  for (const w of wersje) {
    if (!pliki.has(w.plik)) { errs.push(`${w.plik}: brak strony z src/i18n/strony.mjs (${w.pl} → ${w.rynek})`); continue; }
    const opis = opisy.get(w.plik);
    if (w.widoczna) {
      if (!pliki.has(`${w.plik}.md`)) errs.push(`${w.plik}: opublikowana wersja bez lustra Markdown ${w.plik}.md`);
      continue;
    }
    if (!opis || !opis.noindex) errs.push(`${w.plik}: wersja ${w.status} bez meta robots noindex`);
    if (pliki.has(`${w.plik}.md`)) errs.push(`${w.plik}: wersja ${w.status} nie może mieć lustra Markdown (${w.plik}.md)`);
    const adres = r.adresPliku(w.plik);
    const sciezka = new URL(adres).pathname;
    for (const [f, t] of maszynowe) {
      if (t.includes(adres) || t.includes(`"${sciezka}"`) || t.includes(`(${sciezka})`)) errs.push(`${w.plik}: wersja ${w.status} występuje w ${f}`);
    }
  }
  return errs;
}

// Etykiety pól w plikach llms i lustrach Markdown według rynku (integrations/llms-txt.mjs, TEKSTY_RYNKOW).
const ETYKIETY_LLMS = Object.freeze({
  pl: Object.freeze({ adres: 'Adres', lustro: 'Lustro Markdown', aktualizacja: 'Aktualizacja', encja: 'Identyfikator encji', nip: 'NIP', pelna: 'Pełna treść witryny' }),
  en: Object.freeze({ adres: 'Address', lustro: 'Markdown mirror', aktualizacja: 'Updated', encja: 'Entity identifier', nip: 'Tax ID (NIP)', pelna: 'Full text of the English pages' }),
});

/** Kod rynku pliku z dist/ ('pl' dla stron i plików polskich). */
function kodRynku(rel, r = rynki()) {
  return r.rynekPliku(rel).kod;
}

/**
 * Wymagane pliki maszynowe rynków z widocznymi stronami (D-103): <prefiks>/llms.txt, <prefiks>/llms-full.txt i lustro
 * każdej widocznej strony. Reguły jak dla polskich plików z tools/dom-contract.json, w języku rynku.
 */
function plikiMaszynoweRynkow(r = rynki(), wersje = stronyRynkow(r)) {
  const spec = {};
  const widoczne = wersje.filter((w) => w.widoczna);
  for (const kod of [...new Set(widoczne.map((w) => w.rynek))]) {
    const ryn = r.rynek(kod);
    const e = ETYKIETY_LLMS[kod];
    if (!e) throw new Error(`wersje-jezykowe: brak etykiet llms dla rynku ${kod} (ETYKIETY_LLMS)`);
    const pelna = new URL(`${ryn.prefiks}/llms-full.txt`, ryn.host).href;
    const encja = `- ${e.encja}: https://revagy.pl/#organizacja`;
    spec[`${ryn.prefiks}/llms.txt`] = {
      startsWith: '# REVAGY\n\n> ', minBytes: 500, maxBytes: 50000, rynek: kod,
      mustContain: ['## Optional', `${e.nip} 7441749535`, encja, `(${pelna})`, '(https://revagy.pl/llms.txt)'],
      linksMatchSitemap: true,
    };
    spec[`${ryn.prefiks}/llms-full.txt`] = {
      startsWith: '# REVAGY\n\n> ', minBytes: 2000, maxBytes: 500000, rynek: kod,
      mustContain: [`${e.nip} 7441749535`, encja, `\n${e.aktualizacja}: `], sectionsMatchSitemap: true, faqParity: true,
    };
    for (const w of widoczne.filter((x) => x.rynek === kod)) {
      spec[`${w.plik}.md`] = { startsWith: '# ', minBytes: 300, maxBytes: 400000, rynek: kod, mustContain: [encja, '\n---\n'], lustro: true };
    }
  }
  return spec;
}

module.exports = {
  opisStrony, sprawdzWersjeJezykowe, stronyRynkow, sprawdzStronyRynkow, profilObcej, PLIKI_MASZYNOWE,
  ETYKIETY_LLMS, kodRynku, plikiMaszynoweRynkow,
};
